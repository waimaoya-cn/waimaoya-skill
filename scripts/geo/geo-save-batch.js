#!/usr/bin/env node
/**
 * GEO 批量保存（异步保存队列的消费端）
 * 输入：--data=<json>  数组 [{ entity, id, language_code?, ...GEO 字段 }]
 *      entity ∈ product | collection | page | blog-collection | article
 * 特性：分组有限并发（默认 5）、source_content_hash ≤63 硬校验、
 *      增量跳过（默认 --skip-existing：info 已有且 hash 相同 → 跳过；--force 关闭）、
 *      写入失败不自动重放；先回读核对，报告输出。
 * 用法: node scripts/geo/geo-save-batch.js --data=temp/geo-workflow/geo-tasks.json [--entity=product] [--concurrency=5] [--batch=50] [--force] [--verify-sample=10] [--report=<path>]
 */
'use strict';
const path = require('path');
const fs = require('fs');
const api = require(path.join(__dirname, '..', '..', 'scripts', 'base', 'api-client'));
const contract = require('./workflow-contract');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

const SAVE_PATH = {
  product: '/api/skill/geo/product-save',
  collection: '/api/skill/geo/collection-save',
  page: '/api/skill/geo/page-save',
  'blog-collection': '/api/skill/geo/blog-collection-save',
  article: '/api/skill/geo/article-save',
};
const INFO_PATH = {
  product: '/api/skill/geo/product-info',
  collection: '/api/skill/geo/collection-info',
  page: '/api/skill/geo/page-info',
  'blog-collection': '/api/skill/geo/blog-collection-info',
  article: '/api/skill/geo/article-info',
};
const ID_FIELD = {
  product: 'product_id',
  collection: 'collection_id',
  page: 'page_id',
  'blog-collection': 'collection_id',
  article: 'article_id',
};
const MAX_HASH = 63;
const { digest, payload } = require('./geo-knowledge-contract');
const { checkFiles } = require('./geo-knowledge-gate');
const { execFileSync } = require('child_process');
const stateKey = item => item.entity + ':' + (item[ID_FIELD[item.entity]] || item.id) + ':' + digest(item.entity === 'product' ? payload(item) : item);
function sameFields(actual, expected) {
  return Object.keys(expected).every(k => {
    // Some PHP API responses encode an empty object as []; accept this only for
    // documented object fields and only when the expected object is empty.
    if (['specifications','product_attributes','commercial_info'].includes(k) && expected[k] && !Array.isArray(expected[k]) && Object.keys(expected[k]).length === 0 && Array.isArray(actual[k]) && actual[k].length === 0) return true;
    return k === 'geo_score' ? Number(actual[k]) === Number(expected[k]) : digest(actual[k] === undefined ? null : actual[k]) === digest(expected[k]);
  });
}

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
function hasFlag(args, name) { return args.includes('--' + name); }

async function worker(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function run() {
    while (idx < items.length) {
      const i = idx++;
      results[i] = await fn(items[i], i);
    }
  }
  const workers = [];
  for (let w = 0; w < Math.min(concurrency, items.length || 1); w++) workers.push(run());
  await Promise.all(workers);
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  const dataPath = getArg(args, 'data', '');
  const entityFilter = getArg(args, 'entity', '');
  const confirmation = contract.readConfirm();
  const concurrency = Number(getArg(args, 'concurrency', String(confirmation.concurrency.api)));
  if (!Number.isSafeInteger(concurrency) || concurrency < 1) throw new Error('concurrency 必须为正整数');
  const reportPath = require('../base/runtime-context').resolveRuntimePath(getArg(args, 'report', 'temp/geo-workflow/geo-save-report.json'));
  const verifySample = parseInt(getArg(args, 'verify-sample', '0'), 10) || 0;
  const skipExisting = !hasFlag(args, 'force');
  const resume = hasFlag(args, 'resume');
  const startedAt = Date.now();
  const STATE_FILE = require('../base/runtime-context').tempPath('geo-workflow', 'save-batch-state.json');
  function loadState() { try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch (e) { return {}; } }
  function saveState(st) { fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true }); const tmp = STATE_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(st), 'utf8'); fs.renameSync(tmp, STATE_FILE); }
  const allowMissing = hasFlag(args, 'allow-missing');
  if (!dataPath) { console.error('缺少 --data 文件参数'); process.exit(1); }
  if (!fs.existsSync(dataPath)) {
    if (allowMissing) {
      const out = { at: new Date().toISOString(), elapsedMs: 0, total: 0, saved: 0, skipped: 0, failed: 0, allowMissing: true, note: '数据文件不存在，按 --allow-missing 跳过' };
      fs.mkdirSync(path.dirname(reportPath), { recursive: true });
      fs.writeFileSync(reportPath, JSON.stringify(out, null, 2), 'utf8');
      console.log('--allow-missing：数据文件不存在，跳过');
      console.log('报告: ' + reportPath);
      process.exit(0);
    }
    console.error('缺少或找不到 --data 文件（如为可跳过实体任务请加 --allow-missing）'); process.exit(1);
  }
  const items = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  if (!Array.isArray(items)) { console.error('--data 必须是数组'); process.exit(1); }
  let filtered = entityFilter ? items.filter(x => x.entity === entityFilter) : items;
  contract.assertItems(confirmation, filtered);
  const ids = new Set();
  for (const item of filtered) {
    const key = item.entity + ':' + item[ID_FIELD[item.entity]] + ':' + (item.language_code || 'en');
    if (ids.has(key)) throw new Error('同一实体不可并发重复写入: ' + key);
    ids.add(key);
  }
  if (filtered.some(x => x.entity === 'product')) {
    const temp = require('../base/runtime-context').tempPath('geo-workflow');
    const inputFile = getArg(args, 'input', path.join(temp, 'geo-gen-input.json'));
    const reviewFile = getArg(args, 'review', path.join(temp, 'geo-knowledge-review.json'));
    const gate = checkFiles(dataPath, inputFile, reviewFile);
    if (!gate.pass) throw new Error('Product knowledge review failed: ' + JSON.stringify(gate.errors.slice(0,8)));
    execFileSync(process.execPath, [path.join(__dirname, 'geo-quality.js'), '--data='+dataPath, '--products='+getArg(args,'products',path.join(temp,'products-array.json')), '--report='+path.join(temp,'quality-before-save.json')], {stdio:'inherit',windowsHide:true});
  }
  const state = resume ? loadState() : {};
  if (resume) {
    const keyOf = stateKey;
    const doneCount = filtered.filter(x => state[keyOf(x)] === 'done').length;
    console.log('断点续跑: ' + doneCount + ' 条旧完成记录将重新回读比对，不仅凭本地状态跳过');
  }
  console.log('待处理: ' + filtered.length + ' 条（并发 ' + concurrency + '，增量跳过=' + skipExisting + '）');
  const stats = { saved: 0, skipped: 0, failed: 0, errors: [] };
  const savedItems = [];
  let stateDirty = 0;
  function flushState() { if (stateDirty > 0) { saveState(state); stateDirty = 0; } }

  let fatalError = null;
  await worker(filtered, concurrency, async (item) => {
    if (fatalError) { stats.failed++; stats.errors.push({entity:item.entity,id:item.id,error:'批次因权限/认证错误停止'}); return; }
    const entity = item.entity;
    const savePath = SAVE_PATH[entity];
    const infoPath = INFO_PATH[entity];
    const idField = ID_FIELD[entity];
    if (!savePath) { stats.failed++; stats.errors.push({ entity, id: item.id, error: '未知实体类型: ' + entity }); return; }
    const id = item[idField];
    if (!id) { stats.failed++; stats.errors.push({ entity, id: item.id, error: '缺少 ' + idField }); return; }
    if (item.source_content_hash && String(item.source_content_hash).length > MAX_HASH) {
      stats.failed++; stats.errors.push({ entity, id, error: 'source_content_hash 超过 ' + MAX_HASH + ' 字符（实测上限，64 触发服务端 500）' }); return;
    }
    const body = entity === 'product' ? payload(item) : Object.assign({}, item);
    delete body.entity;
    delete body.category;
    body.language_code = body.language_code || 'en';
    body[idField] = id;
    // 增量跳过：info 已有且 hash 相同
    if (skipExisting && infoPath) {
      try {
        const info = await api.request('GET', infoPath + '?' + idField + '=' + id + '&language_code=' + body.language_code);
        if (info.code === 200 && info.data && info.data.source_content_hash && body.source_content_hash && info.data.source_content_hash === body.source_content_hash && sameFields(info.data, body)) {
          stats.skipped++; state[stateKey(item)] = 'done'; if (++stateDirty >= 50) { saveState(state); stateDirty = 0; } return;
        }
      } catch (error) {
        stats.failed++; stats.errors.push({entity,id,error:'写入前回读失败: '+error.message});
        if (error.retryable === false) fatalError = error;
        return;
      }
    }
    for (let attempt = 0; attempt < 1; attempt++) {
      try {
        const r = await api.post(savePath, body);
        if (r.code === 200 && r.data && r.data.id) {
          const readback = await api.request('GET', infoPath + '?' + idField + '=' + id + '&language_code=' + body.language_code);
          if (readback.code !== 200 || !readback.data || !sameFields(readback.data, body)) throw new Error('Saved GEO field readback differs from payload');
          stats.saved++; savedItems.push({ item, id }); state[stateKey(item)] = 'done'; if (++stateDirty >= 50) { saveState(state); stateDirty = 0; } return; }
        stats.failed++; stats.errors.push({ entity, id, error: (r.message || r.code) });
      } catch (e) {
        if (e.retryable === false) fatalError = e;
        stats.failed++; stats.errors.push({ entity, id, error: (e.message || JSON.stringify(e)).slice(0, 200), action:'结果需回读核对；未自动重放写入' });
      }
    }
  });

  flushState();
  let verified = 0, verifyFailed = 0;
  const verifyErrors = [];
  if (verifySample > 0 && savedItems.length) {
    const pool = savedItems.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(verifySample, savedItems.length));
    for (const { item, id } of pool) {
      const infoPath = INFO_PATH[item.entity];
      if (!infoPath) continue;
      try {
        const info = await api.request('GET', infoPath + '?' + ID_FIELD[item.entity] + '=' + id + '&language_code=' + (item.language_code || 'en'));
        const expected = item.entity === 'product' ? payload(item) : {...item};
        delete expected.entity; delete expected.category;
        if (info.code === 200 && info.data && sameFields(info.data, expected)) verified++;
        else { verifyFailed++; verifyErrors.push({ entity: item.entity, id, error: (info.message || 'hash 不一致或未保存成功') }); }
      } catch (e) { verifyFailed++; verifyErrors.push({ entity: item.entity, id, error: (e.message || String(e)).slice(0, 120) }); }
    }
  }
  const out = { at: new Date().toISOString(), elapsedMs: Date.now() - startedAt, total: filtered.length, resumed: resume, ...stats, verified, verifyFailed, verifyErrors: verifyErrors.slice(0, 50), errors: stats.errors.slice(0, 200) };
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('保存完成: saved=' + stats.saved + ' skipped=' + stats.skipped + ' failed=' + stats.failed);
  console.log('回读校验: verified=' + verified + ' failed=' + verifyFailed);
  console.log('报告: ' + reportPath);
  process.exit(stats.failed > 0 || verifyFailed > 0 ? 2 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
