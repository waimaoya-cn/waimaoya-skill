/* eslint-disable */
/**
 * 模版装修-装修图 AI 相关性校验（v5.3，rules #71 落地）
 * 扫描 home.json 中已填充的图片字段，输出清单；--vision 时用 宿主 AI 描述并判定与行业相关性，不相关标注"待替换"
 * 用法: node scripts/theme/verify-images.js <theme_id> [--industry="手表/时尚"] [--vision] [--limit=12]
 * 说明: 未配置 宿主 AI 时输出"待人工核对"清单（不阻断装修）
 */
const path = require('path');
const api = require('../base/api-client');

function getArg(args, name, def) { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

async function getHome(themeId) {
  const r = await api.post('/api/skill/theme-liquid/get-file-content', { theme_id: themeId, dir_name: 'templates', file_name: 'home.json' });
  if (r.code !== 200) throw new Error('get home.json: ' + r.message);
  const c = r.data && r.data.file_content;
  return JSON.parse(typeof c === 'string' ? c : c.content);
}

function collectImageFields(home) {
  const out = [];
  for (const [sk, s] of Object.entries(home.sections || {})) {
    const walk = (obj, pathStr) => {
      for (const [k, v] of Object.entries(obj || {})) {
        if (v && typeof v === 'object') {
          if (typeof v === 'object' && (String(k).includes('image') || String(k).includes('img')) && typeof v === 'string') {}
          walk(v, pathStr + '.' + k);
        } else if (typeof v === 'string' && /^(\/diy\/|https?:\/\/|\/uploads\/)/.test(v) && /\.(jpg|jpeg|png|webp|gif|avif)(\?|$)/i.test(v)) {
          out.push({ path: pathStr + '.' + k, src: v, section: sk });
        }
      }
    };
    walk(s, sk);
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = args[0];
  if (!themeId) { console.error('用法: node scripts/theme/verify-images.js <theme_id> [--industry=..] [--vision] [--limit=12]'); process.exit(1); }
  const industry = getArg(args, 'industry', '') || '当前店铺实际商品（先读取店铺数据）';
  const withQwen = args.includes('--vision') || args.includes('--qwen');
  const limit = parseInt(getArg(args, 'limit', '12'), 10) || 12;
  const home = await getHome(themeId);
  const imgs = collectImageFields(home).slice(0, limit);
  console.log('🔍 装修图清单（' + imgs.length + ' 张）:');
  imgs.forEach((i, n) => console.log('  ' + (n + 1) + '. [' + i.section + '] ' + i.path + ' = ' + i.src.slice(0, 90)));
  if (withQwen) {
    console.log('\n🧠 宿主 AI 相关性校验（industry=' + industry + '）:');
    console.log('  请对上述图片逐张确认与「' + industry + '」的相关性；不相关 → 标注"待替换"，并在采集库中换图。');
    console.log('  （由宿主实际看图核验；清单不等于已通过视觉审查）');
  } else {
    console.log('\nℹ️ 未开启 --vision：以上为"待人工核对"清单（装修使用采集/下载图必须确认相关性，rules #71）。');
  }
  process.exitCode = 3; // A list is not a completed visual review.
}
main().catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
