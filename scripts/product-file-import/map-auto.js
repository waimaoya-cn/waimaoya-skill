#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — map-auto.js（自动候选映射：多语言表头 → WaiMaoYa 字段）
 *
 * 用法:
 *   node scripts/product-file-import/map-auto.js temp/_grouped.ndjson
 *        [--out=temp/_mapped.ndjson] [--questions=temp/_mapping_questions.json]
 *
 * 输出: 候选 _mapped.ndjson（AI 确认/修正）+ 未识别列/歧义列 questions
 */
const fs = require('fs');
require('../base/runtime-context'); // 会话化 temp/... CLI 参数
const path = require('path');
const readline = require('readline');

const SKILL_DIR = path.resolve(__dirname, '..', '..');
const ALIASES = JSON.parse(fs.readFileSync(path.join(__dirname, 'field-aliases.json'), 'utf8'));

function parseArgs(argv) {
  const args = { out: null, questions: null };
  const pos = [];
  for (const a of argv) {
    if (a.startsWith('--out=')) args.out = a.slice('--out='.length);
    else if (a.startsWith('--questions=')) args.questions = a.slice('--questions='.length);
    else pos.push(a);
  }
  args.file = pos[0];
  return args;
}
function norm(s) { return String(s || '').replace(/[（(].*?[)）]/g, '').trim().toLowerCase().replace(/\s+/g, ' '); }
function matchField(header) {
  const h = norm(header);
  if (!h) return null;
  for (const [waimaoya, aliases] of Object.entries(ALIASES)) {
    for (const a of aliases) {
      if (norm(a) === h) return waimaoya;
    }
  }
  return null;
}
function firstVal(rows, names) {
  for (const r of rows) for (const n of names) if (r[n] !== undefined && String(r[n]).trim() !== '') return String(r[n]).trim();
  return '';
}

const IMG_EXT = /\.(jpe?g|png|gif|webp|avif|bmp|tiff?)([?#]|$)/i;
// 智能切分：仅当分隔符后紧跟 URL/绝对路径起始时切分，避免切开 alicdn crop URL（含逗号）等带逗号的 URL
function splitImageList(s) {
  const parts = []; let buf = '';
  const push = () => { const t = buf.trim(); if (t) parts.push(t); buf = ''; };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === ';' || ch === '；' || ch === '|' || ch === '\n' || ch === '\r') { push(); continue; }
    if (ch === ',' || ch === '，') {
      const rest = s.slice(i + 1).replace(/^\s+/, '');
      if (/^(?:https?:)?\/\//i.test(rest) || /^[A-Za-z]:[\\/]/.test(rest) || /^\/[^/]/.test(rest)) { push(); continue; }
      buf += ch; continue;
    }
    buf += ch;
  }
  push();
  return parts;
}
// 图片候选过滤：协议相对 URL 补 https:；仅接受 URL/绝对路径/无空格相对路径且带图片扩展名；丢弃 crop 碎片与截断 URL
function looksLikeImageSrc(s) {
  if (/^\d[\d,]*~/.test(s)) return false;                                  // alicdn crop 尾部碎片（如 1580~_!!….jpg）
  if (s.indexOf('~crop') >= 0 && !IMG_EXT.test(s)) return false;           // crop URL 被逗号切碎成无扩展名片段
  if (/^(?:https?:)?\/\//i.test(s) || /^[A-Za-z]:[\\/]/.test(s) || /^\//.test(s)) return IMG_EXT.test(s);
  return !/\s/.test(s) && IMG_EXT.test(s);                                 // 相对路径
}
const VARIANT_IMG_HEADERS = ['变种图（URL）地址', '变种图(URL)地址', 'Variant Image', 'Variant Image URL', 'Variant Image Url'];
function variantImgOf(r) {
  for (const h of VARIANT_IMG_HEADERS) {
    const v = r[h];
    if (v === undefined || v === null) continue;
    const s = splitImageList(String(v))[0];
    if (!s) continue;
    let src = s.trim();
    if (/^\/\//.test(src)) src = 'https:' + src;
    if (looksLikeImageSrc(src)) return src;
  }
  return '';
}
function collectImages(rows, names) {
  const seen = new Set(); const imgs = [];
  for (const r of rows) for (const n of names) {
    if (r[n] === undefined || r[n] === null) continue;
    for (const u of splitImageList(String(r[n]))) {
      let s = u.trim();
      if (!s || seen.has(s)) continue;
      if (/^\/\//.test(s)) s = 'https:' + s;                               // 协议相对 URL → https:
      if (!looksLikeImageSrc(s)) continue;                                 // 过滤垃圾/碎片（纯数字/截断 URL 等）
      seen.add(s); imgs.push({ src: s, position: imgs.length + 1, alt: '' });
    }
  }
  return imgs;
}
// 别名全集：优先用 ALIASES 中对应字段的别名，再补充平台常见列
const N = {
  title: ALIASES.title,
  price: ALIASES.price.concat(['促销价格']),
  compare: ALIASES.compare_at_price.concat(['常规售价']),
  qty: ALIASES.qty,
  sku: ALIASES.sku,
  spu: ['SPU', '商品ID', 'ID', '编号', 'Product Code', '品番', '产品编码', 'Product SPU'],
  body: ALIASES.body_html,
  vendor: ALIASES.vendor,
  status: ALIASES.status.concat(['已发布']),
  tags: ALIASES.tags,
  collection: ALIASES.collection_ids,
  weight: ALIASES.weight,
  unit: ALIASES.weight_unit,
  handle: ['Handle', 'URL Handle'],
  images: ALIASES.images.concat(['图片地址', 'Image URL', '主图（URL）地址', '附图（URL）地址', '变种图（URL）地址', '変種图（URL）地址', '画像URL', 'Image Url']),
};

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) { console.error('用法: node scripts/product-file-import/map-auto.js temp/_grouped.ndjson [--out=...] [--questions=...]'); process.exit(1); }
  const groups = [];
  const rl = readline.createInterface({ input: fs.createReadStream(path.resolve(args.file), { encoding: 'utf8' }), crlfDelay: Infinity });
  await new Promise((res, rej) => {
    rl.on('line', (l) => { if (!l.trim()) return; try { const j = JSON.parse(l); if (j.type === 'group') groups.push(j); } catch (_) {} });
    rl.on('close', res); rl.on('error', rej);
  });

  // 从所有行头推断字段集合（含带括号注解的表头，如 SPU（仅用于区分产品））
  const headers = new Set();
  for (const g of groups) for (const r of g.rows) for (const k of Object.keys(r)) headers.add(k);
  const headerToField = {};
  const fieldToHeaders = {};
  const questions = [];
  const IGNORED = /^(Virtual Sales Count|Variant Type|Sale Count|Inventory Police|Inventory Police Type|Remote Id|Image Position|Image Alt Text|Status|库存支持|无需运输|创建时间|更新时间|平台刊登时间|来源\\d（URL）|搜索引擎优化（URL）)$/i;
  for (const h of headers) {
    const f = matchField(h);
    const isOptCol = /^(变种主题\d|变种属性值\d|Option\d Name|Option\d Value)$/i.test(h) || /^(颜色|Color|色|カラー|尺码|Size|サイズ)$/i.test(h);
    if (IGNORED.test(h)) { headerToField[h] = 'ignored'; continue; }
    headerToField[h] = isOptCol ? 'options' : (f || null);
    if (headerToField[h]) (fieldToHeaders[headerToField[h]] = fieldToHeaders[headerToField[h]] || []).push(h);
    else questions.push({ sourceField: h, candidates: null, note: '未识别的表头，需人工确认含义或映射' });
  }
  const namesF = (f, extra) => Array.from(new Set((fieldToHeaders[f] || []).concat(extra || [])));
  // option 列识别（多语言：变种主题N/变种属性值N、OptionN Name/Value、颜色/Color/色、尺码/Size/サイズ…）
  const optCols = [];
  const optPatterns = [
    [/^变种主题(\d)$/, /^变种属性值(\d)$/], [/^Option(\d) Name$/i, /^Option(\d) Value$/i],
  ];
  for (const h of headers) {
    for (const [nre, vre] of optPatterns) {
      const nm = nre.exec(h); if (!nm) continue;
      const vh = headers.has('变种属性值' + nm[1]) ? '变种属性值' + nm[1] : (headers.has('Option' + nm[1] + ' Value') ? 'Option' + nm[1] + ' Value' : null);
      if (vh) { optCols.push({ nameCol: h, valueCol: vh, pos: parseInt(nm[1], 10) }); }
    }
    if (/^(颜色|Color|色|カラー|尺码|Size|サイズ)$/i.test(h)) {
      optCols.push({ nameCol: h, valueCol: h, pos: optCols.length + 1, literalName: h });
    }
  }

  const products = [];
  let pi = 0;
  for (const g of groups) {
    pi++;
    const rows = g.rows;
    const options = [];
    for (const oc of optCols) {
      const name = oc.literalName || firstVal(rows, [oc.nameCol]);
      const items = [];
      for (const r of rows) { const v = String(r[oc.valueCol] || '').trim(); if (v && !items.includes(v)) items.push(v); }
      if (name && items.length) options.push({ name, position: options.length + 1, items });
    }
    const variants = [];
    for (const r of rows) {
      const v = {};
      for (const oc of optCols) v['option' + oc.pos] = String(r[oc.valueCol] || '').trim();
      const price = firstVal([r], namesF('price', N.price));
      const qty = firstVal([r], namesF('qty', N.qty));
      const sku = firstVal([r], namesF('sku', N.sku));
      const hasOptionVal = optCols.some((oc) => String(r[oc.valueCol] || '').trim() !== '');
      // 图片行（仅 Image Src/Position，无价格/库存/SKU/规格值）：只贡献图片，不作为变体
      if (!price && !qty && !sku && !hasOptionVal) continue;
      const compare = firstVal([r], namesF('compare_at_price', N.compare));
      variants.push({ option1: v.option1 || '', option2: v.option2 || '', option3: v.option3 || '', price, compare_at_price: compare, qty, weight: firstVal([r], namesF('weight', N.weight)), weight_unit: firstVal([r], namesF('weight_unit', N.unit)), sku, note: firstVal([r], namesF('note', ['备注', 'Note', 'Variant Note'])), image: variantImgOf(r) });
    }
    const images = collectImages(rows, namesF('images', N.images).concat(Array.from({ length: 20 }, (_, i) => '图片' + (i + 1)).concat(Array.from({ length: 20 }, (_, i) => '画像' + (i + 1)))));
    const title = firstVal(rows, namesF('title', N.title));
    const spu = firstVal(rows, namesF('spu', N.spu));
    const statusRaw = firstVal(rows, namesF('status', N.status));
    const needed = ['title', 'price', 'qty', 'images'];
    const got = { title: !!title, price: !!variants[0].price, qty: !!variants[0].qty, images: images.length > 0 };
    const confidence = needed.filter((n) => got[n]).length / needed.length;
    products.push({
      _id: g.key ? ('m-' + String(g.key).replace(/[^\w\u4e00-\u9fff-]/g, '_')) : ('m-' + pi),
      title, body_html: firstVal(rows, namesF('body_html', N.body)),
      sub_title: firstVal(rows, namesF('sub_title', ['副标题', 'Sub Title', 'サブタイトル'])),
      vendor: firstVal(rows, namesF('vendor', N.vendor)),
      spu, handle: firstVal(rows, namesF('handle', N.handle)), status: statusRaw === '1' ? 1 : (statusRaw ? 2 : ''),
      meta_title: firstVal(rows, namesF('meta_title', [])), meta_description: firstVal(rows, namesF('meta_description', [])), meta_keywords: firstVal(rows, namesF('meta_keywords', [])),
      images, options, variants,
      tags: String(firstVal(rows, namesF('tags', N.tags)) || '').split(/[,，]/).map((x) => x.trim()).filter(Boolean),
      collection_ids: [], collection_names: String(firstVal(rows, namesF('collection_ids', N.collection)) || '').split(/[,，>]/).map((x) => x.trim()).filter(Boolean).slice(-3),
      _confidence: confidence,
      note: 'auto-map key=' + g.key + ' rows=' + rows.length,
    });
  }
  const out = args.out ? path.resolve(args.out) : path.join(path.dirname(path.resolve(args.file)), '_mapped.ndjson');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const ws = fs.createWriteStream(out, { encoding: 'utf8' });
  for (const p of products) ws.write(JSON.stringify(p) + '\n');
  await new Promise((res) => ws.end(res));
  const questionsPath = args.questions ? path.resolve(args.questions) : path.join(path.dirname(out), '_mapping_questions.json');
  fs.writeFileSync(questionsPath, JSON.stringify({ questions }, null, 2), 'utf8');
  console.log(JSON.stringify({ ok: true, products: products.length, questions: questions.length, lowConfidence: products.filter((p) => p._confidence < 1).length, out }, null, 2));
}

main().catch((e) => { console.error('映射失败: ' + e.message); process.exit(1); });
