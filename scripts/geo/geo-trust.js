#!/usr/bin/env node
/**
 * GEO 工作流 - Trust Layer（让 AI 信任网站数据）
 * --collect  只读核对站点内可验证信任信号 → temp/geo-workflow/trust-data.json
 * --score    读取 GEO 任务 + trust-data → temp/geo-workflow/trust-report.json（trust_score + 覆盖矩阵）
 * 铁律：信任信号仅来自站点内可验证来源；评论/徽章/认证/成立年份/外部平台缺失一律标 absent，绝不编造。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require(path.join(__dirname, '..', '..', 'scripts', 'base', 'api-client'));

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');
const TRUST_FILE = path.join(TEMP, 'trust-data.json');
const SITE_FILE = path.join(TEMP, 'site-data.json');
const BODIES_FILE = path.join(TEMP, 'entity-bodies.json');
const TASKS_FILE = path.join(TEMP, 'geo-tasks.json');
const ENTITY_FILE = path.join(TEMP, 'entity-geo-tasks.json');
const REPORT_FILE = path.join(TEMP, 'trust-report.json');

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

function stripHtml(h) { return String(h || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim(); }
function excerpt(text, re, max) { const m = (text || '').match(re); if (!m) return ''; const i = Math.max(0, (text || '').indexOf(m[0])); return (text || '').slice(i, i + (max || 140)); }
function sig(dimension, signal, value, source, sourceExcerpt, keywords, confidence, verifiable) {
  return { dimension, signal, value, source, source_excerpt: sourceExcerpt, keywords: keywords || [], confidence: confidence || 0.9, verifiable: verifiable !== false };
}

async function collect() {
  const site = fs.existsSync(SITE_FILE) ? JSON.parse(fs.readFileSync(SITE_FILE, 'utf8')) : null;
  const bodies = fs.existsSync(BODIES_FILE) ? JSON.parse(fs.readFileSync(BODIES_FILE, 'utf8')) : { pages: {}, articles: {}, collections: {}, blogCollections: {} };
  const pageText = {};
  for (const [id, b] of Object.entries(bodies.pages || {})) pageText[id] = stripHtml(b.body_html);

  let basic = null, goseo = null, reviews = null, badges = null;
  try { const r = await api.request('GET', '/api/skill/system-setting/basic-get'); if (r.code === 200) basic = r.data; } catch (_) {}
  try { const r = await api.request('GET', '/api/skill/addons-goseo/get'); if (r.code === 200) goseo = r.data; } catch (_) {}
  try { const r = await api.request('GET', '/api/skill/product-review/get-product-review-list?page=1&pageSize=100'); if (r.code === 200) reviews = r.data; } catch (_) {}
  try { const r = await api.request('GET', '/api/skill/addons-securepay/trust-badge-list?page=1&pageSize=100'); if (r.code === 200) badges = r.data; } catch (_) {}

  let author = null;
  if (site && site.blogArticles && site.blogArticles.length) {
    const names = [];
    for (const a of site.blogArticles) {
      try { const r = await api.request('POST', '/api/skill/blog-article/info?id=' + a.id); if (r.code === 200 && r.data && r.data.author) names.push(r.data.author); } catch (_) {}
    }
    author = names.filter(Boolean).length ? [...new Set(names)].join('; ') : null;
  }

  // v7.13：品牌/页面信号改为通用——品牌名取自店铺配置；公司类信号按页面标题匹配通用正则，禁止硬编码旧店品牌/页面 ID（防跨店污染，rules R13）
  const dims = {};
  const brandSignals = [];
  const brandName = (basic && basic.site_name && String(basic.site_name).trim()) || 'store';
  brandSignals.push(sig('brand_entity', 'brand_name', brandName, 'system-setting/basic-get', brandName, [brandName], 1, true));
  const pageTextBy = re => {
    const p = (site && Array.isArray(site.pages) ? site.pages : []).find(x => re.test(String(x.title || '')));
    return p ? pageText[String(p.id)] : '';
  };
  const about = pageTextBy(/about|our story|heritage/i);
  if (about) {
    // v7.20：行业信号改为通用——从 About 页取首段描述文本作为行业说明（可溯源），禁止内置任何行业/品类关键词（适配任意品类店铺）
    brandSignals.push(sig('brand_entity', 'industry', 'Industry as stated in About page', 'page/about', about.slice(0, 140), [], 0.8, true));
    if (/own factory|factory-direct|manufactured in our own facility/i.test(about)) brandSignals.push(sig('brand_entity', 'factory_location', 'Own facility (as stated in About page)', 'page/about', excerpt(about, /manufactured in our own facility|own factory/i), ['own facility', 'factory-direct'], 0.95, true));
    if (/overseas warehouses?/i.test(about)) brandSignals.push(sig('brand_entity', 'warehouse_regions', 'Overseas warehouses (as stated in About page)', 'page/about', excerpt(about, /overseas warehouses?/i), ['overseas warehouses'], 0.9, true));
  }
  dims.brand_entity = { status: brandSignals.length ? 'present' : 'absent', reason: '', signals: brandSignals };

  const companySignals = [];
  if (about) {
    if (/own factory|factory-direct|manufactured in our own facility/i.test(about)) companySignals.push(sig('company_authority', 'factory', 'Factory-direct: products manufactured in own facility', 'page/about', excerpt(about, /factory-direct|own factory/i), ['factory-direct', 'own factory', 'manufacturer'], 0.95, true));
    if (/design, engineer and test|design and production engineers/i.test(about)) companySignals.push(sig('company_authority', 'manufacturing_scope', 'In-house design, engineering and testing', 'page/about', excerpt(about, /design, engineer and test/i), ['design', 'engineer', 'testing'], 0.85, true));
    if (/multi-point inspection/i.test(about)) companySignals.push(sig('company_authority', 'quality_control', 'Multi-point inspection (as stated in About page)', 'page/about', excerpt(about, /multi-point inspection/i), ['multi-point inspection', 'inspection'], 0.95, true));
  }
  const warrantyText = pageTextBy(/warrant|guarantee/i);
  if (warrantyText && /one-year warranty|\d+[- ]?year warranty/i.test(warrantyText)) companySignals.push(sig('company_authority', 'warranty', 'Warranty against defects in materials and workmanship (as stated in policy)', 'page/warranty', excerpt(warrantyText, /one-year warranty|\d+[- ]?year warranty/i), ['warranty', 'defects', 'materials and workmanship'], 0.95, true));
  const shippingText = pageTextBy(/shipping/i);
  if (shippingText && /overseas warehouses|arrive within/i.test(shippingText)) companySignals.push(sig('company_authority', 'shipping', 'Shipping policy with overseas warehouses / delivery window (as stated)', 'page/shipping', excerpt(shippingText, /overseas warehouses|arrive within/i), ['shipping', 'overseas warehouses', 'delivery'], 0.95, true));
  const returnsText = pageTextBy(/return|refund/i);
  if (returnsText && /\d+ days|return|refund/i.test(returnsText)) companySignals.push(sig('company_authority', 'returns', 'Return / refund window (as stated in policy)', 'page/returns', excerpt(returnsText, /\d+ days|return|refund/i), ['return', 'refund'], 0.95, true));
  const contactText = pageTextBy(/contact/i);
  if (contactText && /contact form|business hours|support/i.test(contactText)) companySignals.push(sig('company_authority', 'contact', 'Customer service contact channel (as stated)', 'page/contact', excerpt(contactText, /contact form|business hours|support/i), ['contact form', 'business hours', 'support'], 0.9, true));
  dims.company_authority = { status: companySignals.length ? 'present' : 'absent', reason: '', signals: companySignals };

  const contentSignals = [];
  if (author) contentSignals.push(sig('content_quality', 'blog_author', author, 'blog-article/info.author', author, [author], 0.95, true));
  if (site && site.pages && site.pages.length) contentSignals.push(sig('content_quality', 'policy_pages', 'Shipping / Return / Warranty / Contact / FAQ pages present', 'site-data pages', site.pages.map(p => p.title).join(', '), ['shipping policy', 'return', 'warranty', 'contact', 'FAQ'], 0.9, true));
  if (site && site.blogArticles && site.blogArticles.length) contentSignals.push(sig('content_quality', 'blog_articles', site.blogArticles.length + ' blog articles', 'site-data blogArticles', site.blogArticles.map(a => a.title).join('; '), ['guide', 'how to', 'checklist'], 0.85, true));
  dims.content_quality = { status: contentSignals.length ? 'present' : 'absent', reason: '', signals: contentSignals };

  const reviewTotal = (reviews && reviews.data && reviews.data.reviews && reviews.data.reviews.total) || 0;
  dims.user_feedback = { status: reviewTotal > 0 ? 'present' : 'absent', reason: reviewTotal > 0 ? (reviewTotal + ' reviews') : '0 reviews in store (no review data to cite)', signals: reviewTotal > 0 ? [sig('user_feedback', 'reviews', reviewTotal + ' product reviews', 'product-review/get-product-review-list', 'review list', ['review'], 0.9, true)] : [] };

  const badgeTotal = (badges && badges.data && badges.data.list) ? badges.data.list.length : 0;
  dims.external_validation = { status: badgeTotal > 0 ? 'present' : 'absent', reason: badgeTotal > 0 ? (badgeTotal + ' trust badges') : 'no trust badges / no third-party profiles', signals: badgeTotal > 0 ? [sig('external_validation', 'trust_badges', badgeTotal + ' trust badges', 'addons-securepay/trust-badge-list', 'trust badge list', ['secure payment', 'trust badge'], 0.9, true)] : [] };

  const techSignals = [];
  if (goseo) {
    const on = ['logo_status', 'sitelinks_search_box', 'product_review'].filter(k => goseo[k] === 1);
    if (on.length) techSignals.push(sig('technical_trust', 'goseo_schema', 'GEO/SEO schema enabled: ' + on.join(', '), 'addons-goseo/get', 'goseo settings', ['schema', 'logo'], 0.9, true));
  }
  if (site && site.shop && site.shop.url) techSignals.push(sig('technical_trust', 'site_protocol', 'Admin base URL protocol: ' + (site.shop.url.indexOf('https') === 0 ? 'https' : 'http (HTTPS not verified)'), 'site-data shop.url', site.shop.url, ['https'], 0.8, true));
  dims.technical_trust = { status: techSignals.length ? 'present' : 'absent', reason: '', signals: techSignals };

  const present = Object.values(dims).filter(d => d.status === 'present').length;
  const out = {
    at: new Date().toISOString(),
    store: (site && site.shop && site.shop.url) || '',
    store_name: brandName,
    author: author,
    dimensions: dims,
    coverage_ratio: +(present / Object.keys(dims).length).toFixed(3),
    notes: ['Trust signals only from verifiable in-store sources; absent dimensions are not fabricated.', 'Certifications, founded year, legal entity name, third-party platforms, customer cases: not found -> absent.']
  };
  fs.mkdirSync(TEMP, { recursive: true });
  fs.writeFileSync(TRUST_FILE, JSON.stringify(out, null, 2), 'utf8');
  console.log('trust-data.json: dimensions=' + Object.keys(dims).length + ' present=' + present + '/' + Object.keys(dims).length);
  console.log('覆盖矩阵: ' + Object.entries(dims).map(([k, v]) => k + '=' + v.status).join(' '));
}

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

function dimStatus(trust, signal) {
  if (!trust || !trust.dimensions) return null;
  for (const d of Object.values(trust.dimensions)) {
    if (d.signals && d.signals.some(s => s.signal === signal)) return d.status;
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

function score() {
  const trust = JSON.parse(fs.readFileSync(TRUST_FILE, 'utf8'));
  const taskFiles = [TASKS_FILE, ENTITY_FILE].filter(f => fs.existsSync(f));
  const items = [];
  for (const f of taskFiles) items.push(...JSON.parse(fs.readFileSync(f, 'utf8')));
  const dims = trust.dimensions || {};
  const presentDims = Object.values(dims).filter(d => d.status === 'present').length;
  const coverage = presentDims / Math.max(1, Object.keys(dims).length);
  const coverageMatrix = {};
  for (const [k, d] of Object.entries(dims)) {
    coverageMatrix[k] = { status: d.status, reason: d.reason || '', signals: (d.signals || []).map(s => s.signal) };
  }
  const entities = items.map(item => {
    const id = item.product_id || item.collection_id || item.page_id || item.article_id || item.id;
    const text = trustText(item);
    let matched = 0, absentClaims = 0;
    const claims = [];
    for (const p of TRUST_PATTERNS) {
      if (p.re.test(text)) {
        const st = dimStatus(trust, p.signal);
        if (st === 'present') { matched++; claims.push({ signal: p.signal, status: 'matched' }); }
        else { absentClaims++; claims.push({ signal: p.signal, status: 'absent' }); }
      }
    }
    const trace = (matched + absentClaims) ? matched / (matched + absentClaims) : 1;
    return { entity: item.entity, id, claims, matched, absent_claims: absentClaims, trace_ratio: +trace.toFixed(3), trust_score: Math.round(80 * coverage + 20 * trace) };
  });
  const report = {
    at: new Date().toISOString(),
    store: trust.store || '',
    store_name: trust.store_name || '',
    coverage_ratio: +coverage.toFixed(3),
    coverage_matrix: coverageMatrix,
    entity_count: entities.length,
    entities: entities,
    avg_trust_score: +(entities.reduce((a, e) => a + e.trust_score, 0) / Math.max(1, entities.length)).toFixed(1),
    note: 'trust_score = round(80*coverage_ratio + 20*trace_ratio); coverage = 六类信号中有源维度的占比；trace = 实体信任声明中可溯源占比。仅 skill 侧验收产物，不写入 GEO API。'
  };
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2), 'utf8');
  console.log('trust-report.json: entities=' + entities.length + ' coverage=' + report.coverage_ratio + ' avg_trust_score=' + report.avg_trust_score);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--collect')) { await collect(); return; }
  if (args.includes('--score')) { score(); return; }
  console.error('用法: geo-trust.js --collect | --score');
  process.exit(1);
}

main().catch(e => { console.error(e); process.exit(1); });
