'use strict';
// Prepare a language-bound AI drafting task, never synthesize English/factory claims.
const fs = require('fs');
const runtime = require('../base/runtime-context');
const { normalizeLanguage } = require('./delivery-policy');
function prepareSeoPlan(data, keywords) {
  const language = data.shop?.language;
  if (!String(language || '').trim()) throw Error('Verified shop default language required; no fallback');
  if (keywords.language && normalizeLanguage(keywords.language) !== normalizeLanguage(language)) throw Error('Keyword language differs from shop default');
  const pages = [{ type: 'home', id: null, title: '', source: data.seo || {} }];
  for (const [list, type] of [[data.collections,'collection'],[data.pages,'page']]) {
    for (const p of list || []) pages.push({ type, id: p.id, title: p.title || '', source: {
      meta_title: p.meta_title || '', meta_description: p.meta_description || '', meta_keywords: p.meta_keywords || ''
    } });
  }
  return {
    version: 2, status: 'requires_host_ai_draft', language, generatedAt: new Date().toISOString(),
    sourceKeywords: keywords.keywords || [], pages, homeSeo: null,
    required_engine: 'host_ai_model',
    instructions: 'Read actual product/business facts. Draft differentiated meta and relevant long-tail intents in the shop default language. Do not infer manufacturer, cheap, top rated, delivery dates or company identity. Preserve valid existing wording. Missing business information is omitted, not fabricated; continue drafting from verified catalog facts. Homepage uses siteseo flat seo_title/seo_description/seo_keywords. Save reviewed final payload separately; this preparation file is not publishable.'
  };
}
function main() {
  const args = process.argv.slice(2), arg = (name, fallback) => args.find(x => x.startsWith('--'+name+'='))?.slice(name.length+3) || fallback;
  if (args.includes('--help') || args.includes('--dry-run')) { console.log('seo-plan.js prepares an AI task only; no shop writes or English templates.'); return; }
  const data = JSON.parse(fs.readFileSync(arg('data', runtime.tempPath('site-builder','site-data.json')), 'utf8'));
  const kw = JSON.parse(fs.readFileSync(arg('keywords', runtime.tempPath('site-builder','keywords.json')), 'utf8'));
  const out = prepareSeoPlan(data, kw), outFile = runtime.tempPath('site-builder','seo-plan.json');
  runtime.atomicWriteJson(outFile, out);
  console.log(JSON.stringify({ status: out.status, language: out.language, pages: out.pages.length, outFile }));
}
module.exports = { prepareSeoPlan };
if (require.main === module) { try { main(); } catch(e) { console.error(e.message); process.exitCode=2; } }
