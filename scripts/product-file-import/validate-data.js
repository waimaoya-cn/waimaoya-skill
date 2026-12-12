#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — validate-data.js（全量机械校验 + 分级报告）
 *
 * 用法:
 *   node scripts/product-file-import/validate-data.js temp/_enriched.ndjson
 *        [--config=temp/_shop.json] [--mapping=temp/_mapping.json] [--image-root=<本地图片根目录>]
 *        [--report=temp/_report.json] [--issues=temp/_issues.ndjson] [--sample=50]
 *
 * 输出:
 *   _report.json  — 分级统计 + 字段级异常率 + 默认选项清单 + 映射表 + 样本
 *   _issues.ndjson — 问题明细（_id/field/severity/message/value）
 * 退出码: 0=通过  1=存在需要确认项  2=存在必须修复项（禁止导入）
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const SKILL_DIR = path.resolve(__dirname, '..', '..');
const imgCheck = require(path.join(__dirname, 'image-check.js'));
const urlCache = (() => { try { return JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('_url_check_cache.json'), 'utf8')); } catch (_) { return {}; } })();
const MOJI_RE = /\uFFFD/;
const MOJI_STR = /锟斤拷|烫烫烫/;
const CTRL_RE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

function parseArgs(argv) {
  const args = { config: null, mapping: null, imageRoot: null, report: null, issues: null, sample: 50 };
  const pos = [];
  for (const a of argv) {
    if (a.startsWith('--config=')) args.config = a.slice('--config='.length);
    else if (a.startsWith('--mapping=')) args.mapping = a.slice('--mapping='.length);
    else if (a.startsWith('--image-root=')) args.imageRoot = a.slice('--image-root='.length);
    else if (a.startsWith('--report=')) args.report = a.slice('--report='.length);
    else if (a.startsWith('--issues=')) args.issues = a.slice('--issues='.length);
    else if (a.startsWith('--sample=')) args.sample = parseInt(a.slice('--sample='.length), 10) || 50;
    else pos.push(a);
  }
  args.file = pos[0];
  return args;
}

function loadJSON(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return fallback; }
}

function isBadText(s) {
  if (s === undefined || s === null) return false;
  const t = String(s);
  return MOJI_RE.test(t) || MOJI_STR.test(t) || CTRL_RE.test(t);
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

function looksLikeURL(s) {
  return /^(https?:\/\/|www\.|\/\/)/i.test(String(s));
}

function looksLikeInternalPath(s) {
  return /^\/[A-Za-z0-9_\-./]+$/.test(String(s)) && !/^https?:/i.test(String(s));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    console.error('用法: node scripts/product-file-import/validate-data.js temp/_enriched.ndjson [--config=temp/_shop.json] [--mapping=temp/_mapping.json] [--image-root=<dir>] [--report=temp/_report.json] [--issues=temp/_issues.ndjson]');
    process.exit(1);
  }
  const config = args.config ? loadJSON(args.config, {}) : {};
  const mapping = args.mapping ? loadJSON(args.mapping, {}) : {};
  const reportPath = args.report ? path.resolve(args.report) : require('../base/runtime-context').tempPath('_report.json');
  const issuesPath = args.issues ? path.resolve(args.issues) : require('../base/runtime-context').tempPath('_issues.ndjson');
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.mkdirSync(path.dirname(issuesPath), { recursive: true });

  const issuesOut = fs.createWriteStream(issuesPath, { encoding: 'utf8' });
  const totals = { total: 0, pass: 0, mustFix: 0, needConfirm: 0, suggest: 0 };
  const countsBySeverity = { '必须修复': 0, '需要确认': 0, '建议处理': 0 };
  const issueTypes = {};
  const fieldStats = {};
  const skuSeen = new Map();
  const handleSeen = new Map();
  const samples = [];
  const summaryIssues = [];

  const pushIssue = (rec, field, severity, message, value) => {
    const sev = severity === 'mustFix' ? '必须修复' : severity === 'needConfirm' ? '需要确认' : '建议处理';
    countsBySeverity[sev]++;
    if (severity === 'mustFix') totals.mustFix++;
    else if (severity === 'needConfirm') totals.needConfirm++;
    else totals.suggest++;
    issueTypes[message] = (issueTypes[message] || 0) + 1;
    const it = { _id: rec._id, field, severity: sev, message, value: value === undefined ? null : String(value).slice(0, 120) };
    issuesOut.write(JSON.stringify(it) + '\n');
    if (summaryIssues.length < 20) summaryIssues.push(it);
  };

  const bumpField = (field, key, n) => {
    if (!fieldStats[field]) fieldStats[field] = { invalid: 0, total: 0, missing: 0 };
    if (key === 'missing') fieldStats[field].missing += n;
    else if (key === 'invalid') fieldStats[field].invalid += n;
    else fieldStats[field].total += n;
  };

  const checkMojibake = (rec, field, label) => {
    if (isBadText(rec[field])) {
      const sev = field === 'title' || field === 'sku' ? 'mustFix' : 'needConfirm';
      pushIssue(rec, field, sev, (field === 'title' || field === 'sku' ? '关键字段乱码' : '字段乱码') + ': ' + label, rec[field]);
      return true;
    }
    return false;
  };

  const validateRecord = async (rec) => {
    totals.total++;
    let ok = true;
    const hasIssue = (sev) => sev === 'mustFix' || sev === 'needConfirm' || sev === 'suggest';

    // AI 侧已挂起的歧义问题
    for (const p of (rec._pendingIssues || [])) {
      pushIssue(rec, p.field, p.severity, p.message, p.value);
      if (p.severity === 'mustFix') ok = false;
    }

    // 必填：标题
    const title = String(rec.title || '').trim();
    if (!title) { pushIssue(rec, 'title', 'mustFix', '缺少商品标题（必填）', ''); ok = false; }
    bumpField('title', 'missing', title ? 0 : 1);
    if (title && checkMojibake(rec, 'title', '标题')) ok = false;
    if (title.length > 190) pushIssue(rec, 'title', 'suggest', '标题超过 190 字符（将按店铺上限截断）', title.length);

    // 必填：图片（API images 必填）
    // 校验规则：本地路径=存在+后缀+内容魔数；URL=可达+内容是图片；其余（嵌入图片/纯文件名）=提示改用本地路径或 URL
    const images = Array.isArray(rec.images) ? rec.images : [];
    const urlChecks = [];
    if (images.length === 0) {
      pushIssue(rec, 'images', 'mustFix', '缺少商品图片（创建 API images 必填）', '');
      ok = false;
    } else {
      for (let i = 0; i < images.length; i++) {
        const im = images[i];
        const src = im && im.src ? String(im.src).trim() : '';
        if (!src) {
          pushIssue(rec, 'images[' + i + ']', 'mustFix', '图片路径为空（必填）', '');
          ok = false;
        } else if (looksLikeInternalPath(src)) {
          // 已上传/内部路径，通过
        } else if (looksLikeURL(src)) {
          urlChecks.push({ rec, i, src });
        } else {
          // 本地路径 或 表格内非 URL 值（嵌入图片/纯文件名）
          const local = (args.imageRoot && fs.existsSync(path.resolve(args.imageRoot, src))) ? path.resolve(args.imageRoot, src) : (fs.existsSync(path.resolve(src)) ? path.resolve(src) : null);
          if (!local) {
            pushIssue(rec, 'images[' + i + ']', 'mustFix', '图片文件不存在；表格内嵌入图片/纯文件名无法导入，请使用本地图片路径或 URL 格式: ' + src, src);
            ok = false;
          } else {
            const buf = Buffer.alloc(16);
            try {
              const fd = fs.openSync(local, 'r');
              fs.readSync(fd, buf, 0, 16, 0);
              fs.closeSync(fd);
            } catch (_) { /* 读取失败按内容无效处理 */ }
            const type = imgCheck.detectImageType(buf);
            if (!imgCheck.isSupportedExt(src)) {
              pushIssue(rec, 'images[' + i + ']', 'mustFix', '不支持的图片格式（需 jpg/jpeg/gif/png/webp）: ' + src, src);
              ok = false;
            }
            if (!type) {
              pushIssue(rec, 'images[' + i + ']', 'mustFix', '文件内容不是有效图片（按内容验证）: ' + src, src);
              ok = false;
            }
          }
        }
        if (isBadText(src)) {
          pushIssue(rec, 'images[' + i + ']', 'needConfirm', '图片路径含乱码字符', src);
        }
      }
    }
    // URL 图片：可达性 + 内容验证（并发 10，结果缓存避免 Phase1/Phase2 重复联网）
    await mapLimit(urlChecks, 6, async ({ rec, i, src }) => {
      const key = require('crypto').createHash('md5').update(src).digest('hex');
      if (urlCache[key] && urlCache[key].ok) return;
      const r = await imgCheck.verifyUrlImage(src);
      if (r.ok) urlCache[key] = r; // 仅缓存成功，超时/失败不缓存（避免永久误判）
      if (!r.ok) {
        pushIssue(rec, 'images[' + i + ']', 'needConfirm', '图片 URL 不可用或不是图片: ' + r.error, src);
      }
    });
    fs.mkdirSync(require('../base/runtime-context').getTempRoot(), { recursive: true });
    fs.writeFileSync(require('../base/runtime-context').tempPath('_url_check_cache.json'), JSON.stringify(urlCache), 'utf8');

    // variants
    const variants = Array.isArray(rec.variants) ? rec.variants : [];
    if (variants.length === 0) {
      pushIssue(rec, 'variants', 'mustFix', '缺少变体（variants 必填，单规格至少一个子项）', '');
      ok = false;
    }
    let priceSeen = false;
    let qtySeen = false;
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i] || {};
      bumpField('price', 'total', 1);
      bumpField('qty', 'total', 1);
      const price = typeof v.price === 'number' ? v.price : Number(v.price);
      if (v.price === undefined || v.price === '' || v.price === null || isNaN(price)) {
        pushIssue(rec, 'variants[' + i + '].price', 'mustFix', '变体价格缺失或非数字', v.price);
        ok = false;
        bumpField('price', 'invalid', 1);
      } else {
        priceSeen = true;
        if (price <= 0) { pushIssue(rec, 'variants[' + i + '].price', 'mustFix', '变体价格必须大于 0', v.price); ok = false; bumpField('price', 'invalid', 1); }
        else bumpField('price', 'invalid', 0);
        if (price > 0 && v.compare_at_price !== undefined && v.compare_at_price !== '' && Number(v.compare_at_price) > 0 && price > Number(v.compare_at_price)) {
          pushIssue(rec, 'variants[' + i + '].price', 'mustFix', '售价高于划线价（数据方向异常）', v.price);
          ok = false;
        }
        if (v.compare_at_price !== undefined && v.compare_at_price !== '' && Number(v.compare_at_price) <= price) {
          pushIssue(rec, 'variants[' + i + '].compare_at_price', 'suggest', '划线价建议高于售价（当前等于或低于售价，常见于 MSRP=售价 的导出数据）', v.compare_at_price);
        }
        if (v.cost_price !== undefined && v.cost_price !== '' && Number(v.cost_price) >= price) {
          pushIssue(rec, 'variants[' + i + '].cost_price', 'suggest', '成本价建议低于售价（常规经营逻辑）', v.cost_price);
        }
      }
      const qtyProvided = v.qty !== undefined && v.qty !== '' && v.qty !== null;
      if (qtyProvided) qtySeen = true;
      const qty = qtyProvided ? Number(v.qty) : null;
      if (qtyProvided && (isNaN(qty) || !Number.isInteger(qty) || qty < 0)) {
        pushIssue(rec, 'variants[' + i + '].qty', 'mustFix', '库存必须为不小于 0 的整数', v.qty);
        ok = false;
        bumpField('qty', 'invalid', 1);
      }
      if (v.sku && checkMojibake(rec, 'sku', 'SKU')) ok = false;
      if (v.sku && String(v.sku).length > 90) {
        pushIssue(rec, 'variants[' + i + '].sku', 'mustFix', 'SKU 长度超过 90 上限', v.sku);
        ok = false;
      }
    }
    if (!priceSeen && variants.length > 0) {
      pushIssue(rec, 'variants.price', 'mustFix', '所有变体均缺少价格', '');
      ok = false;
    }
    if (variants.length > 0 && !qtySeen) {
      pushIssue(rec, 'variants.qty', 'suggest', '所有变体均未提供库存，将按导入默认 0 处理', '');
    }

    // SKU 重复
    const skus = variants.map((v) => String(v.sku || '').trim()).filter(Boolean);
    for (const s of skus) {
      const sev = config.skuUnique ? 'mustFix' : 'suggest';
      if (skuSeen.has(s)) {
        pushIssue(rec, 'sku', sev, 'SKU 重复（文件内）: ' + s, s);
        if (sev === 'mustFix') ok = false;
      } else skuSeen.set(s, rec._id);
    }

    // Handle 冲突
    if (rec.handle && String(rec.handle).trim()) {
      const h = String(rec.handle).trim();
      if (handleSeen.has(h)) pushIssue(rec, 'handle', 'suggest', 'Handle 重复（文件内）: ' + h, h);
      else handleSeen.set(h, rec._id);
    }

    // Options / Variants 结构
    const options = Array.isArray(rec.options) ? rec.options : [];
    if (options.length > 3) {
      pushIssue(rec, 'options', 'needConfirm', '规格维度超过 3 个（API 仅支持 position 1-3），需确认合并维度或拒绝', options.length + ' 维');
    }
    const positions = options.map((o) => o.position);
    if (new Set(positions).size !== positions.length) {
      pushIssue(rec, 'options', 'mustFix', '规格 position 重复', positions.join(','));
      ok = false;
    }
    for (const o of options) {
      if (o.position < 1 || o.position > 3) {
        pushIssue(rec, 'options', 'mustFix', '规格 position 只能为 1/2/3', o.position);
        ok = false;
      }
    }
    const itemMap = {};
    for (const o of options) itemMap[o.position] = (o.items || []).map((x) => String(x).trim());

    if (options.length === 0 && variants.length > 1) {
      pushIssue(rec, 'options', 'mustFix', '多规格变体但未提供 options（结构冲突）', variants.length + ' 个变体');
      ok = false;
    }
    const optionFields = ['option1', 'option2', 'option3'];
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i] || {};
      let hasOpt = false;
      for (let p = 0; p < options.length; p++) {
        const key = optionFields[p];
        const val = v[key] !== undefined ? String(v[key]).trim() : '';
        if (val) {
          hasOpt = true;
          const allowed = itemMap[p + 1] || [];
          if (!allowed.includes(val)) {
            pushIssue(rec, 'variants[' + i + '].' + key, 'mustFix', '规格值不存在于对应 options items 中: ' + val, val);
            ok = false;
          }
        }
      }
      if (options.length > 0 && !hasOpt) {
        pushIssue(rec, 'variants[' + i + ']', 'mustFix', '多规格商品变体缺少规格值（option1/2/3）', JSON.stringify(v).slice(0, 120));
        ok = false;
      }
    }
    // 未覆盖组合提示
    if (options.length > 0) {
      const combos = [''];
      for (const o of options) {
        const next = [];
        for (const c of combos) for (const v of (o.items || [])) next.push(c ? c + '|' + v : v);
        combos.length = 0; combos.push(...next);
      }
      const covered = new Set();
      for (const v of variants) {
        covered.add([v.option1, v.option2, v.option3].filter((x) => x !== undefined && String(x).trim() !== '').join('|'));
      }
      const uncovered = combos.filter((c) => c !== '' && !covered.has(c));
      if (uncovered.length > 0) {
        pushIssue(rec, 'options', 'suggest', '存在未覆盖的规格组合 ' + uncovered.length + ' 个（前几个: ' + uncovered.slice(0, 5).join(' / ') + '）', uncovered.length);
      }
    }

    // 类型推导一致性
    const derivedType = options.length > 0 || variants.length > 1 ? 2 : 1;
    if (rec.type && Number(rec.type) !== derivedType) {
      pushIssue(rec, 'type', 'suggest', '规格类型字段与结构推导不一致（结构推导为 ' + derivedType + '）', rec.type);
    }

    if (ok) totals.pass++;
    if (samples.length < args.sample) samples.push({ _id: rec._id, title, variants: variants.length, options: options.length, images: images.length });
    return ok;
  };

  const pending = [];
  const rl = readline.createInterface({ input: fs.createReadStream(args.file, { encoding: 'utf8' }), crlfDelay: Infinity });
  await new Promise((res, rej) => {
    rl.on('line', (l) => {
      if (!l.trim()) return;
      let rec;
      try { rec = JSON.parse(l); } catch (_) { return; }
      if (rec.type && rec.type !== 'product') return;
      pending.push(validateRecord(rec));
    });
    rl.on('close', async () => { await Promise.all(pending); res(); });
    rl.on('error', rej);
  });
  await new Promise((res) => issuesOut.end(res));

  for (const f of Object.keys(fieldStats)) {
    const st = fieldStats[f];
    st.anomalyRate = st.total ? +(st.invalid / st.total).toFixed(4) : 0;
    st.missingRate = st.total ? +(st.missing / st.total).toFixed(4) : 0;
  }

  const defaultOptions = [
    { item: 'SKU 缺失（店铺要求 SKU）', default: '自动生成（编码/handle + 规格值）', note: 'AI 生成字段，报告中标注' },
    { item: 'body_html 为空', default: '生成极简 <p> 描述', note: '可改为不生成（rules.defaults.bodyHtml=none）' },
    { item: '非关键列乱码', default: '忽略该列值', note: '关键字段（标题/SKU）乱码为必须修复' },
    { item: '状态值无法识别', default: '按上架（1）处理', note: 'API 默认上架' },
    { item: '数值分隔符歧义', default: '按小数解析（如 59,99 → 59.99）', note: '结果在映射样本中可见' },
    { item: '规格维度超过 3 个', default: '暂停并询问（需确认合并或拒绝）', note: '不默认处理' },
    { item: '图片无法确认有效', default: '标记需要修复或确认图片来源', note: '主图缺失视为商品失败' },
  ];

  const report = {
    generatedAt: new Date().toISOString(),
    source: args.file,
    totals,
    countsBySeverity,
    issueTypes: Object.entries(issueTypes).sort((a, b) => b[1] - a[1]).slice(0, 30),
    fieldStats,
    defaultOptions,
    mappingTable: mapping,
    samples,
    summary: [
      '总商品: ' + totals.total,
      '可直接导入: ' + totals.pass,
      '必须修复: ' + totals.mustFix,
      '需要确认: ' + totals.needConfirm,
      '建议处理: ' + totals.suggest,
    ].join(' | '),
    exitCode: totals.mustFix > 0 ? 2 : (totals.needConfirm > 0 ? 1 : 0),
  };
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({
    ok: true,
    report: reportPath,
    issues: issuesPath,
    summary: report.summary,
    exitCode: report.exitCode,
  }, null, 2));
  process.exit(report.exitCode);
}

main().catch((e) => { console.error('校验失败: ' + e.message); process.exit(1); });
