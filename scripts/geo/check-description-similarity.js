#!/usr/bin/env node
/**
 * 描述质量门禁 v9 — 合规 + 模板拦截 + 综合相似度 + product_content_score + fact_diff
 * 输入: product-optimizations.json / content-strategies.json / descriptions-meta.json / site-data.json / geo-products.json
 * 输出: description-quality-report.json
 * 退出码: 2=存在硬错误（合规/模板整句复制） | 0=通过（warn 允许）
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SKILL = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');

const args = process.argv.slice(2);
function getArg(name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
const dataFile = getArg('data', path.join(TEMP, 'product-optimizations.json'));
const reportFile = getArg('report', path.join(TEMP, 'description-quality-report.json'));
function safeJson(p, fb) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return fb; } }
const opts = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const strategies = safeJson(path.join(TEMP, 'content-strategies.json'), { marketing_phrase_blacklist: [], products: [], versions: {} });
const site = safeJson(path.join(TEMP, 'site-data.json'), { products: [] });
let geoList = safeJson(path.join(TEMP, 'geo-products.json'), null);
if (!Array.isArray(geoList)) geoList = safeJson(path.join(TEMP, 'geo-tasks.json'), []);
const MARKETING = strategies.marketing_phrase_blacklist || [];
const GATE_VERSION = 'v7.21';
const stratByPid = Object.fromEntries((strategies.products || []).map(s => [s.product_id, s]));

const CURRENCY_RE = /(\$|€|£|¥|usd|eur|gbp|cny|rmb)\s?\d|\d\s?(\$|€|£|¥)/i;
const SKU_RE = /\b(?:ce|sku)\s*[-: ]+\s*[0-9][a-z0-9-]*\b/i;

function stripHtml(html) { return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim(); }
function tokens(text) { return String(text || '').toLowerCase().split(/[^a-z0-9']+/).filter(w => w.length > 1); }
function wordSet(text) { return new Set(tokens(text)); }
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
function ngramSim(a, b, n) {
  const ga = {}, gb = {};
  const ta = tokens(a), tb = tokens(b);
  for (let i = 0; i + n <= ta.length; i++) { const g = ta.slice(i, i + n).join(' '); ga[g] = (ga[g] || 0) + 1; }
  for (let i = 0; i + n <= tb.length; i++) { const g = tb.slice(i, i + n).join(' '); gb[g] = (gb[g] || 0) + 1; }
  let inter = 0;
  for (const g in ga) if (gb[g]) inter += Math.min(ga[g], gb[g]);
  const total = Object.values(ga).reduce((a, b) => a + b, 0) + Object.values(gb).reduce((a, b) => a + b, 0);
  return total ? (2 * inter) / total : 0;
}
function sentences(text) { return String(text || '').split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => s.length > 20); }

function firstPara(html) { const m = String(html || '').match(/<p[^>]*>([\s\S]*?)<\/p>/i); return m ? stripHtml(m[1]) : stripHtml(html); }
function productType(id) { const g = geoList.find(x => x.product_id === id); return g && g.product_type || 'unknown'; }

const flags = [];
const scores = [];
const byType = {};
opts.forEach(o => { const t = productType(o.id); (byType[t] = byType[t] || []).push(o); });

// ---- MinHash/LSH（万级预留：类型 >60 商品时用候选对，≤60 保持全对全） ----
const LSH_TYPE_THRESHOLD = 60;
function shingles(text, n) {
  const toks = tokens(text);
  const out = [];
  for (let i = 0; i + n <= toks.length; i++) out.push(toks.slice(i, i + n).join(' '));
  return out;
}
function minHash(text, bands, rows) {
  const sig = [];
  const sh = shingles(text, 3);
  for (let b = 0; b < bands; b++) {
    let mn = Infinity;
    for (const g of sh) {
      const h = parseInt(crypto.createHash('sha256').update(b + ':' + g).digest('hex').slice(0, 8), 16);
      if (h < mn) mn = h;
    }
    sig.push(mn);
  }
  return sig; // bands 个值，每个 band 一行
}
function candidatesFor(typeArr) {
  const n = typeArr.length;
  if (n <= LSH_TYPE_THRESHOLD) { // 全对全
    const pairs = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
    return pairs;
  }
  const BANDS = 24;
  const sigs = typeArr.map(x => minHash(stripHtml(x.body_html), BANDS, 8));
  const buckets = {};
  for (let i = 0; i < n; i++) {
    for (let b = 0; b < BANDS; b++) {
      const k = b + '|' + sigs[i][b];
      (buckets[k] = buckets[k] || []).push(i);
    }
  }
  const seen = new Set();
  const pairs = [];
  for (const arr of Object.values(buckets)) {
    for (let a = 0; a < arr.length; a++) for (let b = a + 1; b < arr.length; b++) {
      const key = Math.min(arr[a], arr[b]) + ':' + Math.max(arr[a], arr[b]);
      if (!seen.has(key)) { seen.add(key); pairs.push([arr[a], arr[b]]); }
    }
  }
  return pairs;
}

for (const o of opts) {
  const label = 'product:' + o.id;
  const bodyText = stripHtml(o.body_html);
  const metaText = (o.meta_description || '') + ' ' + (o.meta_keywords || '') + ' ' + (o.meta_title || '');
  const strat = stratByPid[o.id] || {};
  const errors = [];

  // 1) 合规：无 img/ul/table
  // 结构铁律（硬门禁）：先段落后 h2；必须含 h2；必须含 ul/li；li 尽量多
  if (/<img|<table|<h1[^>]*>/i.test(o.body_html)) errors.push('body_html 含图片/表格/h1');
  const trimmedBody = String(o.body_html || '').trim();
  if (/^\s*<h2/i.test(trimmedBody)) errors.push('结构铁律：描述不能以 h2 开头，必须先有文字段落');
  const firstP = trimmedBody.match(/^\s*<p[^>]*>([\s\S]*?)<\/p>/i);
  if (!firstP || !stripHtml(firstP[1]).trim()) errors.push('结构铁律：缺少开头的文字段落');
  const h2Count = (String(o.body_html).match(/<h2[^>]*>/gi) || []).length;
  const h3Count = (String(o.body_html).match(/<h3[^>]*>/gi) || []).length;
  if (h2Count < 3) errors.push('结构铁律：h2 必须 ≥3 个（当前 ' + h2Count + '，要求 3–6）');
  if (h2Count > 6) errors.push('h2 数量 ' + h2Count + '（≤6）');
  // v7.34: h3 无数量限制
  const h2Headings = [...String(o.body_html).matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => stripHtml(m[1]).trim().toLowerCase());
  if (new Set(h2Headings).size !== h2Headings.length) errors.push('h2 标题存在重复（每个 h2 角度/内容必须不同）');
  const h2Segs = String(o.body_html).split(/<h2[^>]*>/i);
  for (let i = 1; i < h2Segs.length; i++) {
    const after = h2Segs[i].replace(/^[\s\S]*?<\/h2>/i, '');
    const pm = after.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const pText = pm ? stripHtml(pm[1]).trim() : '';
    if (!pm || pText.split(/\s+/).filter(Boolean).length < 2 || pText.length < 60) errors.push('h2 缺少详细阐述段落（每个 h2 下必须有 ≥1 段 ≥2 句/≥60 字符的文字）');
  }
  const ulCount = (String(o.body_html).match(/<ul[^>]*>/gi) || []).length;
  if (ulCount < 1) errors.push('结构铁律：缺少 ul');
  if (ulCount > 1) errors.push('ul 数量 ' + ulCount + '（≤1）');
  const liCount = (String(o.body_html).match(/<li[^>]*>/gi) || []).length;
  if (liCount < 3) errors.push('结构铁律：li 过少 ' + liCount + '（必须 ≥3，尽量多）');
  if (liCount > 8) errors.push('li 数量 ' + liCount + '（≤8）');
  if (liCount > 0 && liCount < 5) flags.push({ label, field: 'structure', level: 'warn', msg: 'li 仅 ' + liCount + ' 条，列表内容可更多' });
  const tplH = [...String(o.body_html).matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)].map(m => stripHtml(m[1]).trim()).find(h => /features|benefits|why choose|specifications|overview|faq/i.test(h));
  if (tplH) errors.push('模板标题词: ' + tplH.slice(0, 40));
  if (liCount > 0) {
    const liTexts = [...String(o.body_html).matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(m => stripHtml(m[1]));
    for (const lt of liTexts) if (/\d+(\.\d+)?\s*(lb|lbs|kg)\b|\$|return|refund|arrive within|overseas warehouses?|\bsku\b/i.test(lt)) errors.push('li 含禁词: ' + lt.slice(0, 30));
  }
  // 2) 合规：无价格/货币/SKU
  if (CURRENCY_RE.test(bodyText) || CURRENCY_RE.test(metaText)) errors.push('包含价格或货币');
  if (SKU_RE.test(bodyText)) errors.push('描述含 SKU');
  // 3) 营销词
  const mhits = MARKETING.filter(m => bodyText.toLowerCase().includes(m) || metaText.toLowerCase().includes(m));
  if (mhits.length) errors.push('营销短语: ' + mhits.join(','));
  // 4) 段落数
  const pCount = (o.body_html.match(/<p[^>]*>/g) || []).length;
  if (pCount < 3 || pCount > 5) flags.push({ label, field: 'paragraphs', level: 'warn', msg: '段落数 ' + pCount + '（合理 3-5）' });
  // 5) 长度
  const words = bodyText.split(/\s+/).filter(Boolean).length;
  const [minW, maxW] = strat.length_target || [180, 400];
  if (words <= 100) errors.push('词数不足（铁律 words>100）: ' + words + ' 词');
  const titleW = String(o.title || '').split(/\s+/).filter(Boolean).length;
  const titleLen = String(o.title || '').length;
  // v7.27：标题长度仅建议（5-12 词 / 45-65 字符），不设严格硬限，偏离仅 warn
  if (titleW < 3 || titleW > 15) flags.push({ label, field: 'title', level: 'warn', msg: '标题词数 ' + titleW + '（建议 5-12 词）' });
  if (titleLen > 150 || titleLen < 40) flags.push({ label, field: 'title', level: 'warn', msg: '标题字符 ' + titleLen + '（建议 40-150）' });
  // v7.27：meta_title / meta_description / meta_keywords 长度仅建议，不设严格硬限，偏离仅 warn
  const mtLen = String(o.meta_title || '').length;
  if (mtLen < 40 || mtLen > 150) flags.push({ label, field: 'meta', level: 'warn', msg: 'meta_title ' + mtLen + '（建议 40-150）' });
  const mdLen = String(o.meta_description || '').length;
  if (mdLen < 80 || mdLen > 1000) flags.push({ label, field: 'meta', level: 'warn', msg: 'meta_description ' + mdLen + '（建议 80-1000）' });
  const mkCount = String(o.meta_keywords || '').split(',').map(x => x.trim()).filter(Boolean).length;
  if (mkCount < 3 || mkCount > 10) flags.push({ label, field: 'meta', level: 'warn', msg: 'meta_keywords 数量 ' + mkCount + '（建议 3-10）' });
  if (words < minW * 0.85) flags.push({ label, field: 'length', level: 'warn', msg: '低于目标下限: ' + words + ' < ' + minW });
  if (words > maxW * 1.15) flags.push({ label, field: 'length', level: 'warn', msg: '词数超限: ' + words + ' > ' + maxW });
  // v7.34: 全文禁止价格/货币/重量数值（含 lb/kg/g/gram）
  function v734W(t) {
    const units = ['kg','lb','lbs','g','gram','grams'];
    const x = String(t || '').toLowerCase();
    for (const u of units) {
      let i = x.indexOf(u);
      while (i > 0) {
        const p = x[i - 1]; if (p >= '0' && p <= '9') return true;
        const q = x[i - 2]; if (p === ' ' && q >= '0' && q <= '9') return true;
        i = x.indexOf(u, i + 1);
      }
    }
    const words = x.split(/[^a-z]+/);
    return false;
  }
  function v734P(t) {
    const syms = ['$','€','£','¥','usd','eur','gbp','cny','rmb'];
    const x = String(t || '').toLowerCase();
    for (const s of syms) {
      let i = x.indexOf(s);
      while (i >= 0) {
        const a = x[i + s.length] || ''; if (a >= '0' && a <= '9') return true;
      // v7.35: 裸金额（X.YY + fee/charge/cost/amount 上下文）也视为价格
    let di = x.indexOf(String.fromCharCode(46));
    while (di > 0) {
      const a = x[di - 1], b = x[di + 1], c2 = x[di + 2];
      if (a >= '0' && a <= '9' && b >= '0' && b <= '9' && c2 >= '0' && c2 <= '9') {
        if (/(fee|charge|cost|amount)/.test(x)) return true;
      }
      di = x.indexOf(String.fromCharCode(46), di + 1);
    }
      i = x.indexOf(s, i + 1);
      }
    }
    const pw = x.split(/[^a-z]+/);
    return pw.indexOf('price') >= 0 || pw.indexOf('priced') >= 0;
  }
  const pwAll = bodyText + ' ' + String(o.title || '') + ' ' + String(o.meta_title || '') + ' ' + String(o.meta_description || '') + ' ' + String(o.meta_keywords || '');
  if (v734W(pwAll)) errors.push('包含重量数值（禁止价格/货币/重量）');
  if (v734P(pwAll)) errors.push('包含价格/货币（禁止价格/货币/重量）');
  // 6) fact_diff：事实保全（通用）——对照商品自身 specifications + product_attributes 的全部文本值，
  //    排除价格类与纯数字（R3 正文禁价格）；无固定字段名/品类词（v7.14）。
  const geoRec = geoList.find(g => g.product_id === o.id) || {};
  const spec = (geoRec.specifications || {});
  const attr = (geoRec.product_attributes || {});
  const factHits = [];
  const factVals = [];
  const pushFact = v => { const t = String(v || '').trim(); if (!t || /^\d+(\.\d+)?$/.test(t)) return; if (t.toLowerCase().replace(/[\s-]+/g, ' ').trim() === String(geoRec.product_type || '').toLowerCase().replace(/[\s-]+/g, ' ').trim()) return; factVals.push(t.toLowerCase().replace(/[\s-]+/g, ' ').trim()); };
  for (const [k, v] of Object.entries(spec)) if (!/price|cost|amount|brand|vendor/i.test(k)) pushFact(v);
  for (const [k, v] of Object.entries(attr)) if (!/price|cost|amount|brand|vendor/i.test(k)) pushFact(v);
  // token 级校验：事实的每个显著词须出现在 正文+标题+meta 之一（v7.14；v7.32 归一化容错，降低同义词/表述差异误报）
  const factContent = (bodyText + ' ' + String(o.title || '') + ' ' + String(o.meta_description || '') + ' ' + String(o.meta_keywords || '')).toLowerCase();
  const normTok = w => String(w).toLowerCase().replace(/s$/, '').replace(/(ed|ing)$/, '');
  const STOP_TOK = new Set(['the','and','for','with','that','this','from','your','have','was','are','all','our','its','not','but','can','has','will','each','more','which','when','where','what','how','into','over','only','also','than','they','them','their']);
  for (const fv of factVals) {
    const toks = fv.split(/[^a-z0-9]+/).map(normTok).filter(w => w.length > 3 && !STOP_TOK.has(w));
    if (!toks.length) continue;
    const missing = toks.filter(t => !factContent.includes(t));
    if (missing.length === toks.length) factHits.push(fv);
    else if (missing.length > 0) flags.push({ label, field: 'fact_diff', level: 'warn', msg: '规格事实部分缺失（' + missing.join(',') + '）: ' + fv.slice(0, 60) });
  }
  if (factHits.length) errors.push('fact_diff 丢失规格事实: ' + factHits.join(','));
  // 7) covered_elements 覆盖（读 descriptions-meta）
  // 8) 可读性
  const sents = sentences(bodyText);
  const avgSent = sents.length ? sents.reduce((a, s) => a + s.split(/\s+/).length, 0) / sents.length : 0;
  const readability = (avgSent >= 12 && avgSent <= 32) ? 1 : (avgSent >= 8 && avgSent <= 40 ? 0.6 : 0.3);

  scores.push({ id: o.id, words, paragraphs: pCount, avgSentence: Math.round(avgSent * 10) / 10, errors: errors.slice(0, 4) });
  errors.forEach(e => flags.push({ label, field: 'compliance', level: 'error', msg: e }));
}

// 9) 模板拦截 + 综合相似度（按 product_type 分块）
const sentenceReuse = {}; // key: type|sentence -> Set(product ids)
const openingCount = {};
const sims = [];
for (const t of Object.keys(byType)) {
  const arr = byType[t];
  const pairList = candidatesFor(arr);
  for (const [i, j] of pairList) {
    const a = arr[i];
    const b2 = arr[j];
    const openA = firstPara(a.body_html);
    const sentsA = sentences(stripHtml(a.body_html));
    const typeKey = t;
    {
      const b = b2;
      const openB = firstPara(b.body_html);
      const sentsB = sentences(stripHtml(b.body_html));
      const openSim = cosine(openA, openB);
      // 核心句重叠
      const setB = new Set(sentsB.map(s => s.toLowerCase()));
      let coreOverlap = 0;
      for (const sa of sentsA) if (setB.has(sa.toLowerCase())) coreOverlap++;
      const coreSim = sentsA.length ? coreOverlap / sentsA.length : 0;
      const ng = (ngramSim(stripHtml(a.body_html), stripHtml(b.body_html), 3) + ngramSim(stripHtml(a.body_html), stripHtml(b.body_html), 4)) / 2;
      const overall = 0.4 * openSim + 0.4 * coreSim + 0.2 * ng;
      sims.push({ a: a.id, b: b.id, type: t, opening: Math.round(openSim * 100) / 100, core: Math.round(coreSim * 100) / 100, ngram: Math.round(ng * 100) / 100, overall: Math.round(overall * 100) / 100 });
      // 模板：整句复制
      const setA = new Set(sentsA.map(s => s.toLowerCase()));
      for (const sb of sentsB) {
        if (setA.has(sb.toLowerCase()) && sb.length > 40) {
          const k = t + '|' + sb.toLowerCase();
          if (!sentenceReuse[k]) sentenceReuse[k] = new Set();
          sentenceReuse[k].add(a.id);
          sentenceReuse[k].add(b.id);
          if (sentenceReuse[k].size === 2) flags.push({ label: 'template', field: 'sentence', level: 'warn', msg: '整句复用: ' + sb.slice(0, 60) + '（' + a.id + '/' + b.id + '）' });
        }
      }
    }
    // 开头句式复用率（同类型）
    const openPhrase = openA.toLowerCase().split(/\s+/).slice(0, 4).join(' ');
    openingCount[typeKey + '|' + openPhrase] = (openingCount[typeKey + '|' + openPhrase] || 0) + 1;
  }
}
for (const k in sentenceReuse) {
  // 阈值：同类型商品数的 35%（至少 8 条）→ 模板整句复制（error）；否则 warn 已记录
  const typeKey = k.split('|')[0];
  const typeTotal = (byType[typeKey] || []).length;
  const threshold = Math.max(8, Math.ceil(typeTotal * 0.35));
  const cnt = sentenceReuse[k].size;
  if (cnt >= threshold) flags.push({ label: 'template', field: 'sentence', level: 'error', msg: '模板整句复制 ' + cnt + '/' + typeTotal + '（' + typeKey + '）: ' + k.slice(typeKey.length + 1, typeKey.length + 61) });
}
for (const k in openingCount) {
  const cnt = openingCount[k];
  const type = k.split('|')[0];
  const total = (byType[type] || []).length;
  if (total >= 6 && cnt / total > 0.15) flags.push({ label: 'opening:' + type, field: 'opening', level: 'warn', msg: '开头句式复用 ' + cnt + '/' + total + ': ' + k.split('|')[1] });
}

// 10) product_content_score
const simBy = {};
sims.forEach(s => { (simBy[s.a] = simBy[s.a] || []).push(s.overall); (simBy[s.b] = simBy[s.b] || []).push(s.overall); });
const scored = [];
for (const o of opts) {
  const rec = scores.find(x => x.id === o.id) || {};
  const avgSim = simBy[o.id] && simBy[o.id].length ? simBy[o.id].reduce((a, b) => a + b, 0) / simBy[o.id].length : 0;
  const uniqueness = Math.max(0, 100 - Math.round(avgSim * 100));
  const factAcc = rec.errors && rec.errors.length ? 50 : 100;
  const seoStruct = (rec.paragraphs === (stratByPid[o.id] || {}).paragraph_count ? 60 : 40) + (rec.words >= 150 ? 40 : 20);
  const conversion = (MARKETING.some(m => o.body_html.toLowerCase().includes(m)) ? 30 : 70) + (o.body_html.includes('warranty') || o.body_html.includes('inspection') ? 30 : 50);
  const score = Math.round(0.3 * factAcc + 0.25 * uniqueness + 0.2 * (readabilityScore(rec.avgSentence)) + 0.15 * Math.min(100, seoStruct) + 0.1 * conversion);
  scored.push({ id: o.id, fact_accuracy: factAcc, uniqueness, readability: Math.round(readabilityScore(rec.avgSentence)), seo_structure: Math.min(100, seoStruct), conversion, product_content_score: score, avg_similarity: Math.round(avgSim * 100) / 100 });
}
function readabilityScore(avgSent) {
  if (avgSent == null) return 70;
  if (avgSent >= 12 && avgSent <= 32) return 90;
  if (avgSent >= 8 && avgSent <= 40) return 60;
  return 30;
}

const highSim = sims.filter(s => s.overall > 0.85);
highSim.slice(0, 10).forEach(s => flags.push({ label: 'similarity', field: 'overall', level: 'warn', msg: s.a + '/' + s.b + ' 综合相似 ' + s.overall + '（opening ' + s.opening + ' core ' + s.core + ' ngram ' + s.ngram + '）' }));

const errors = flags.filter(f => f.level === 'error');
const warns = flags.filter(f => f.level === 'warn');
const report = {
  at: new Date().toISOString(),
  gate_version: GATE_VERSION,
  total: opts.length,
  errors: errors.length,
  warns: warns.length,
  high_similarity_pairs: highSim.length,
  flags: flags.slice(0, 300),
  errorsList: errors.slice(0, 100),
  scores: scored,
  similarity_samples: sims.filter(s => s.overall > 0.7).slice(0, 30)
};
fs.mkdirSync(TEMP, { recursive: true });
fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), 'utf8');
console.log('描述门禁: total=' + opts.length + ' errors=' + errors.length + ' warns=' + warns.length + ' 高相似对=' + highSim.length);
const avgScore = Math.round(scored.reduce((a, s) => a + s.product_content_score, 0) / scored.length);
console.log('product_content_score 平均: ' + avgScore + '（最低 ' + Math.min(...scored.map(s => s.product_content_score)) + '）');
flags.slice(0, 20).forEach(f => console.log('  [' + f.level + '] ' + f.label + ' ' + (f.field || '') + ': ' + f.msg));
process.exit(errors.length ? 2 : 0);