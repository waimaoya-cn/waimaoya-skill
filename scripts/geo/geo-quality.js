#!/usr/bin/env node
/**
 * GEO 质量门禁（保存前/验收复用）
 * 检查：英文（CJK 字符）、source_content_hash ≤63、事实字段黑名单（需商品数据支持）、
 *      跨商品重复句、类目内高频复用表达、标题-类目一致性、geo_score 客观评分（字段覆盖）。
 * 用法: node scripts/geo/geo-quality.js --data=<geo-tasks.json>[,<entity-tasks.json>] [--products=<product-data.json|site-data.json>] [--knowledge=<category-knowledge.json>] [--trust=<trust-data.json>] [--report=<out.json>]
 * 退出码: 0=通过 | 2=存在拦截项
 */
'use strict';
const path = require('path');
const fs = require('fs');
require('../base/runtime-context'); // 会话化 temp/... CLI 参数

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

const FACT_FIELDS = ['specifications', 'commercial_info', 'compatibility', 'limitations', 'not_suitable_for', 'product_attributes'];
const BLACKLIST = ['waterproof', 'ipx', 'certified', ' ce ', 'rohs', 'fda', 'oem', 'odm', 'moq', 'medical', 'food-grade', 'fireproof', 'explosion-proof'];
const RECOMMENDED_FIELDS = ['summary', 'semantic_content', 'product_type', 'category_path', 'key_features', 'benefits', 'use_cases', 'target_users', 'search_terms', 'faq'];

function walkStrings(obj, out) {
  for (const [k, v] of Object.entries(obj || {})) {
    if (typeof v === 'string') out.push({ k, v });
    else if (typeof v === 'object' && v !== null) walkStrings(v, out);
  }
}

// v7.14：移除品类固定关键词（评分/门禁不得依赖具体品类，独立站可经营任意品类）
const TRUST_PATTERNS = [
  { signal: 'warranty', re: /\bwarrant(y|ies)\b/i, desc: 'warranty claim' },
  { signal: 'quality_control', re: /\b(quality (control|inspection)|inspection|multi-point)\b/i, desc: 'quality control claim' },
  { signal: 'factory', re: /\b(factory|factory-direct|manufactur(er|ing|ed|es)?)\b/i, desc: 'factory/manufacturer claim' },
  { signal: 'shipping', re: /\b(shipping|overseas warehouses?|five days|5 days|delivery)\b/i, desc: 'shipping claim' },
  { signal: 'returns', re: /\b(return|refund)\b/i, desc: 'return/refund claim' },
  { signal: 'reviews', re: /\b(reviews?|testimonials?|verified buyer|customer review|5[- ]?star|five[- ]star)\b|\b\d(\.\d)?\s*\/\s*5\b|\u2605/i, desc: 'review claim' },
  { signal: 'certifications', re: /\b(certif\w*|iso\s*\d*|sgs|bsci|rohs|fda)\b/i, desc: 'certification claim' },
  { signal: 'founded_year', re: /\b(founded in|established in|since (19|20)\d{2}|est\. (19|20)\d{2})\b/i, desc: 'founded-year claim' },
  { signal: 'external', re: /\b(alibaba|made-in-china|third[- ]party|trade show|industry association|verified buyer|customer case)\b/i, desc: 'external validation claim' },
  { signal: 'contact', re: /\b(contact form|business hours|support inbox)\b/i, desc: 'contact/response claim' }
];

function trustDimStatus(trust, signal) {
  if (!trust || !trust.dimensions) return null;
  for (const d of Object.values(trust.dimensions)) {
    if (d.signals && d.signals.some(x => x.signal === signal)) return d.status;
  }
  return null;
}

function vals(o) {
  if (o == null) return '';
  if (typeof o === 'string') return o;
  if (Array.isArray(o)) return o.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
  if (typeof o === 'object') return Object.values(o).map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
  return String(o);
}
function trustText(item) {
  return [
    typeof item.summary === 'string' ? item.summary : '',
    typeof item.semantic_content === 'string' ? item.semantic_content : '',
    vals(item.key_facts),
    Array.isArray(item.faq) ? JSON.stringify(item.faq) : '',
    vals(item.commercial_info),
    vals(item.product_attributes),
    Array.isArray(item.differentiators) ? item.differentiators.join(' ') : '',
    Array.isArray(item.key_features) ? item.key_features.join(' ') : '',
    Array.isArray(item.benefits) ? item.benefits.join(' ') : '',
    Array.isArray(item.entities) ? JSON.stringify(item.entities) : ''
  ].join(' ').toLowerCase();
}
function factText(v) {
  if (typeof v === 'string') return v.toLowerCase();
  if (Array.isArray(v)) return v.map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ').toLowerCase();
  if (v && typeof v === 'object') return Object.values(v).map(x => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ').toLowerCase();
  return '';
}

function loadItems(dataPath) {
  const files = String(dataPath).split(',').map(x => x.trim()).filter(Boolean);
  const out = [];
  for (const f of files) {
    if (!fs.existsSync(f)) { console.warn('跳过缺失数据文件: ' + f); continue; }
    const arr = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!Array.isArray(arr)) { console.error('--data 必须是数组: ' + f); process.exit(1); }
    out.push(...arr);
  }
  if (!out.length) { console.error('--data 无可用文件'); process.exit(1); }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const dataPath = getArg(args, 'data', '');
  const reportPath = require('../base/runtime-context').resolveRuntimePath(getArg(args, 'report', 'temp/geo-workflow/quality-report.json'));
  const productsPath = getArg(args, 'products', '');
  const knowledgePath = getArg(args, 'knowledge', '');
  const trustPath = getArg(args, 'trust', '');
  if (!dataPath) { console.error('缺少或找不到 --data'); process.exit(1); }
  const items = loadItems(dataPath);
  const productData = productsPath && fs.existsSync(productsPath) ? JSON.parse(fs.readFileSync(productsPath, 'utf8')) : null;
  const knowledge = knowledgePath && fs.existsSync(knowledgePath) ? JSON.parse(fs.readFileSync(knowledgePath, 'utf8')) : null;
  const productList = Array.isArray(productData) ? productData : (productData && Array.isArray(productData.products) ? productData.products : null);
  const byId = {};
  const titleById = {};
  if (productList) for (const p of productList) {
    byId[String(p.product_id || p.id)] = JSON.stringify(p).toLowerCase();
    if (p.title) titleById[String(p.product_id || p.id)] = String(p.title).toLowerCase();
  }

  const trust = trustPath && fs.existsSync(trustPath) ? JSON.parse(fs.readFileSync(trustPath, 'utf8')) : null;
  const flags = [];
  const sentences = {};
  const phrases = {};
  const scores = [];
  items.forEach((item, idx) => {
    const id = item.product_id || item.collection_id || item.page_id || item.article_id || item.id;
    const label = item.entity + ':' + id;
    // 1) 英文（CJK）
    const strings = [];
    walkStrings(item, strings);
    for (const s of strings) {
      if (/[\u4e00-\u9fff]/.test(s.v)) { flags.push({ label, field: s.k, level: 'error', msg: '包含中文字符（GEO 强制英文）' }); break; }
    }
  // Legacy restrictions remain for non-product entities. Product knowledge preserves
  // technical quantities and uses source-linked semantic review for factual claims.
  function v734WeightHit(text) {
    const units = ['kg','lb','lbs','g','gram','grams'];
    const t = String(text || '').toLowerCase();
    for (const u of units) {
      let i = t.indexOf(u);
      while (i > 0) {
        const p = t[i - 1]; if (p >= '0' && p <= '9') return true;
        const q = t[i - 2]; if (p === ' ' && q >= '0' && q <= '9') return true;
        i = t.indexOf(u, i + 1);
      }
    }
    return false;
  }
  function v734PriceHit(text) {
    const syms = ['$','€','£','¥','usd','eur','gbp','cny','rmb'];
    const t = String(text || '').toLowerCase();
    for (const s of syms) {
      let i = t.indexOf(s);
      while (i >= 0) {
        const a = t[i + s.length] || ''; if (a >= '0' && a <= '9') return true;
      // v7.35: 裸金额（X.YY + fee/charge/cost/amount 上下文）也视为价格
    let di = t.indexOf(String.fromCharCode(46));
    while (di > 0) {
      const a = t[di - 1], b = t[di + 1], c2 = t[di + 2];
      if (a >= '0' && a <= '9' && b >= '0' && b <= '9' && c2 >= '0' && c2 <= '9') {
        if (/(fee|charge|cost|amount)/.test(t)) return true;
      }
      di = t.indexOf(String.fromCharCode(46), di + 1);
    }
      i = t.indexOf(s, i + 1);
      }
    }
    const pw = t.split(/[^a-z]+/);
    return pw.indexOf('price') >= 0 || pw.indexOf('priced') >= 0;
  }
  for (const s of strings) {
    if (item.entity !== 'product' && v734WeightHit(s.v)) flags.push({ label, field: s.k, level: "error", msg: "GEO 字段含重量/价格词（禁止价格/货币/重量）: " + s.v.slice(0, 50) });
    const moneyHit = item.entity === 'product'
      ? /(?:[$€£¥]\s*\d|\b(?:USD|EUR|GBP|CNY|RMB)\s*\d|\d(?:[\d,.]*\d)?\s*(?:USD|EUR|GBP|CNY|RMB)\b)/i.test(s.v)
      : v734PriceHit(s.v);
    if (moneyHit) flags.push({ label, field: s.k, level: "error", msg: "GEO contains an excluded transaction price: " + s.v.slice(0, 50) });
  }
  for (const f of FACT_FIELDS) {
    const fv = item[f];
    if (fv && typeof fv === 'object' && !Array.isArray(fv)) {
      for (const k of Object.keys(fv)) {
        if ((item.entity === 'product' ? /^(price|cost_price|currency|sku)$/i : /weight|gram|price|cost|amount/i).test(k)) flags.push({ label, field: f + "." + k, level: "error", msg: "GEO 事实字段含禁键（价格/货币/重量）: " + k });
      }
    }
  }
    // 2) hash 长度
    if (item.source_content_hash && String(item.source_content_hash).length > 63) {
      flags.push({ label, field: 'source_content_hash', level: 'error', msg: '超过 63 字符' });
    }
    // 3) 事实字段黑名单
    for (const f of FACT_FIELDS) {
      // Word presence is not entailment; products use the mandatory knowledge review.
      if (item.entity === 'product') continue;
      if (item[f] == null || item[f] === '') continue;
      const text = factText(item[f]);
      for (const w of BLACKLIST) {
        if (text.includes(w)) {
          const support = productData && byId[String(id)] ? byId[String(id)].includes(w) : null;
          if (support === false) flags.push({ label, field: f, level: 'error', msg: '事实字段出现未获商品数据支持的词: ' + w.trim() });
          else if (support === null) flags.push({ label, field: f, level: 'warn', msg: '事实字段出现黑名单词（未提供商品数据校验）: ' + w.trim() });
        }
      }
    }
    // 4) 重复句
    for (const f of ['summary', 'semantic_content']) {
      if (typeof item[f] === 'string') {
        const sents = item[f].split(/(?<=[.!?])\s+/).map(s => s.trim().toLowerCase()).filter(s => s.length > 30);
        for (const s of sents) {
          if (!sentences[s]) sentences[s] = { count: 0, first: label };
          sentences[s].count++;
          if (sentences[s].count > 1 && sentences[s].first !== label) flags.push({ label, field: f, level: 'warn', msg: '与 ' + sentences[s].first + ' 存在重复句: ' + s.slice(0, 50) });
        }
      }
    }
    // 4.5) 类目内高频复用表达（防同质化，warn）
    for (const f of ['key_features', 'benefits', 'use_cases']) {
      const arr = item[f];
      if (!Array.isArray(arr)) continue;
      for (const v of arr) {
        if (typeof v !== 'string' || v.length < 12) continue;
        const key = (item.category ? item.category + '|' : '') + v.toLowerCase();
        if (!phrases[key]) phrases[key] = { count: 0, category: item.category || '' };
        phrases[key].count++;
      }
    }
    // 5.5) 类目一致性（知识库引用类目 == 商品类目）
    if (knowledge && item.category) {
      if (!knowledge[item.category]) {
        flags.push({ label, field: 'category', level: 'error', msg: '知识库缺少该类目（可能串类/未采集）: ' + item.category });
      } else {
        const text = (typeof item.semantic_content === 'string' ? item.semantic_content : '') + ' ' +
          (Array.isArray(item.faq) ? JSON.stringify(item.faq) : '') + ' ' +
          (Array.isArray(item.search_terms) ? item.search_terms.join(' ') : '');
        // v7.32：词边界匹配 + 通用跨类名词豁免（footwear/outdoor 等通用英文词可合法出现在任意类目文案），降低误报
        const GENERIC_MENTION = new Set(['footwear', 'outdoor', 'apparel', 'accessories', 'travel', 'gift', 'everyday', 'gear', 'wear', 'care', 'sports']);
        for (const cat of Object.keys(knowledge)) {
          if (cat === item.category || cat.length < 3) continue;
          if (GENERIC_MENTION.has(cat)) continue;
          const re = new RegExp('\\b' + cat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
          if (re.test(text)) {
            flags.push({ label, field: 'category', level: 'warn', msg: '疑似引用其他类目知识: ' + cat });
          }
        }
      }
    }
    // 4.7) 用途一致性：由类目隔离与知识库类目校验兜底（v7.14 移除品类专用守卫）
    // 4.75) 标题-类目一致性：已随品类固定关键词一并移除（v7.14，改为人工/类目隔离兜底）
    // 4.77) 类型-原标题一致性（v7.22，数据驱动：product_type 核心名词须出现在原标题/正文，无固定品类词表）
    const origTitleLc = titleById[String(id)] || '';
    const origBodyLc = byId[String(id)] || '';
    if (origTitleLc && item.product_type) {
      const pt = String(item.product_type).toLowerCase().split(/\s+/).filter(Boolean);
      const head = pt[pt.length - 1] || '';
      const GENERIC_HEADS = ['product', 'care', 'gift', 'packaging', 'set', 'holder', 'accessory', 'gear', 'equipment'];
      if (head && GENERIC_HEADS.indexOf(head) === -1) {
        // v7.23h：佐证——标题/正文中存在长度≥3 且为 head 子串的词（如 handbag ← bag）视为类型一致
        const titleToks = origTitleLc.split(/[^a-z0-9]+/).filter(t => t.length >= 3);
        const bodyToks = origBodyLc.split(/[^a-z0-9]+/).filter(t => t.length >= 3);
        const corroborated = titleToks.some(t => head.includes(t)) || bodyToks.some(t => head.includes(t));
        if (!corroborated) {
          flags.push({ label, field: 'product_type', level: 'warn', msg: 'product_type 核心词 "' + head + '" 未在原标题/正文出现（疑似默认类型，需按商品真实数据核对）' });
        }
      }
      // 4.78) 材质声明溯源（v7.23h 修正：捕获 construction 前一个词作为材质声明词）
      const claimText = (Array.isArray(item.key_features) ? item.key_features.join(' ') : '') + ' ' + (item.summary || '') + ' ' + (item.semantic_content || '');
      const cm = /(?:^|[^a-z])([a-z][a-z0-9\-]*)\s+construction\b/i.exec(claimText);
      if (cm) {
        const n = cm[1].toLowerCase().replace(/s$/, '').replace(/(ed|ing)$/, '');
        if (origTitleLc.indexOf(n) === -1 && origBodyLc.indexOf(n) === -1) {
          flags.push({ label, field: 'material', level: 'warn', msg: '材质声明 "' + cm[1] + '" 未在商品数据中出现（疑似默认/无源材质）' });
        }
      }
    }
    // 4.8) Trust Layer 溯源门禁（--trust=trust-data.json）
    if (trust && item.entity !== 'product') {
      const tText = trustText(item);
      for (const tp of TRUST_PATTERNS) {
        if (tp.re.test(tText)) {
          const st = trustDimStatus(trust, tp.signal);
          if (st !== 'present') flags.push({ label, field: 'trust', level: 'error', msg: '信任声明无源可溯（' + tp.signal + ': ' + tp.desc + '）——站点数据不支持该声明' });
        }
      }
      if (Array.isArray(item.entities) && trust.author) {
        for (const e of item.entities) {
          if (e && (e.type === 'author' || /author/i.test(e.type || '')) && String(e.name || '').trim().toLowerCase() !== String(trust.author).trim().toLowerCase()) {
            flags.push({ label, field: 'trust', level: 'error', msg: '作者实体与站点真实 author 不一致: ' + e.name });
          }
        }
      }
    }
    // 5) geo_score 客观评分（字段覆盖）
    const present = RECOMMENDED_FIELDS.filter(f => item[f] != null && item[f] !== '' && !(Array.isArray(item[f]) && item[f].length === 0)).length;
    const score = Math.round((present / RECOMMENDED_FIELDS.length) * 100);
    scores.push({ label, coverageScore: score, geo_score: item.geo_score != null ? Number(item.geo_score) : null });
    if (item.entity !== 'product' && score < 50) flags.push({ label, level: 'warn', msg: '字段覆盖不足，客观评分 ' + score + ' < 50' });
  });

  const catCounts = {};
  items.forEach(item => { if (item.category) catCounts[item.category] = (catCounts[item.category] || 0) + 1; });
  for (const [key, ph] of Object.entries(phrases)) {
    if (ph.count < 5) continue;
    const catTotal = catCounts[ph.category] || 0;
    if (catTotal && (ph.count / catTotal) >= 0.35) {
      const phrase = key.split('|')[1] || key;
      flags.push({ label: 'category:' + ph.category, field: 'duplicate', level: 'warn', msg: '类目内高频复用表达（' + ph.count + '/' + catTotal + '）: ' + phrase.slice(0, 50) });
    }
  }
  const errors = flags.filter(f => f.level === 'error');
  const warns = flags.filter(f => f.level === 'warn');
  const out = { at: new Date().toISOString(), total: items.length, errors: errors.length, warns: warns.length, flags: flags.slice(0, 300), scores };
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('GEO 质量检查: total=' + items.length + ' errors=' + errors.length + ' warns=' + warns.length);
  flags.slice(0, 30).forEach(f => console.log(`  [${f.level}] ${f.label} ${f.field || ''}: ${f.msg}`));
  console.log('报告: ' + reportPath);
  process.exit(errors.length > 0 ? 2 : 0);
}

main();
