#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — apply-rules.js（用户文字指令应用 + 规范化 + 兜底）
 *
 * 用法:
 *   node scripts/product-file-import/apply-rules.js temp/_mapped.ndjson temp/_rules.json
 *        [--config=temp/_shop.json] [--out=temp/_enriched.ndjson] [--products=temp/_products.ndjson]
 *
 * 输入:
 *   _mapped.ndjson — AI 映射后的商品记录（每行一个商品）
 *   _rules.json    — AI 从用户文字指令解析出的结构化规则（见 fixtures/sample_rules.json）
 *   _shop.json     — 店铺配置（可选）: {skuUnique, imageMaxSize, imageAllowTypes, imageBaseUrl}
 *
 * 指令类型:
 *   fixed / random / formula / template / condition / imageTemplate
 * 兜底:
 *   - 数值/枚举规范化（货币符号、千分位、单位后缀、状态/重量单位）
 *   - SKU 自动生成（默认不生成、SKU 留空；可选 spu-option-num/option-num/spu-num/自定义模板；生成项标注 ai:autoSku）
 *   - body_html 为空时极简 <p> 描述（标注 ai:minimalBody，可关闭）
 * 输出:
 *   _enriched.ndjson（含 _sources 来源标注与 _pendingIssues）
 *   _products.ndjson（供 import-file.js 使用，内容同 enriched）
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const SKILL_DIR = path.resolve(__dirname, '..', '..');

// ═══════════════════════════════════════════════════════
// 1. 参数
// ═══════════════════════════════════════════════════════

function parseArgs(argv) {
  const args = { config: null, out: null, products: null };
  const pos = [];
  for (const a of argv) {
    if (a.startsWith('--config=')) args.config = a.slice('--config='.length);
    else if (a.startsWith('--out=')) args.out = a.slice('--out='.length);
    else if (a.startsWith('--products=')) args.products = a.slice('--products='.length);
    else pos.push(a);
  }
  args.mapped = pos[0];
  args.rules = pos[1];
  return args;
}

function loadJSON(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return fallback; }
}

// ═══════════════════════════════════════════════════════
// 2. 数值 / 枚举规范化
// ═══════════════════════════════════════════════════════

const CURRENCY_RE = /[¥$€£￥]/g;
const UNIT_RE = /(元|美元|欧元|件|个|只|瓶|套|克|千克|公斤|斤|kg|KG|g|GB|MB|k|K|万|w|W)$/;

function parseNumber(raw) {
  if (raw === undefined || raw === null) return { value: null, ambiguous: false };
  if (typeof raw === 'number') return { value: raw, ambiguous: false };
  let s = String(raw).trim().replace(CURRENCY_RE, '').replace(/\s+/g, '');
  if (s === '') return { value: null, ambiguous: false };
  let ambiguous = false;
  // 千分位: 1,234.56 / 1.234,56
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    s = s.replace(/,/g, '');
  } else if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (s.includes(',') && !s.includes('.')) {
    // 欧洲小数 59,99
    s = s.replace(',', '.');
    ambiguous = true;
  } else if (s.includes(',') && s.includes('.')) {
    s = s.replace(/,/g, '');
    ambiguous = true;
  }
  // 单位后缀（元/件/k 等）
  s = s.replace(UNIT_RE, (m, u) => {
    if (u === 'k' || u === 'K') { ambiguous = false; return ''; }
    return '';
  });
  if (/[kK]$/.test(s) && /^\d+(\.\d+)?$/.test(s.slice(0, -1))) {
    s = s.slice(0, -1);
    const n = parseFloat(s) * 1000;
    return { value: n, ambiguous };
  }
  const n = Number(s);
  if (isNaN(n)) return { value: null, ambiguous: true };
  return { value: n, ambiguous };
}

const WEIGHT_UNIT_MAP = {
  '克': 'g', 'g': 'g', 'G': 'g', 'gram': 'g', 'grams': 'g',
  '千克': 'kg', '公斤': 'kg', 'kg': 'kg', 'KG': 'kg', 'kilogram': 'kg',
  '磅': 'lb', 'lb': 'lb', 'LBS': 'lb', 'pound': 'lb',
  '盎司': 'oz', 'oz': 'oz', 'ounce': 'oz',
};

const STATUS_MAP = {
  '1': 1, '上架': 1, '已上架': 1, 'active': 1, 'enabled': 1, 'enable': 1, 'online': 1, 'publish': 1,
  '2': 2, '下架': 2, '已下架': 2, 'inactive': 2, 'disabled': 2, 'disable': 2, 'offline': 2, 'draft': 2, '草稿': 2,
};

function normalizeNumericField(rec, field, sources, issues) {
  if (rec[field] === undefined || rec[field] === '' || rec[field] === null) return;
  const r = parseNumber(rec[field]);
  if (r.value === null) {
    issues.push({ field, severity: 'needConfirm', message: '无法解析为数字: ' + rec[field], value: rec[field] });
    return;
  }
  rec[field] = r.value;
  if (r.ambiguous) {
    issues.push({ field, severity: 'needConfirm', message: '数值分隔符存在歧义（如 59,99），已按小数解析', value: rec[field] });
  }
}

// ═══════════════════════════════════════════════════════
// 3. 公式求值（安全，仅支持 + - * / ( ) 与数字/字段引用）
// ═══════════════════════════════════════════════════════

function tokenize(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[0-9.]/.test(expr[j])) j++;
      const num = Number(expr.slice(i, j));
      if (isNaN(num)) throw new Error('公式数字无效: ' + expr.slice(i, j));
      tokens.push({ t: 'num', v: num });
      i = j;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[A-Za-z0-9_$]/.test(expr[j])) j++;
      tokens.push({ t: 'id', v: expr.slice(i, j) });
      i = j;
      continue;
    }
    if ('+-*/()'.includes(ch)) { tokens.push({ t: ch, v: ch }); i++; continue; }
    throw new Error('公式含不支持字符: ' + ch);
  }
  return tokens;
}

class ExprParser {
  constructor(tokens, ctx) { this.toks = tokens; this.i = 0; this.ctx = ctx; }
  peek() { return this.toks[this.i]; }
  next() { return this.toks[this.i++]; }
  expect(t) { const x = this.next(); if (x.t !== t) throw new Error('公式语法错误，期望 ' + t); return x; }
  parse() {
    if (!this.toks.length) throw new Error('公式为空');
    const v = this.addSub();
    if (this.i !== this.toks.length) throw new Error('公式语法错误（多余内容）');
    return v;
  }
  addSub() {
    let v = this.mulDiv();
    while (this.peek() && (this.peek().t === '+' || this.peek().t === '-')) {
      const op = this.next().t;
      const r = this.mulDiv();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  mulDiv() {
    let v = this.primary();
    while (this.peek() && (this.peek().t === '*' || this.peek().t === '/')) {
      const op = this.next().t;
      const r = this.primary();
      v = op === '*' ? v * r : v / r;
    }
    return v;
  }
  primary() {
    const x = this.peek();
    if (!x) throw new Error('公式语法错误（提前结束）');
    if (x.t === 'num') { this.next(); return x.v; }
    if (x.t === 'id') {
      this.next();
      const val = this.ctx[x.v];
      if (typeof val !== 'number' || isNaN(val)) throw new Error('公式引用的字段不是数字: ' + x.v);
      return val;
    }
    if (x.t === '(') {
      this.next();
      const v = this.addSub();
      this.expect(')');
      return v;
    }
    throw new Error('公式语法错误');
  }
}

function evalFormula(expr, ctx) {
  return new ExprParser(tokenize(expr), ctx).parse();
}

// ═══════════════════════════════════════════════════════
// 4. 随机数（每商品独立、确定性种子）
// ═══════════════════════════════════════════════════════

function hashNum(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomValue(seed, min, max, precision) {
  const rnd = mulberry32(seed)();
  const raw = min + rnd * (max - min);
  const p = Math.pow(10, precision === undefined ? 2 : precision);
  return Math.round(raw * p) / p;
}

// ═══════════════════════════════════════════════════════
// 5. SKU 生成（用户规则 {SPU}-{option}-{NUM}）与 88.txt Meta/描述生成
// ═══════════════════════════════════════════════════════

let skuSeq = 0;

function escHtml(s) {
  return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// SKU 模式（内部名）：none=不生成（默认） / spu-option-num=SPU-规格-序号 / option-num=规格-序号 / spu-num=SPU-序号 / custom=自定义模板
// 规则：空段整体折叠；NUM 全局自增（导入内唯一）；长度 ≤90（超长丢弃 option，兜底 {SPU}-{NUM} 或 {NUM}）
function genSku(rec, v, mode, template) {
  skuSeq++;
  const opt = [v.option1, v.option2, v.option3].filter((x) => x !== undefined && String(x).trim() !== '').map((x) => String(x).trim()).join('-');
  const seq = String(skuSeq);
  const spu = rec.spu ? String(rec.spu) : '';
  let sku = '';
  if (mode === 'option-num') {
    sku = [opt, seq].filter(Boolean).join('-');
  } else if (mode === 'spu-num') {
    sku = [spu, seq].filter(Boolean).join('-');
  } else if (mode === 'custom') {
    sku = String(template || '{SPU}-{option}-{NUM}')
      .replace(/\{SPU\}/g, spu)
      .replace(/\{option\}/g, opt)
      .replace(/\{NUM\}/g, seq)
      .replace(/-{2,}/g, '-').replace(/^-|-$/g, '');
  } else {
    sku = [spu, opt, seq].filter(Boolean).join('-');
  }
  if (!sku) sku = seq;
  if (sku.length > 90) sku = [spu, seq].filter(Boolean).join('-');
  if (sku.length > 90) sku = 'sku-' + seq;
  return sku;
}

function normalizeSku(cfg) {
  let c = cfg;
  if (c === true) c = { enabled: true, mode: 'none' }; // 旧布尔 true 不再触发生成（auto 模式已移除）
  if (c === false || c === undefined || c === null) c = { enabled: false, mode: 'none' };
  if (typeof c !== 'object') c = { enabled: true, mode: 'none' };
  if (!['none', 'spu-option-num', 'option-num', 'spu-num', 'custom'].includes(c.mode)) c.mode = 'none';
  if (c.enabled === undefined) c.enabled = true;
  return { enabled: c.enabled !== false, mode: c.mode, template: c.template };
}

// 88.txt：描述缺失时基于真实数据生成，禁止虚构参数/材质/尺寸/认证等
function buildBodyHtml(rec) {
  const lines = [];
  if (rec.title) lines.push('<p>' + escHtml(rec.title) + '</p>');
  if (rec.vendor) lines.push('<p>Brand: ' + escHtml(rec.vendor) + '</p>');
  const opts = (rec.options || []).map((o) => escHtml(String(o.name || '')) + ': ' + (o.items || []).map((x) => escHtml(x)).join(', ')).filter(Boolean);
  if (opts.length) lines.push('<p>' + opts.join('; ') + '</p>');
  if (rec.tags && rec.tags.length) lines.push('<p>Tags: ' + rec.tags.map((x) => escHtml(x)).join(', ') + '</p>');
  return lines.join('\n') || '<p></p>';
}

function buildMetaTitle(rec) {
  const parts = [String(rec.title || '').trim()];
  const opts = (rec.options || []).map((o) => String(o.name || '').trim()).filter(Boolean);
  if (opts.length) parts.push(opts.join(' / '));
  if (rec.vendor) parts.push(String(rec.vendor).trim());
  return parts.filter(Boolean).join(' - ').slice(0, 200);
}

function buildMetaDescription(rec) {
  const parts = [String(rec.title || '').trim()];
  const opts = (rec.options || []).map((o) => (o.items || []).slice(0, 4).join(', ')).filter(Boolean);
  if (opts.length) parts.push('Available: ' + opts.join('; '));
  if (rec.vendor) parts.push('Brand: ' + String(rec.vendor).trim());
  return parts.filter(Boolean).join('. ').slice(0, 300);
}

function buildMetaKeywords(rec) {
  const words = [];
  const seen = new Set();
  const push = (s) => {
    for (const w of String(s || '').split(/[\s,，、;；]+/)) {
      const t = w.trim();
      const tl = t.toLowerCase();
      if (t && t.length > 1 && !seen.has(tl)) { seen.add(tl); words.push(t); }
    }
  };
  push(rec.title);
  for (const tg of (rec.tags || [])) push(tg);
  for (const o of (rec.options || [])) { push(o.name); for (const it of (o.items || []).slice(0, 8)) push(it); }
  return words.slice(0, 10).join(', ');
}

// ═══════════════════════════════════════════════════════
// 6. 主流程
// ═══════════════════════════════════════════════════════

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.mapped || !args.rules) {
    console.error('用法: node scripts/product-file-import/apply-rules.js temp/_mapped.ndjson temp/_rules.json [--config=temp/_shop.json] [--out=temp/_enriched.ndjson] [--products=temp/_products.ndjson]');
    process.exit(1);
  }
  const rules = loadJSON(args.rules, { defaults: {}, rules: [] });
  const config = args.config ? loadJSON(args.config, {}) : {};
  const defaults = rules.defaults || {};
  const skuCfg = normalizeSku(defaults.sku);
  const outPath = args.out ? path.resolve(args.out) : require('../base/runtime-context').tempPath('_enriched.ndjson');
  const productsPath = args.products ? path.resolve(args.products) : require('../base/runtime-context').tempPath('_products.ndjson');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.mkdirSync(path.dirname(productsPath), { recursive: true });

  const out = fs.createWriteStream(outPath, { encoding: 'utf8' });
  const pout = fs.createWriteStream(productsPath, { encoding: 'utf8' });
  let count = 0;
  let sourceStats = {};

  const applyRule = (rec, rule) => {
    const f = rule.field;
    const t = rule.type;
    const src = 'rule:' + t;
    const ctx = {};
    for (const k of Object.keys(rec)) {
      if (typeof rec[k] === 'number') ctx[k] = rec[k];
      else {
        const n = parseNumber(rec[k]);
        if (n.value !== null) ctx[k] = n.value;
      }
    }
    switch (t) {
      case 'fixed':
        rec[f] = rule.value;
        break;
      case 'random': {
        const seed = hashNum(String(rec._id || count) + ':' + f);
        rec[f] = randomValue(seed, rule.min, rule.max, rule.precision === undefined ? defaults.randomPrecision : rule.precision);
        break;
      }
      case 'formula':
        rec[f] = Math.round(evalFormula(rule.expr, ctx) * 100) / 100;
        break;
      case 'template':
        rec[f] = rule.template.replace(/\{([A-Za-z_$][\w$]*)\}/g, (m, k) => String(rec[k] === undefined || rec[k] === null ? '' : rec[k]));
        break;
      case 'condition': {
        const missing = rec[f] === undefined || rec[f] === '' || rec[f] === null;
        if ((rule.when === 'missing' || rule.when === 'empty') && missing) rec[f] = rule.value;
        else if (rule.when === 'always') rec[f] = rule.value;
        break;
      }
      case 'imageTemplate': {
        const fill = (tpl) => tpl.replace(/\{([A-Za-z_$][\w$]*)\}/g, (m, k) => String(rec[k] === undefined || rec[k] === null ? '' : rec[k]));
        const imgs = [];
        const n = rule.count || 1;
        for (let i = 0; i < n; i++) {
          const src = fill(rule.template);
          if (src) imgs.push({ src, position: i + 1 });
        }
        rec.images = imgs;
        break;
      }
      default:
        throw new Error('未知指令类型: ' + t);
    }
    rec._sources[f] = src;
  };

  const rl = readline.createInterface({ input: fs.createReadStream(args.mapped, { encoding: 'utf8' }), crlfDelay: Infinity });
  await new Promise((res, rej) => {
    rl.on('line', async (l) => {
      if (!l.trim()) return;
      let rec;
      try { rec = JSON.parse(l); } catch (_) { return; }
      if (rec.type && rec.type !== 'product') return;
      count++;
      rec = Object.assign({}, rec);
      rec._sources = rec._sources || {};
      rec._pendingIssues = rec._pendingIssues || [];

      // 用户指令（优先级高于表格值）
      for (const rule of (rules.rules || [])) {
        applyRule(rec, rule);
        sourceStats[rec._sources[rule.field]] = (sourceStats[rec._sources[rule.field]] || 0) + 1;
      }

      // 数值规范化
      for (const f of ['price', 'compare_at_price', 'cost_price', 'qty', 'weight']) {
        normalizeNumericField(rec, f, rec._sources, rec._pendingIssues);
      }
      // 枚举规范化
      if (rec.weight_unit && WEIGHT_UNIT_MAP[String(rec.weight_unit).trim().toLowerCase()]) {
        rec.weight_unit = WEIGHT_UNIT_MAP[String(rec.weight_unit).trim().toLowerCase()];
      } else if (rec.weight_unit && WEIGHT_UNIT_MAP[String(rec.weight_unit).trim()]) {
        rec.weight_unit = WEIGHT_UNIT_MAP[String(rec.weight_unit).trim()];
      }
      if (rec.status !== undefined && rec.status !== '') {
        const s = STATUS_MAP[String(rec.status).trim().toLowerCase()];
        if (s !== undefined) rec.status = s;
        else rec._pendingIssues.push({ field: 'status', severity: 'needConfirm', message: '状态值无法识别: ' + rec.status + '（默认按上架 1 处理）', value: rec.status });
      }

      // 图片字段规范化
      if (rec.images && !Array.isArray(rec.images)) {
        rec.images = typeof rec.images === 'string' && rec.images.trim() ? [{ src: rec.images.trim(), position: 1 }] : [];
      }
      rec.images = (rec.images || []).map((im, i) => {
        if (typeof im === 'string') return { src: im, position: i + 1 };
        return Object.assign({}, im, { position: im.position || i + 1 });
      });

      // 变体继承：顶层值 → 每个 variant（WaiMaoYa 价格/库存等在 variants 子项）
      const VAR_FIELDS = ['price', 'compare_at_price', 'cost_price', 'qty', 'weight', 'weight_unit'];
      if (Array.isArray(rec.variants)) {
        for (const v of rec.variants) {
          for (const f of VAR_FIELDS) {
            if ((v[f] === undefined || v[f] === '' || v[f] === null) && rec[f] !== undefined && rec[f] !== '' && rec[f] !== null) v[f] = rec[f];
          }
          for (const f of ['price', 'compare_at_price', 'cost_price', 'qty', 'weight']) {
            if (v[f] !== undefined && v[f] !== '' && v[f] !== null) {
              const r = parseNumber(v[f]);
              if (r.value === null) rec._pendingIssues.push({ field: 'variants.' + f, severity: 'needConfirm', message: '无法解析为数字: ' + v[f], value: v[f] });
              else v[f] = r.value;
            }
          }
        }
      }

      // SKU 自动生成（确认点：默认不生成、留空；可选：生成（SPU-规格-序号）/（规格-序号）/（SPU-序号）/自定义模板）
      const skuMode = skuCfg.mode;
      if (skuCfg.enabled && skuMode !== 'none') {
        let generatedSku = false;
        for (const v of rec.variants || []) {
          if (!v.sku || v.sku === '') {
            v.sku = genSku(rec, v, skuMode, skuCfg.template);
            generatedSku = true;
          }
        }
        if (rec.sku === undefined || rec.sku === '' || rec.sku === null) {
          rec.sku = (rec.variants && rec.variants[0] && rec.variants[0].sku) || '';
          if (generatedSku) rec._sources.sku = 'ai:autoSku';
        }
      }

      // Meta / 描述自动生成（确认点默认开启；88.txt 数据补全：缺失才生成、禁止虚构、标注 ai_generated）
      if (defaults.bodyHtml !== 'none' && defaults.autoBodyHtml !== false && (rec.body_html === undefined || rec.body_html === '' || rec.body_html === null)) {
        rec.body_html = buildBodyHtml(rec);
        rec._sources.body_html = 'ai_generated';
      }
      if (defaults.autoMeta !== false) {
        if (!rec.meta_title) { rec.meta_title = buildMetaTitle(rec); rec._sources.meta_title = 'ai_generated'; }
        if (!rec.meta_description) { rec.meta_description = buildMetaDescription(rec); rec._sources.meta_description = 'ai_generated'; }
        if (!rec.meta_keywords) { rec.meta_keywords = buildMetaKeywords(rec); rec._sources.meta_keywords = 'ai_generated'; }
      }

      // 字段长度上限（按创建 API 文档；title 实测店铺截断于 190，文档标 ≤200，保守取 190）
      const TEXT_CAPS = { spu: 60, title: 190, sub_title: 200, handle: 160, vendor: 100, meta_title: 250, meta_keywords: 200 };
      for (const f of Object.keys(TEXT_CAPS)) {
        if (rec[f] !== undefined && rec[f] !== null && String(rec[f]).length > TEXT_CAPS[f]) {
          rec._pendingIssues.push({ field: f, severity: 'suggest', message: '字段超过长度上限 ' + TEXT_CAPS[f] + ' 字符，已截断', value: rec[f] });
          rec[f] = String(rec[f]).slice(0, TEXT_CAPS[f]);
        }
      }
      for (const o of (rec.options || [])) {
        if (o.name && String(o.name).length > 100) o.name = String(o.name).slice(0, 100);
        o.items = (o.items || []).map((it) => (String(it).length > 100 ? String(it).slice(0, 100) : it));
      }
      for (const v of (rec.variants || [])) {
        if (v.barcode && String(v.barcode).length > 100) v.barcode = String(v.barcode).slice(0, 100);
        if (v.note && String(v.note).length > 255) v.note = String(v.note).slice(0, 255);
      }
      for (const im of (rec.images || [])) {
        if (im.alt && String(im.alt).length > 150) im.alt = String(im.alt).slice(0, 150);
        if (im.src && String(im.src).length > 255) rec._pendingIssues.push({ field: 'images.src', severity: 'needConfirm', message: '图片路径超过 255 字符', value: im.src });
      }

      const line = JSON.stringify(rec);
      out.write(line + '\n');
      pout.write(line + '\n');
    });
    rl.on('close', res);
    rl.on('error', rej);
  });

  await new Promise((res) => out.end(res));
  await new Promise((res) => pout.end(res));
  console.log(JSON.stringify({
    ok: true, out: outPath, products: productsPath,
    count, ruleTypes: Object.keys(sourceStats).length,
    appliedRules: sourceStats,
  }, null, 2));
}

main().catch((e) => { console.error('规则应用失败: ' + e.message); process.exit(1); });
