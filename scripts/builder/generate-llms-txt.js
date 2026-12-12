/* eslint-disable */
/**
 * 全工作流 GEO llms.txt 生成器（规范见 docs/llms.md）
 * 目标：面向 AI 阅读的结构化知识入口，帮助 AI 理解网站身份/品牌/行业/产品/分类/用户/可信度/知识中心。
 * 数据来源：最终站内数据（site-data.json + blog.json + faq.json + plan.md + profile.json + keywords.json）——不虚构。
 * 现有 llms.txt 优先：默认保留用户内容，合并统一托管的 10 组 GEO 记录；
 * 后续语义删改必须经过宿主 AI 宽松核验与删除证据硬门禁。
 * 用法：node scripts/builder/generate-llms-txt.js [--base-url=] [--data=] [--existing=] [--out=] [--blog=] [--faq=]
 * v6.89：新增 GEO Data 段（public_url + /capi/geo/* 公开端点）；--base-url 缺省时自动调 get-site-base-url 获取 public_url
 * v6.91（已撤销）：误删 Important URLs 段
 * v6.92（已撤销）：恢复 Important URLs 段
 * v6.94：域名铁律——站点域名一律来自 get-site-base-url 返回的 data.public_url，禁止把示例域名（your-domain.com）写死进脚本或 llms.txt
 * v6.95：智能建站、单独 GEO、full/incremental/repair 共用统一增量协议；固定记录以 identifier/GEO/path 三行输出。
 * 产出草稿后由 Agent 按规范做专业表述审核完善再提交（AI 决策、脚本执行）。
 */
const path = require('path');
const fs = require('fs');
const api = require('../base/api-client');
const runtime = require('../base/runtime-context');
const {
  REQUIRED_GEO_RECORDS,
  mergeRequiredGeoRecords,
  assertRequiredGeoRecords,
  createReviewTask,
} = require('./llms-content-policy');

// v6.89：--base-url 缺省时自动从 get-site-base-url 获取 public_url（= 前台首页）
async function getPublicUrl() {
  try {
    const r = await api.request('GET', '/api/skill/base/get-site-base-url');
    if (r && r.code === 200 && r.data && r.data.public_url) return String(r.data.public_url).replace(/\/+$/, '');
  } catch (_) {}
  return '';
}

function getArg(args, name, def) { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
function readJson(p) { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return null; } }
function readText(p) { try { return fs.readFileSync(p, 'utf8'); } catch (_) { return ''; } }
function clean(s) { return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&[a-zA-Z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim(); }
function tokens(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(/\s+/).filter(Boolean); }

function pickSummary(planText, profile, keywords) {
  const line = (planText || '').split(/\r?\n/).map((l) => l.trim()).find((l) => l && !l.startsWith('#') && !l.startsWith('>'));
  if (line && line.length > 4) return line;
  if (profile && (profile.positioning || profile.industry)) return (profile.industry || '') + ' — ' + (profile.positioning || '');
  const industry = (keywords && keywords.industry) ? String(keywords.industry) : '';
  return industry ? (industry + ' online store.') : 'Online store.';
}

function flatMenu(items, out) { for (const it of items || []) { out.push(it); if (it.child && it.child.length) flatMenu(it.child, out); } return out; }

async function main() {
  const args = process.argv.slice(2);
  let baseUrl = getArg(args, 'base-url', '');
  if (!baseUrl) { baseUrl = await getPublicUrl(); if (baseUrl) console.log('base-url 缺省，自动获取 public_url: ' + baseUrl); else console.warn('⚠️ 未提供 --base-url 且无法获取 public_url，GEO Data 将以相对路径输出'); }
  // v6.94：域名唯一来源为 get-site-base-url 的 data.public_url；禁止写死示例域名（your-domain.com）
  
  const outArg = getArg(args, 'out', '');
  const dataArg = getArg(args, 'data', '');
  const existingArg = getArg(args, 'existing', '');
  const baselineArg = getArg(args, 'baseline', '');
  const reviewTaskArg = getArg(args, 'review-task', '');
  const blogArg = getArg(args, 'blog', '');
  const faqArg = getArg(args, 'faq', '');
  const defaultWorkspace = runtime.tempPath('site-builder');
  const dataFile = dataArg ? runtime.resolveRuntimePath(dataArg) : path.join(defaultWorkspace, 'site-data.json');
  const T = path.dirname(dataFile);
  if (!fs.existsSync(dataFile)) { console.error('缺少 site-data.json；请先完成对应工作流的数据准备，或用 --data=temp/<workflow>/site-data.json 指定'); process.exit(1); }
  const siteData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const seoPlan = readJson(path.join(T, 'seo-plan.json'));
  const keywords = readJson(path.join(T, 'keywords.json'));
  const profile = readJson(path.join(T, 'profile.json'));
  const planText = readText(path.join(T, 'plan.md'));
  const blogData = blogArg ? readJson(blogArg) : readJson(path.join(T, 'blog.json'));
  const faqData = faqArg ? readJson(faqArg) : readJson(path.join(T, 'faq.json'));

  const shop = siteData.shop || {};
  const brand = (profile && profile.brand) || (seoPlan && seoPlan.siteName) || shop.shopName || 'My Store';
  const siteName = brand;
  const summary = pickSummary(planText, profile, keywords);
  const shopType = shop.shopType === 20 ? 'B2B' : shop.shopType === 10 ? 'B2C' : '';
  const industry = (keywords && keywords.industry) || (profile && profile.industry) || '';
  const market = (profile && profile.market) || '';
  const audience = (profile && profile.audience) || '';
  const features = (profile && Array.isArray(profile.features) ? profile.features : []).map(clean).filter(Boolean);
  const scenes = (profile && profile.scenes) ? String(profile.scenes).split(',').map((x) => x.trim()).filter(Boolean) : [];
  const positioning = (profile && profile.positioning) ? clean(profile.positioning) : '';
  const products = (siteData.products || []).filter((p) => p.handle && String(p.status) === '1');
  const collections = (siteData.collections || []).filter((c) => c.handle && String(c.relevance || 'relevant') !== 'ignored');
  const pages = (siteData.pages || []).filter((p) => p.handle);
  const blogColls = (siteData.blog_collections || []).filter((c) => c.handle && String(c.relevance || 'relevant') !== 'ignored');
  const blogArticles = Array.isArray(blogData) ? blogData : ((blogData && blogData.articles) || []);
  const pageBy = new Map(pages.map((p) => [String(p.id), p]));
  const findPage = (re) => pages.find((p) => re.test(String(p.title + ' ' + (p.handle || ''))));

  // 行业/属性词（真实来源：profile.attributes + 商品标题词频）
  const attrWords = [];
  if (profile && profile.attributes) for (const arr of Object.values(profile.attributes)) for (const w of arr) if (w) attrWords.push(String(w));
  const titleFreq = {};
  for (const p of products) for (const w of tokens(p.title)) { if (w.length >= 4) titleFreq[w] = (titleFreq[w] || 0) + 1; }
  const topTokens = Object.entries(titleFreq).sort((a, b) => b[1] - a[1]).slice(0, 30).map((x) => x[0]);

  const out = [];
  out.push('# ' + String(siteName).trim());
  out.push('');
  out.push('> ' + summary);
  out.push('');

  // 1. Website Identity
  out.push('## Website Identity');
  out.push('Website: ' + (baseUrl || 'https://<public-url>/'));
  if (shopType) out.push('Business Type: ' + shopType);
  if (industry) out.push('Industry: ' + industry);
  if (market) out.push('Market: ' + market);
  if (shop.language) out.push('Language: ' + shop.language);
  if (shop.currency) out.push('Currency: ' + shop.currency);
  out.push('Primary Focus: ' + (positioning || (industry || '') + ' products and services.'));
  out.push('');

  // 2. Brand Overview
  out.push('## Brand Overview');
  out.push('Brand: ' + String(siteName).trim());
  out.push('Description: ' + (positioning || summary));
  const specLine = (profile && profile.products) ? clean(profile.products) : (collections.map((c) => c.title).slice(0, 6).join(', '));
  out.push('The brand specializes in: ' + specLine + '.');
  if (features.length) out.push('Core Expertise: ' + features.join(', ') + '.');
  if (audience) out.push('Target Customers: ' + audience + '.');
  out.push('');

  // 3. Industry Expertise
  out.push('## Industry Expertise');
  out.push('The website specializes in: ' + (industry || 'its category') + '.');
  out.push('Expertise Areas:');
  for (const f of features.slice(0, 10)) out.push('- ' + f);
  for (const t of topTokens.slice(0, 8)) if (!out.includes('- ' + t)) out.push('- ' + t);
  out.push('Professional Knowledge:');
  for (const w of attrWords.slice(0, 12)) if (!out.includes('- ' + w)) out.push('- ' + w);
  out.push('');

  // 4. GEO Data 由统一策略模块追加。若站点已有 llms.txt，默认保留原内容，
  // 仅替换 WaiMaoYa 托管的 GEO 端点块；语义删除必须另经宿主 AI 核验门禁。
  const generated = out.join('\n') + '\n';
  const existingFile = existingArg ? runtime.resolveRuntimePath(existingArg) : path.join(T, 'llms-existing.txt');
  const existing = fs.existsSync(existingFile) ? fs.readFileSync(existingFile, 'utf8') : '';
  const content = mergeRequiredGeoRecords(existing, generated, baseUrl);
  assertRequiredGeoRecords(content);
  const outFile = outArg ? runtime.resolveRuntimePath(outArg) : path.join(T, 'llms.txt');
  const baselineFile = baselineArg ? runtime.resolveRuntimePath(baselineArg) : path.join(T, 'llms-baseline.txt');
  const reviewTaskFile = reviewTaskArg ? runtime.resolveRuntimePath(reviewTaskArg) : path.join(T, 'llms-review-task.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, content, 'utf8');
  fs.mkdirSync(path.dirname(baselineFile), { recursive: true });
  fs.writeFileSync(baselineFile, content, 'utf8');
  runtime.atomicWriteJson(reviewTaskFile, createReviewTask(content, {
    dataFile,
    existingFile: fs.existsSync(existingFile) ? existingFile : null,
    candidateFile: outFile,
    requiredGeoRecords: REQUIRED_GEO_RECORDS,
  }));
  console.log(JSON.stringify({
    siteName: String(siteName).trim(), lines: out.length,
    sections: ['Website Identity','Brand Overview','Industry Expertise','GEO Data'],
    collections: collections.length, products: products.length, featured: Math.min(15, products.length),
    basedOnExisting: !!existing.trim(), requiredGeoRecords: REQUIRED_GEO_RECORDS.length,
    outFile, baselineFile, reviewTaskFile,
  }, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
