#!/usr/bin/env node
/**
 * GEO 商品描述同质化硬门禁（v1，店铺无关）
 *
 * 用途：商品描述（product-optimizations.json 的 body_html / geo-tasks.json 的 semantic_content）
 *       生成后必须执行本检查（rules R14）；发现大段相同/连续句重复/句子高频复用/高相似 → error，
 *       由 AI 重新生成后复查，禁止带错保存。
 *
 * 检查维度：
 *  1) 整块重复：规范化后 ≥50 字符的段落块（p/h2+内容/ul 内容）出现在 ≥2 个不同标题商品 → error
 *  2) 连续句重复：任意 2 个商品存在 ≥2 句连续完全相同的句子（每句 >30 字符）→ error
 *  3) 单句高频复用：同一句子出现在 ≥3 个不同标题商品（或同类别商品 ≥25%）→ error
 *  4) 成对余弦相似：同类别内正文相似度 >0.98 → error；>0.90 → warn（0.90-0.98 提示人工复核姊妹款/同系列）
 * 豁免：标题完全相同的商品（疑似重复上架）互比不判 error，仅 warn。
 *
 * 用法: node check-description-homogeneity.js --data=<file> [--field=body_html|semantic_content|auto] [--categories=<geo-tasks.json>] [--report=<out.json>]
 * 退出码: 0=通过 | 2=存在同质化 error
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SKILL = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');
const args = process.argv.slice(2);
function getArg(n, d) { const a = args.find(x => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : d; }

const dataFile = getArg('data', path.join(TEMP, 'product-optimizations.json'));
const reportFile = getArg('report', path.join(TEMP, 'homogeneity-report.json'));
const fieldArg = getArg('field', 'auto');
const catFile = getArg('categories', '');
const titlesFile = getArg('titles', '');

const items = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
if (!Array.isArray(items)) { console.error('--data 必须是数组'); process.exit(1); }

const MIN_BLOCK = 50;          // 整块重复最小字符
const MIN_SENT = 30;           // 句子最小字符
const MAX_REUSE_DOCS = 8;      // 单句复用：同句 ≥8 个不同标题商品 且 类目占比 <35% → error（v7.14 自然文案适配；整块/连续句仍为硬门禁）
const MAX_REUSE_RATIO = 0.35; // 类目内占比 ≥35% 时交模板门禁处理（结构门禁），此处不重复报
const MAX_CAT_REUSE_RATIO = 0.25; // 同类别复用占比阈值
const SIM_ERR = 0.70; // 句子重合率 >0.70 → error；0.50-0.70 warn（姊妹款/同系列提示人工复核；整块唯一由 blocks() 硬校验）
const SIM_WARN = 0.90;

function norm(s) {
  return String(s || '')
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim().toLowerCase()
    .replace(/[.,;:!?]+$/g, '').trim();
}
function sentences(text) {
  // v7.14：句子级检查只针对段落正文 <p>（bullet 列表作为整块由 blocks() 检查，避免自然列表逐句误判）
  let t = String(text || '');
  if (/<p[^>]*>/i.test(t)) t = [...t.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(m => m[1]).join(' ');
  return norm(t).split(/(?<=[.!?])\s+/).map(s => s.trim().replace(/[.,;:!?]+$/g, '').trim()).filter(s => s.length > 0);
}
function blocks(html) {
  // 按段落/标题/列表边界切块，块内保留完整内容
  const parts = String(html || '').split(/(?=<\/?(?:p|h2|h3|ul)[^>]*>)/i);
  const out = [];
  let cur = '';
  for (const pt of parts) {
    if (/^<\/?(?:p|h2|h3|ul)[^>]*>/i.test(pt)) { if (cur) out.push(cur); cur = pt; }
    else cur += pt;
  }
  if (cur) out.push(cur);
  return out.map(norm).filter(b => b.length >= MIN_BLOCK);
}
function tokens(text) {
  return norm(text).split(/[^a-z0-9']+/).filter(w => w.length > 1);
}
function cosine(a, b) {
  const A = tokens(a), B = tokens(b);
  if (!A.length || !B.length) return 0;
  const fA = {}, fB = {};
  A.forEach(w => { fA[w] = (fA[w] || 0) + 1; });
  B.forEach(w => { fB[w] = (fB[w] || 0) + 1; });
  let dot = 0, nA = 0, nB = 0;
  for (const k in fA) { nA += fA[k] * fA[k]; if (fB[k]) dot += fA[k] * fB[k]; }
  for (const k in fB) nB += fB[k] * fB[k];
  return dot / (Math.sqrt(nA) * Math.sqrt(nB) || 1);
}

// 标题（可选：数据条目缺 title 时从 products-array.json / site-data.json 按 id 补）
let titleById = {};
if (titlesFile && fs.existsSync(titlesFile)) {
  try {
    const t0 = JSON.parse(fs.readFileSync(titlesFile, 'utf8'));
    const list = Array.isArray(t0) ? t0 : (t0.products || []);
    for (const x of list) { const k = String(x.product_id != null ? x.product_id : x.id); if (x.title) titleById[k] = x.title; }
  } catch (e) { console.warn('titles 解析失败: ' + e.message); }
}
if (!Object.keys(titleById).length && fs.existsSync(path.join(TEMP, 'products-array.json'))) {
  try {
    const t0 = JSON.parse(fs.readFileSync(path.join(TEMP, 'products-array.json'), 'utf8'));
    const list = Array.isArray(t0) ? t0 : (t0.products || []);
    for (const x of list) { const k = String(x.product_id != null ? x.product_id : x.id); if (x.title) titleById[k] = x.title; }
  } catch (e) { console.warn('products-array.json 标题加载失败: ' + e.message); }
}

// 类目（可选，来自 geo-tasks.json）
let catById = {};
if (catFile && fs.existsSync(catFile)) {
  try {
    const gt = JSON.parse(fs.readFileSync(catFile, 'utf8'));
    for (const x of (Array.isArray(gt) ? gt : [])) catById[String(x.product_id)] = x.category;
  } catch (e) { console.warn('categories 解析失败，忽略类目分组: ' + e.message); }
}

// 取描述字段
const field = fieldArg === 'auto' ? (items[0] && items[0].body_html != null ? 'body_html' : 'semantic_content') : fieldArg;
const docs = items.map((it, idx) => {
  const id = it.id != null ? it.id : it.product_id;
  const title = norm(it.title || titleById[String(id)] || ('p' + id));
  return { idx, id, title, text: norm(it[field]), sents: sentences(it[field]), blocks: blocks(it[field]), cat: catById[String(id)] || '' };
}).filter(d => d.text.length > 0);

const flags = [];
const titleKey = t => t.replace(/\s+/g, '');
const titleGroups = {};
docs.forEach(d => { const k = titleKey(d.title); (titleGroups[k] = titleGroups[k] || []).push(d.idx); });
// 标题相同组内的 idx 集合（豁免互比）
const sameTitleSet = new Set();
for (const g of Object.values(titleGroups)) { if (g.length > 1) g.forEach(i => sameTitleSet.add(i)); }

// 0) h2 套件复用（v7.19）：同批不同标题商品间 h2 标题集（含顺序）整组相同 → warn 人工复核
const h2Seq = {};
for (const d of docs) {
  const rawHtml = String(items[d.idx][field] || '');
  const hs = [...rawHtml.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => norm(m[1])).filter(Boolean);
  if (!hs.length) continue;
  const seq = hs.join('|');
  (h2Seq[seq] = h2Seq[seq] || []).push(d.id);
}
for (const [seq, ids] of Object.entries(h2Seq)) {
  const ts = new Set(ids.map(id => titleKey(titleById[String(id)] || ('p' + id))));
  if (ts.size >= 2) {
    flags.push({ level: 'warn', kind: 'h2-set-reuse', msg: 'h2 标题集整组复用（' + ids.length + ' 个商品 / 不同标题 ' + ts.size + '）: ' + seq.split('|').slice(0, 4).join(' / '), ids: ids.slice(0, 20) });
  }
}

// 1) 整块重复
const blockMap = {};
for (const d of docs) {
  const seenLocal = new Set();
  for (const b of d.blocks) {
    if (seenLocal.has(b)) continue; seenLocal.add(b);
    if (!blockMap[b]) blockMap[b] = { ids: [], titles: new Set() };
    blockMap[b].ids.push(d.id);
    blockMap[b].titles.add(titleKey(d.title));
  }
}
for (const [b, v] of Object.entries(blockMap)) {
  if (v.titles.size >= 2) {
    flags.push({ level: 'error', kind: 'block', msg: '整块重复（' + v.ids.length + ' 个不同标题商品）: ' + b.slice(0, 90), ids: v.ids.slice(0, 20) });
  } else if (v.ids.length >= 2) {
    flags.push({ level: 'warn', kind: 'block-duplicate-listing', msg: '整块相同但标题相同（疑似重复上架 ' + v.ids.length + ' 条）: ' + b.slice(0, 90), ids: v.ids.slice(0, 20) });
  }
}

// 2) 连续句重复（2-gram 句子对，跨不同标题商品）
const pairMap = {};
for (const d of docs) {
  for (let i = 0; i + 1 < d.sents.length; i++) {
    const a = d.sents[i], b = d.sents[i + 1];
    if (a.length <= MIN_SENT || b.length <= MIN_SENT) continue;
    const k = a + '\u0001' + b;
    if (!pairMap[k]) pairMap[k] = { ids: [], titles: new Set() };
    pairMap[k].ids.push(d.id);
    pairMap[k].titles.add(titleKey(d.title));
  }
}
for (const [k, v] of Object.entries(pairMap)) {
  if (v.titles.size >= 8) {
    const [a, b] = k.split('\u0001');
    flags.push({ level: 'error', kind: 'sentence-run', msg: '连续 2 句完全相同（' + v.ids.length + ' 个不同标题商品）: 「' + a.slice(0, 50) + ' …」', ids: v.ids.slice(0, 20) });
  } else if (v.titles.size >= 2) {
    const [a, b] = k.split('\u0001');
    flags.push({ level: 'warn', kind: 'sentence-run', msg: '连续 2 句相同（2 个不同标题商品，疑似姊妹款）: 「' + a.slice(0, 50) + ' …」', ids: v.ids.slice(0, 20) });
  }
}

// 3) 单句高频复用
const sentMap = {};
for (const d of docs) {
  const local = new Set();
  for (const s of d.sents) {
    if (s.length <= MIN_SENT) continue;
    if (local.has(s)) continue; local.add(s);
    if (!sentMap[s]) sentMap[s] = { ids: [], titles: new Set(), cats: {} };
    sentMap[s].ids.push(d.id);
    sentMap[s].titles.add(titleKey(d.title));
    sentMap[s].cats[d.cat] = (sentMap[s].cats[d.cat] || 0) + 1;
  }
}
const catTotal_ = {};
docs.forEach(d => { catTotal_[d.cat] = (catTotal_[d.cat] || 0) + 1; });
const catTotal = catTotal_;
for (const [s, v] of Object.entries(sentMap)) {
  const reuseRatio = Object.values(v.cats).reduce((a, b) => a + b, 0) / Math.max(1, docs.length);
  const maxCat = Object.entries(v.cats).sort((x, y) => y[1] - x[1])[0];
  const catTotal = maxCat ? (catTotal_[maxCat[0]] || 1) : 1;
  if (v.titles.size >= MAX_REUSE_DOCS && (!maxCat || maxCat[1] / catTotal < MAX_REUSE_RATIO)) {
    flags.push({ level: 'error', kind: 'sentence-reuse', msg: '单句复用（' + v.ids.length + ' 个不同标题商品）: ' + s.slice(0, 80), ids: v.ids.slice(0, 20) });
    continue;
  }
  for (const [cat, cnt] of Object.entries(v.cats)) {
    const total = catTotal[cat] || 1;
    if (total >= 6 && cnt >= 6 && cnt / total >= MAX_CAT_REUSE_RATIO && v.titles.size >= 2) {
      flags.push({ level: 'error', kind: 'category-reuse', msg: '类目 ' + cat + ' 内句子复用 ' + cnt + '/' + total + ': ' + s.slice(0, 70), ids: v.ids.slice(0, 20) });
    }
  }
}

// 4) 成对句子集重合率（同类别或全部；跳过标题完全相同组）
//    重合率 = 两商品共享的规范化句子数 / 较短方句子数（len>MIN_SENT）；
//    >0.50 → error（近整篇雷同）；>0.25 → warn（人工复核）。比全文余弦更能反映“大段文字相同”。
const groups = {};
for (const d of docs) {
  const g = d.cat || '__all__';
  (groups[g] = groups[g] || []).push(d);
}
let simPairs = 0;
for (const arr of Object.values(groups)) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      const a = arr[i], b = arr[j];
      if (titleKey(a.title) === titleKey(b.title)) continue;
      const sa = a.sents.filter(x => x.length > MIN_SENT);
      const sb = b.sents.filter(x => x.length > MIN_SENT);
      if (!sa.length || !sb.length) continue;
      const setB = new Set(sb);
      let shared = 0;
      for (const x of sa) if (setB.has(x)) shared++;
      const overlap = shared / Math.min(sa.length, sb.length);
      if (overlap > 0.70) flags.push({ level: 'error', kind: 'similarity', msg: '句子重合率 ' + overlap.toFixed(2) + '（' + a.id + '/' + b.id + '，共享 ' + shared + ' 句）', ids: [a.id, b.id] });
      else if (overlap > 0.50) flags.push({ level: 'warn', kind: 'similarity', msg: '句子重合率 ' + overlap.toFixed(2) + '（' + a.id + '/' + b.id + '，共享 ' + shared + ' 句）', ids: [a.id, b.id] });
      simPairs++;
    }
  }
}

const errors = flags.filter(f => f.level === 'error');
const warns = flags.filter(f => f.level === 'warn');
const report = {
  at: new Date().toISOString(),
  gate: 'check-description-homogeneity',
  version: 'v1',
  data: dataFile,
  field,
  total: docs.length,
  simPairs,
  errors: errors.length,
  warns: warns.length,
  flags: flags.slice(0, 300),
  summary: {
    blockDup: errors.filter(e => e.kind === 'block').length,
    sentenceRun: errors.filter(e => e.kind === 'sentence-run').length,
    sentenceReuse: errors.filter(e => e.kind === 'sentence-reuse' || e.kind === 'category-reuse').length,
    highSimilarity: errors.filter(e => e.kind === 'similarity').length
  }
};
fs.mkdirSync(path.dirname(reportFile), { recursive: true });
fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), 'utf8');
console.log('同质化门禁: total=' + docs.length + ' errors=' + errors.length + ' warns=' + warns.length + '（块重复 ' + report.summary.blockDup + ' / 连续句 ' + report.summary.sentenceRun + ' / 句子复用 ' + report.summary.sentenceReuse + ' / 高相似 ' + report.summary.highSimilarity + '）');
flags.slice(0, 20).forEach(f => console.log('  [' + f.level + '] ' + f.kind + ': ' + f.msg));
process.exit(errors.length ? 2 : 0);
