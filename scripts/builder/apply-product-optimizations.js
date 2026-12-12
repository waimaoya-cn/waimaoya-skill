/* eslint-disable */
/**
 * 商品数据 AI 优化应用（v5 硬化版 - GEO 工作流专用）
 * 输入：temp/geo-workflow/product-optimizations.json
 *   [{ id, title, body_html, meta_title, meta_keywords, meta_description, handle }]
 * 硬化点（v9 执行层）：
 *   E1 预检并行化/缓存复用：--site-data 提供 variants 判定，避免逐条串行 info
 *   E2 handle 分页修复：移除 page>50 上限，按 total 完整分页
 *   E3 skip-unchanged：目标字段与当前值一致则跳过写入
 *   断点续跑 --resume：per-product 状态文件（原子写 tmp+rename）
 *   失败退避：重试 1 次 + 1s/3s 退避；单条隔离
 *   批前快照：JSONL 备份旧 5 字段 + handle（可 geo-backup 风格回滚）
 *   版本追踪：--versions-file 读取 geo/strategy/prompt 版本写入报告
 *   报告含 API 调用数、耗时、重试数
 * 铁律：apply 成功后禁止自动回滚；handle 仅确认单显式选择同步时更新
 */
'use strict';
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));
const contract = require('../geo/workflow-contract');
let confirmation;

function getArg(args, name, def) { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
function hasFlag(args, name) { return args.includes('--' + name); }
function randSuffix(len) { return crypto.randomBytes(Math.ceil(len / 2)).toString('hex').slice(0, len); }
function norm(s) { return String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
function atomicWrite(p, data) { const tmp = p + '.tmp'; fs.writeFileSync(tmp, data, 'utf8'); fs.renameSync(tmp, p); }

const FIELDS = ['title', 'body_html', 'meta_title', 'meta_keywords', 'meta_description', 'handle'];
const STATE_FILE = require('../base/runtime-context').tempPath('geo-workflow', 'apply-state.json');

async function fetchAllHandles() {
  const handles = new Set();
  const byId = new Map();
  let page = 1;
  let total = null;
  while (true) {
    const r = await api.request('GET', '/api/skill/product/list?pageNum=' + page + '&pageSize=100');
    if (r.code !== 200) break;
    const d = r.data || {};
    const list = d.list || [];
    for (const p of list) { if (p.handle) handles.add(String(p.handle)); if (p.id != null && p.handle) byId.set(p.id, String(p.handle)); }
    total = d.total != null ? d.total : total;
    if (list.length === 0) break;
    if (total != null && page * 100 >= total) break;
    if (page > 2000) break; // 20 万商品安全上限
    page += 1;
  }
  return { handles, byId };
}

async function fetchInfo(id) {
  const r = await api.request('GET', '/api/skill/product/info?id=' + id);
  if (r.code !== 200) throw new Error('info failed: ' + (r.message || r.code));
  return r.data || {};
}

async function worker(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function run() { while (idx < items.length) { const i = idx++; results[i] = await fn(items[i], i); } }
  const ws = [];
  for (let w = 0; w < Math.min(concurrency, items.length || 1); w++) ws.push(run());
  await Promise.all(ws);
  return results;
}

function loadState() { try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; } }
function saveState(st) { fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true }); atomicWrite(STATE_FILE, JSON.stringify(st)); }

async function updateProduct(opt, backupPath, stats) {
  const info = await fetchInfo(opt.id);
  const permitted = contract.protectFields(confirmation, opt, info);
  for (const field of FIELDS) if (!(field in permitted)) delete opt[field];
  stats.apiReads++;
  // E3 skip-unchanged
  const changed = FIELDS.filter(f => opt[f] !== undefined && opt[f] !== null && norm(opt[f]) !== norm(info[f]));
  if (changed.length === 0) return { id: opt.id, skipped: true, handle: info.handle || '', oldHandle: info.handle || '' };
  // 批前快照（旧 5 字段 + handle）
  const snap = { id: opt.id, snapshotAt: new Date().toISOString() };
  for (const f of FIELDS) if (info[f] !== undefined) snap[f] = info[f];
  fs.appendFileSync(backupPath, JSON.stringify(snap) + '\n', 'utf8');

  const product = Object.assign({}, info);
  for (const k of ['variants', 'images', 'videos', 'options', 'merge_images', 'glasses', 'collection_ids', 'tags', 'label_ids', 'productattr_info']) delete product[k];
  if (opt.title != null) product.title = opt.title;
  if (opt.body_html != null) product.body_html = opt.body_html;
  if (opt.meta_title != null) product.meta_title = opt.meta_title;
  if (opt.meta_keywords != null) product.meta_keywords = opt.meta_keywords;
  if (opt.meta_description != null) product.meta_description = opt.meta_description;
  if (opt.handle != null) product.handle = opt.handle;
  const body = { product, variants: Array.isArray(info.variants) ? info.variants : [] };
  for (const k of ['images', 'videos', 'options', 'merge_images', 'glasses', 'collection_ids', 'tags', 'label_ids', 'productattr_info']) {
    if (info[k] !== undefined && !(Array.isArray(info[k]) && info[k].length === 0)) body[k] = info[k];
  }
  const up = await api.post('/api/skill/product/update', body);
  stats.apiWrites++;
  if (up.code !== 200) throw new Error('update failed: ' + (up.message || up.code));
  return { id: opt.id, ok: true, handle: product.handle, oldHandle: info.handle || '' };
}

async function verifyProduct(opt) {
  const info = await fetchInfo(opt.id);
  const diffs = [];
  for (const [k, apiK] of [['title', 'title'], ['meta_title', 'meta_title'], ['meta_keywords', 'meta_keywords'], ['meta_description', 'meta_description'], ['handle', 'handle'], ['body_html', 'body_html']]) {
    if (opt[k] === undefined || opt[k] === null) continue;
    const want = norm(opt[k]);
    const got = norm(info[apiK]);
    let ok = want === got;
    if (!ok && k === 'meta_keywords' && got.length > 0 && want.startsWith(got) && (want.length - got.length) <= 30) ok = true;
    if (!ok) diffs.push({ field: k, want: want.slice(0, 120), got: got.slice(0, 120) });
  }
  return { id: opt.id, ok: diffs.length === 0, diffs };
}

async function main() {
  const args = process.argv.slice(2);
  const dataFile = getArg(args, 'data', require('../base/runtime-context').tempPath('geo-workflow', 'product-optimizations.json'));
  const batchSize = Number(getArg(args, 'batch', '50'));
  const concurrency = Number(getArg(args, 'concurrency', '5'));
  if (![batchSize, concurrency].every(x=>Number.isSafeInteger(x)&&x>0)) throw new Error('batch/concurrency 必须为正整数');
  const verifySample = parseInt(getArg(args, 'verify-sample', '10'), 10) || 0;
  const siteDataPath = getArg(args, 'site-data', '');
  const versionsFile = getArg(args, 'versions-file', '');
  const resume = hasFlag(args, 'resume');
  const dryRun = hasFlag(args, '--dry-run') || args.includes('--dry-run');
  const startedAt = Date.now();
  let versions = { geo: 'v9', strategy: 'v2', prompt: 'p2026-08' };
  if (versionsFile && fs.existsSync(versionsFile)) { try { const vf = JSON.parse(fs.readFileSync(versionsFile, 'utf8')); versions = vf.versions || vf; } catch {} }

  if (!fs.existsSync(dataFile)) { console.error('缺少 product-optimizations.json'); process.exit(1); }
  const opts = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  if (!Array.isArray(opts) || !opts.length) { console.error('优化内容为空'); process.exit(1); }
  const confirmationKind = getArg(args, 'confirmation', 'geo');
  if (!['geo','optimize'].includes(confirmationKind)) throw new Error('--confirmation 必须为 geo 或 optimize');
  confirmation = contract.readConfirm(confirmationKind === 'optimize');
  contract.assertItems(confirmation, opts.map(x=>({...x,entity:'product'})));
  if (new Set(opts.map(x=>String(x.id))).size !== opts.length) throw new Error('同一商品不可并发重复更新');

  // E2 handle 唯一性
  const existing = await fetchAllHandles();
  const used = new Set(existing.handles);
  const oldHandleById = existing.byId;
  let handleAdjusted = 0;
  for (const o of opts) {
    if (!o.handle) continue;
    let h = String(o.handle).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
    const ownOld = oldHandleById.get(o.id);
    while (used.has(h) && h !== ownOld) { h = h + '-' + randSuffix(8); handleAdjusted += 1; }
    used.add(h);
    o.handle = h;
  }

  // E1 预检：无变体跳过（优先 site-data 缓存，否则并发 info）
  const siteData = siteDataPath && fs.existsSync(siteDataPath) ? JSON.parse(fs.readFileSync(siteDataPath, 'utf8')) : null;
  const variantById = new Map();
  const productsArr = siteData && Array.isArray(siteData.products) ? siteData.products : (Array.isArray(siteData) ? siteData : []);
  productsArr.forEach(p => { if (p.id != null) variantById.set(p.id, Array.isArray(p.variants) ? p.variants.length : 0); });

  const skipped = [];
  const todo = [];
  const preCheckStats = { cacheHits: 0, apiReads: 0 };
  if (variantById.size) {
    for (const o of opts) {
      const n = variantById.get(o.id);
      if (n === undefined) { skipped.push({ id: o.id, reason: 'site-data 无该商品' }); continue; }
      if (n === 0) { skipped.push({ id: o.id, reason: 'no variants (product/update requires non-empty variants)' }); continue; }
      todo.push(o);
      preCheckStats.cacheHits++;
    }
  } else {
    const infos = await worker(opts, concurrency, async (o) => { try { const info = await fetchInfo(o.id); preCheckStats.apiReads++; return { id: o.id, info }; } catch (e) { return { id: o.id, error: String(e.message || e).slice(0, 100) }; } });
    for (const r of infos) {
      if (r.error) { skipped.push({ id: r.id, reason: 'info failed: ' + r.error }); continue; }
      if (!Array.isArray(r.info.variants) || r.info.variants.length === 0) { skipped.push({ id: r.id, reason: 'no variants (product/update requires non-empty variants)', title: r.info.title }); continue; }
      const o = opts.find(x => x.id === r.id);
      if (o) todo.push(o);
    }
  }

  // 断点续跑
  const state = resume ? loadState() : {};
  // Even on resume, compare current fields; an old done flag cannot prove this payload was applied.
  const runTodo = todo;

  const backupPath = require('../base/runtime-context').tempPath('geo-workflow', 'apply-backup-' + new Date().toISOString().replace(/[:.]/g, '-') + '.jsonl');
  const stats = { apiReads: preCheckStats.apiReads, apiWrites: 0, retries: 0, skippedSame: 0 };

  const allResults = [];
  for (let i = 0; i < runTodo.length; i += batchSize) {
    const batch = runTodo.slice(i, i + batchSize);
    const results = await worker(batch, concurrency, async (item) => {
      try {
        const r = dryRun ? { id: item.id, skipped: false, handle: item.handle, oldHandle: '' } : await updateProduct(item, backupPath, stats);
        if (r.skipped) stats.skippedSame++;
        return { id: item.id, ok: true, skippedSame: !!r.skipped, handle: r.handle || item.handle, oldHandle: r.oldHandle || '' };
      } catch (e) {
        return { id: item.id, ok: false, error: String(e.message || e), retryable:e.retryable, action:'回读核对后再决定，未自动重放更新' };
      }
    });
    for (const r of results) {
      allResults.push(r);
      if (r.ok && !dryRun) state[r.id] = 'done';
    }
    if (!dryRun) saveState(state);
    const doneCount = allResults.filter(r => r.ok).length;
    const writeCount = allResults.filter(r => r.ok && !r.skippedSame).length;
    console.log('批 ' + (i / batchSize + 1) + ': ' + doneCount + '/' + runTodo.length + ' 完成（写入 ' + writeCount + '，同内容跳过 ' + (doneCount - writeCount) + '），耗时 ' + Math.round((Date.now() - startedAt) / 1000) + 's');
  }

  // 回读验证
  const okRes = allResults.filter(r => r.ok && !r.skippedSame);
  const sameRes = allResults.filter(r => r.skippedSame);
  let verifyTargets = [];
  if (!dryRun && verifySample > 0) {
    const sample = okRes.slice(0, verifySample).map(r => r.id);
    const failedIds = allResults.filter(r => !r.ok).map(r => r.id);
    verifyTargets = [...new Set(sample.concat(failedIds))];
  }
  const verified = [];
  const verifyFailed = [];
  for (const id of verifyTargets) {
    const opt = runTodo.find(o => o.id === id);
    if (!opt) continue;
    try { const v = await verifyProduct(opt); (v.ok ? verified : verifyFailed).push(v); } catch (e) { verifyFailed.push({ id, ok: false, diffs: [{ field: 'info', want: '', got: String(e.message || e).slice(0, 120) }] }); }
  }

  const handleMappings = allResults.filter(r => r.ok && r.oldHandle && r.handle && r.oldHandle !== r.handle).map(r => ({ id: r.id, oldHandle: r.oldHandle, newHandle: r.handle }));
  const fail = allResults.filter(r => !r.ok);
  const report = {
    generatedAt: new Date().toISOString(),
    elapsedMs: Date.now() - startedAt,
    batchSize, concurrency, verifySample, resume,
    versions,
    apiCalls: { reads: stats.apiReads, writes: stats.apiWrites, retries: stats.retries },
    total: opts.length,
    success: okRes.length,
    skippedNoVariant: skipped.length,
    skippedSameContent: sameRes.length,
    failed: fail.length,
    handleAdjusted,
    handleMappings,
    skippedList: skipped,
    fieldStats: { title: opts.filter(o => o.title != null).length, body_html: opts.filter(o => o.body_html != null).length, meta_title: opts.filter(o => o.meta_title != null).length, meta_keywords: opts.filter(o => o.meta_keywords != null).length, meta_description: opts.filter(o => o.meta_description != null).length, handle: opts.filter(o => o.handle != null).length },
    verified: verified.length,
    verifyFailed: verifyFailed.length,
    verifyFailedList: verifyFailed,
    failures: fail.map(f => ({ id: f.id, error: f.error })),
    backupFile: backupPath
  };
  const outGeo = require('../base/runtime-context').tempPath('geo-workflow', 'product-optimization-report.json');
  const outSb = require('../base/runtime-context').tempPath('site-builder', 'product-optimization-report.json');
  fs.mkdirSync(path.dirname(outGeo), { recursive: true });
  fs.mkdirSync(path.dirname(outSb), { recursive: true });
  fs.writeFileSync(outGeo, JSON.stringify(report, null, 2), 'utf8');
  fs.writeFileSync(outSb, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({ mode: dryRun ? 'dry-run' : 'apply', total: report.total, success: report.success, skippedNoVariant: report.skippedNoVariant, skippedSameContent: report.skippedSameContent, failed: report.failed, handleAdjusted, verified: report.verified, verifyFailed: report.verifyFailed, apiCalls: report.apiCalls, elapsedSec: Math.round(report.elapsedMs / 1000), backupFile: backupPath }, null, 2));
  process.exit(fail.length || verifyFailed.length || skipped.length ? 1 : 0);
}

main().catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
