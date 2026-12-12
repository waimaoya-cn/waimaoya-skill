/* eslint-disable */
/**
 * 商品卡宽高比自动配置（rules #88，333.txt 3.1/3.2）
 *
 * 规则：
 *   3.2 若抽样 10 个商品主图 API 宽高均 >10（有真实比例数据）-> pcard_image_ratio = original
 *   3.1 否则下载实测 10 张（Pillow）-> 平均宽高比 -> 从 1/1 3/4 4/3 16/9 9/16 2/1 1/2 选最近值（禁止 original）
 *   -> 写入 config/settings_data.json 的 pcard_image_ratio 并回读验证
 *
 * 用法：
 *   node scripts/theme/set-pcard-ratio.js <theme_id> [--base-url=]
 *
 * 退出码：0=成功 | 1=参数/数据错误 | 2=写入失败
 */
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');
const tf = require('./theme-file');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const RATIO_MAP = { '1/1': 1.0, '3/4': 0.75, '4/3': 1.3333, '16/9': 1.7778, '9/16': 0.5625, '2/1': 2.0, '1/2': 0.5 };
const PYTHON_CANDIDATES = [
  process.env.PYTHON_BIN || process.env.PYTHON,
  'python3',
  'python',
].filter(Boolean);

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function resolvePython() {
  for (const cand of PYTHON_CANDIDATES) {
    try {
      const r = spawnSync(cand, ['-c', 'import sys; print(sys.version_info[0])'], { timeout: 8000, encoding: 'utf8', windowsHide: true });
      if (r.status === 0 && r.stdout && parseInt(r.stdout.trim(), 10) >= 3) return cand;
    } catch (_) {}
  }
  return null;
}


async function fetchAllProducts() {
  const out = [];
  for (let p = 1; p <= 8; p++) {
    const r = await api.request('GET', '/api/skill/product/list?pageNum=' + p + '&pageSize=20');
    const list = (r.data && r.data.list) || [];
    out.push(...list);
    if (!r.data || !r.data.total || out.length >= r.data.total) break;
  }
  return out;
}

function imageSizePillow(py, url) {
  const code = 'from PIL import Image; import sys, urllib.request; im=Image.open(urllib.request.urlopen(sys.argv[1], timeout=25)); print(im.size[0], im.size[1])';
  const r = spawnSync(py, ['-c', code, url], { timeout: 40000, encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) return null;
  const m = String(r.stdout || '').trim().match(/^(\d+)\s+(\d+)$/);
  if (!m) return null;
  return { width: parseInt(m[1], 10), height: parseInt(m[2], 10) };
}

function closestPreset(ratio) {
  let best = '1/1';
  let bestDiff = Infinity;
  for (const [k, v] of Object.entries(RATIO_MAP)) {
    const d = Math.abs(ratio - v);
    if (d < bestDiff) { bestDiff = d; best = k; }
  }
  return best;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/theme/set-pcard-ratio.js <theme_id>');
    process.exit(1);
  }
  const py = resolvePython();
  if (!py) { console.error('未找到 Python/Pillow，无法实测图片尺寸'); process.exit(1); }

  const products = await fetchAllProducts();
  if (!products.length) { console.error('未获取到商品'); process.exit(1); }
  // 随机抽 10 个商品主图
  const shuffled = [...products].sort(() => Math.random() - 0.5).slice(0, 10);
  const sampled = shuffled.map((p) => ({
    id: p.id,
    title: p.title,
    apiImg: (p.images && p.images[0]) || {},
    src: ((p.images && p.images[0] && p.images[0].src) || (p.variants && p.variants[0] && p.variants[0].image) || ''),
  })).filter((s) => s.src);
  if (!sampled.length) { console.error('商品无主图'); process.exit(1); }

  const allApiRatio = sampled.every((s) => s.apiImg.width > 10 && s.apiImg.height > 10);
  let applied = '';
  let detail = {};
  if (allApiRatio) {
    applied = 'original';
    detail = { rule: '3.2', reason: '抽样图片 API 宽高均 >10，使用 original（适应图片）' };
  } else {
    const ratios = [];
    const sizes = [];
    for (const s of sampled) {
      const size = imageSizePillow(py, s.src);
      if (size && size.width > 0 && size.height > 0) {
        ratios.push(size.width / size.height);
        sizes.push({ id: s.id, title: s.title.slice(0, 30), width: size.width, height: size.height, ratio: size.width / size.height });
      }
    }
    if (!ratios.length) { console.error('全部图片实测失败'); process.exit(1); }
    const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length;
    applied = closestPreset(avg);
    detail = { rule: '3.1', avgRatio: Math.round(avg * 1000) / 1000, applied, sizes, count: ratios.length };
  }

  const sd = JSON.parse(await tf.read(Number(themeId), 'config', 'settings_data.json'));
  if (!sd.current) { console.error('settings_data.json 缺少 current'); process.exit(2); }
  sd.current.pcard_image_ratio = applied;
  await tf.write(Number(themeId), 'config', 'settings_data.json', JSON.stringify(sd));
  const chk = JSON.parse(await tf.read(Number(themeId), 'config', 'settings_data.json'));
  const verified = chk.current.pcard_image_ratio === applied;

  const cacheDir = require('../base/runtime-context').tempPath('site-builder', 'img-spec');
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(path.join(cacheDir, 'pcard-ratio.json'), JSON.stringify({ themeId, applied, detail, sampled: sampled.map((s) => ({ id: s.id, title: s.title })), verified, at: new Date().toISOString() }, null, 2), 'utf8');
  console.log(JSON.stringify({ themeId, applied, verified, sampleCount: sampled.length, detail }, null, 2));
  process.exit(verified ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
