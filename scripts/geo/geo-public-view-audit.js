#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const { FIELDS } = require('./geo-knowledge-contract');

const STOP = new Set(['a','an','and','for','from','in','of','on','or','the','to','with','all','new','featured','shop','store','catalog','catalogue','collection','collections','product','products','compare','comparison']);
const INTERNAL_CONFLICT = /\b(?:(?:source|record|entry|entries|field|data|backend|database)\w*\s+(?:differ|differs|conflict|conflicts|contradict|contradicts|disagree|inconsistent)|(?:conflicting|contradictory|inconsistent)\s+(?:data|records?|entries|fields?|sources?))\b/i;
const PUBLIC_FIELDS = FIELDS.filter((x) => !['product_id','language_code','source_content_hash','geo_score'].includes(x));

function getArg(args, name, fallback='') {
  const value = args.find((x) => x.startsWith('--' + name + '='));
  return value ? value.slice(name.length + 3) : fallback;
}
function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]));
  return value;
}
function same(a, b) { return JSON.stringify(stable(a)) === JSON.stringify(stable(b)); }
function nonEmpty(value) {
  if (value == null || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
}
function tokens(value) {
  return new Set(String(value || '').toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length >= 3 && !STOP.has(x)));
}
function intersection(a, b) { return [...a].filter((x) => b.has(x)); }
function classificationCandidate(task, view) {
  const title = String(view?.category?.title || '').trim();
  if (!title) return { status: 'absent', title: '', overlap: [], semantic_terms: [], category_terms: [] };
  const terminal = Array.isArray(task.category_path) && task.category_path.length ? task.category_path[task.category_path.length - 1] : '';
  const semantic = tokens(String(task.product_type || '') + ' ' + String(terminal || ''));
  const category = tokens(title);
  const overlap = intersection(semantic, category);
  return {
    status: overlap.length ? 'lexically_aligned' : 'review_required',
    title,
    terminal_category: terminal,
    product_type: task.product_type || '',
    overlap,
    semantic_terms: [...semantic],
    category_terms: [...category]
  };
}
function managedText(view) {
  return [
    view.summary,
    view.semantic_content,
    ...(Array.isArray(view.key_features) ? view.key_features : []),
    ...(Array.isArray(view.benefits) ? view.benefits : []),
    ...(Array.isArray(view.limitations) ? view.limitations : []),
    ...(Array.isArray(view.faq) ? view.faq.flatMap((x) => [x?.question, x?.answer]) : [])
  ].filter((x) => typeof x === 'string').join(' ');
}
function auditPublicView(task, product, view, reviewEntry) {
  const id = Number(task.product_id);
  const errors = [], warnings = [], info = [];
  const push = (target, code, message, details={}) => target.push({ product_id: id, code, message, ...details });
  if (!view || typeof view !== 'object' || Array.isArray(view)) {
    push(errors, 'invalid_public_response', 'Public product GEO response is not an object.');
    return { product_id: id, errors, warnings, info };
  }
  if (Number(view.id) !== id) push(errors, 'product_identity_mismatch', 'Public response id does not match product_id.', { actual: view.id });
  if (product?.handle && view.handle !== product.handle) push(errors, 'handle_mismatch', 'Public response handle differs from current product handle.', { expected: product.handle, actual: view.handle });
  for (const field of PUBLIC_FIELDS) {
    if (!nonEmpty(task[field])) continue;
    if (!Object.prototype.hasOwnProperty.call(view, field)) push(errors, 'managed_field_missing', 'A non-empty saved GEO field is absent from the public response.', { field });
    else if (!same(view[field], task[field])) push(errors, 'managed_field_mismatch', 'The public GEO field differs from the reviewed save payload.', { field, expected: task[field], actual: view[field] });
  }
  const leakage = INTERNAL_CONFLICT.exec(managedText(view));
  if (leakage) push(errors, 'internal_conflict_leakage', 'Public copy exposes internal data disagreement instead of a buyer-facing boundary.', { match: leakage[0] });
  const classification = classificationCandidate(task, view);
  if (classification.status !== 'absent') {
    if (!reviewEntry) {
      push(errors, 'classification_review_missing', 'The platform-merged public category needs an explicit semantic disposition.', { classification });
    } else if (!['aligned','merchandising_context','conflict'].includes(reviewEntry.classification_assessment) || !String(reviewEntry.reason || '').trim()) {
      push(errors, 'classification_review_invalid', 'Classification review needs an assessment and a specific reason.', { classification });
    } else if (reviewEntry.classification_assessment === 'conflict') {
      push(errors, 'classification_conflict_unresolved', 'The current public response still contains a category judged to conflict with the semantic classification. Fix the platform/public merge, fetch again, and reassess the corrected response.', { classification, review: reviewEntry });
    } else if (reviewEntry.classification_assessment === 'merchandising_context') {
      push(warnings, 'merchandising_category_context', 'The public category is a merchandising context, not the canonical semantic classification.', { classification, review: reviewEntry });
    } else if (reviewEntry.classification_assessment === 'aligned' && classification.status === 'review_required') {
      push(info, 'classification_semantically_aligned', 'Semantic review accepted a category that did not share useful lexical terms with the GEO classification.', { classification, review: reviewEntry });
    }
  }
  if (String(view.vendor || '').trim() === '') push(warnings, 'vendor_empty', 'Public vendor is empty. This is acceptable for an unbranded product, but manufacturer identity must not be inferred from store identity.');
  if (String(view.sub_title || '').trim() === '') push(info, 'empty_sub_title', 'Empty sub_title belongs to the platform response envelope; the GEO generator does not control omission of this key.');
  if (view.price || view.variants || Object.prototype.hasOwnProperty.call(view, 'availability')) push(info, 'dynamic_commerce_envelope', 'Price, availability and variants are platform-merged dynamic commerce data and are outside the reviewed static GEO payload.');
  return { product_id: id, handle: product?.handle || view.handle || '', classification, errors, warnings, info };
}
function load(file, fallback) {
  if (!file || !fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}
async function mapLimit(items, limit, worker) {
  const out = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next++;
      out[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return out;
}
async function main() {
  const args = process.argv.slice(2);
  const temp = require('../base/runtime-context').tempPath('geo-workflow');
  const dataFile = getArg(args, 'data', path.join(temp, 'geo-tasks.json'));
  const productsFile = getArg(args, 'products', path.join(temp, 'products-array.json'));
  const reviewFile = getArg(args, 'review', path.join(temp, 'geo-public-view-review.json'));
  const reportFile = getArg(args, 'report', path.join(temp, 'geo-public-view-report.json'));
  const tasks = load(dataFile, []).filter((x) => x.entity === 'product');
  const productData = load(productsFile, []);
  const products = Array.isArray(productData) ? productData : (productData.products || []);
  const reviews = load(reviewFile, []);
  if (!tasks.length) throw new Error('No product GEO tasks.');
  const byProduct = new Map(products.map((x) => [String(x.product_id || x.id), x]));
  const byReview = new Map((Array.isArray(reviews) ? reviews : []).map((x) => [String(x.product_id), x]));
  let baseUrl = getArg(args, 'base-url', '');
  if (!baseUrl) {
    const config = require('../base/site-config').getCurrentConfig();
    if (!config?.url) throw new Error('No bound site config or --base-url.');
    baseUrl = new URL(config.url).origin;
  }
  const concurrency = Math.max(1, Math.min(20, Number(getArg(args, 'concurrency', '5')) || 5));
  const auditToken = Date.now().toString(36);
  const rows = await mapLimit(tasks, concurrency, async (task, index) => {
    const product = byProduct.get(String(task.product_id));
    if (!product?.handle) return { product_id: task.product_id, errors: [{ product_id: task.product_id, code: 'missing_product_handle', message: 'Current product handle is unavailable.' }], warnings: [], info: [] };
    const url = new URL('/capi/geo/product/info', baseUrl);
    url.searchParams.set('handle', product.handle);
    // The public endpoint can be cached by the full URL. A run-unique query value
    // prevents a pre-save response from being mistaken for the newly saved GEO.
    url.searchParams.set('_geo_audit', auditToken + '-' + index);
    const response = await fetch(url, { headers: { accept: 'application/json', 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(30000) });
    if (!response.ok) return { product_id: task.product_id, handle: product.handle, url: url.href, errors: [{ product_id: task.product_id, code: 'public_http_error', message: 'Public GEO endpoint returned HTTP ' + response.status }], warnings: [], info: [] };
    const view = await response.json();
    return { ...auditPublicView(task, product, view, byReview.get(String(task.product_id))), url: url.href };
  });
  const errors = rows.flatMap((x) => x.errors);
  const warnings = rows.flatMap((x) => x.warnings);
  const info = rows.flatMap((x) => x.info);
  const report = { at: new Date().toISOString(), base_url: baseUrl, products: rows.length, pass: errors.length === 0, errors, warnings, info, rows };
  fs.mkdirSync(path.dirname(reportFile), { recursive: true });
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ pass: report.pass, products: rows.length, errors: errors.length, warnings: warnings.length, report: reportFile }));
  process.exitCode = errors.length ? 2 : 0;
}
if (require.main === module) main().catch((error) => { console.error('Public GEO view audit: ' + error.message); process.exitCode = 2; });
module.exports = { auditPublicView, classificationCandidate, INTERNAL_CONFLICT };
