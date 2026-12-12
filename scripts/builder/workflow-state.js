'use strict';
// Pure workflow contract + local persistence. No shop API calls at import time.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const runtime = require('../base/runtime-context');
const STAGES = ['0', '1', '2', '3', '2b', '4', '5', '6'];
const MODULES = ['research', 'catalog', 'attributes', 'pages', 'theme', 'seo', 'operations'];
const terminal = (record) => record && ['success', 'done', 'not_applicable'].includes(record.status);
const available = (record) => terminal(record) || record?.status === 'completed_with_gaps';
const digest = (value) => crypto.createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
function readJson(file) {
  // Corruption is not a new build. Never silently discard prior write history.
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}
function siteKey(url) {
  const u = new URL(url);
  if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password || u.search || u.hash) throw Error('Invalid shop_url');
  return u.origin + u.pathname.replace(/\/+$/, '');
}
function validateContext(c) {
  if (c.version !== 1 || !/^[A-Za-z0-9_-]{1,80}$/.test(c.build_id || '')) throw Error('build-context requires version=1 and a safe build_id');
  siteKey(c.shop_url);
  if (!['full', 'incremental', 'repair', 'audit'].includes(c.mode)) throw Error('Invalid build mode');
  if (![10, 20].includes(c.shop_type) || !c.language || !['retail', 'inquiry', 'hybrid'].includes(c.transaction_mode)) throw Error('Missing verified business identity/language');
  if (!Array.isArray(c.modules) || new Set(c.modules).size !== c.modules.length || c.modules.some(x => !MODULES.includes(x))) throw Error('Invalid modules');
  if (c.mode === 'full' && MODULES.filter(x => x !== 'attributes').some(x => !c.modules.includes(x))) throw Error('Full build requires all modules; use a scoped mode for partial work');
  if (c.mode === 'audit' && c.modules.length) throw Error('Audit does not schedule build writes; modules must be empty');
  for (const m of MODULES.filter(x => !c.modules.includes(x))) if (!c.exclusions || !String(c.exclusions[m] || '').trim()) throw Error('Explain excluded module: ' + m);
  if (c.mode !== 'full' && !String(c.scope_reason || '').trim()) throw Error('Scoped build requires scope_reason from user request');
  return c;
}
function topoOrder(tasks) {
  const byId = new Map();
  for (const t of tasks) {
    if (!t.id || byId.has(t.id)) throw Error('Duplicate/missing task id: ' + t.id);
    if (!['auto', 'manual'].includes(t.mode) || !STAGES.includes(t.stage)) throw Error('Invalid task: ' + t.id);
    if (t.mode === 'auto' && t.effect !== 'read') throw Error('Only read/local-compute tasks may run automatically: ' + t.id);
    byId.set(t.id, t);
  }
  const visiting = new Set(), visited = new Set(), order = [];
  function visit(id) {
    if (!byId.has(id)) throw Error('Unknown dependency: ' + id);
    if (visiting.has(id)) throw Error('Dependency cycle: ' + id);
    if (visited.has(id)) return;
    visiting.add(id);
    for (const d of byId.get(id).deps || []) visit(d);
    visiting.delete(id); visited.add(id); order.push(id);
  }
  tasks.forEach(t => visit(t.id));
  return order;
}
function applicable(task, c) {
  if (!task.modules || !task.modules.length) return true;
  return task.modules.some(m => c.modules.includes(m));
}
function containedFile(base, relative) {
  if (!relative || path.isAbsolute(relative)) throw Error('Artifact must be workspace-relative');
  const p = path.resolve(base, relative), rel = path.relative(base, p);
  if (rel.startsWith('..') || path.isAbsolute(rel)) throw Error('Artifact path escapes workspace');
  // No evidence/read through symlink or junction to another workspace.
  const real = fs.realpathSync(p), root = fs.realpathSync(base);
  const rr = path.relative(root, real);
  if (rr.startsWith('..') || path.isAbsolute(rr)) throw Error('Artifact symlink escapes workspace');
  if (!fs.statSync(real).isFile()) throw Error('Evidence must be a file: ' + relative);
  return p;
}
function fileEvidence(base, relative) {
  const p = containedFile(base, relative);
  const data = fs.readFileSync(p);
  if (!data.length) throw Error('Empty artifact: ' + relative);
  return { path: relative, sha256: digest(data) };
}
function initialState(c) {
  validateContext(c);
  return { version: 2, build_id: c.build_id, shop_url: siteKey(c.shop_url), context_hash: digest(c), tasks: {}, history: [] };
}
function assertState(st, c) {
  validateContext(c);
  if (st.version !== 2 || !st.tasks || !Array.isArray(st.history)) throw Error('Legacy/corrupt state: reconcile old artifacts; do not import done flags');
  if (st.build_id !== c.build_id || st.shop_url !== siteKey(c.shop_url) || st.context_hash !== digest(c)) throw Error('Build identity/scope changed: archive or restore matching context; do not reuse receipts');
}
function taskHash(task, st, c, base, extra = []) {
  const files = (c.input_files?.[task.id] || []).map(f => fileEvidence(base, f));
  return digest({ task, build_id: c.build_id, context: st.context_hash, deps: (task.deps || []).map(d => [d, st.tasks[d]?.receipt_hash || null]), files, extra });
}
function invalidate(st, tasks, id, reason) {
  if (!tasks.some(t => t.id === id)) throw Error('Unknown task: ' + id);
  const affected = new Set([id]);
  for (const key of topoOrder(tasks)) {
    const t = tasks.find(x => x.id === key);
    if ((t.deps || []).some(d => affected.has(d))) affected.add(key);
  }
  for (const key of affected) {
    const old = st.tasks[key];
    if (!old) continue;
    st.history.push({ task: key, reason, record: old, at: new Date().toISOString() });
    const t = tasks.find(x => x.id === key);
    // Replaying a write after uncertain completion must start with live reconciliation.
    st.tasks[key] = { status: t.effect === 'write' && old.status !== 'pending' ? 'needs-reconciliation' : 'pending', reason, previous: old.receipt_hash || null };
  }
  return [...affected];
}
function reconcileState(st, tasks, c, base, taskArgs = {}) {
  assertState(st, c);
  for (const id of topoOrder(tasks)) {
    const t = tasks.find(x => x.id === id);
    if (!applicable(t, c)) {
      st.tasks[id] = { status: 'not_applicable', reason: (t.modules || []).map(m => c.exclusions[m]).join('; '), receipt_hash: digest([st.context_hash, id, 'not_applicable']) };
      continue;
    }
    const r = st.tasks[id];
    if (!r) { st.tasks[id] = { status: 'pending' }; continue; }
    if (r.status === 'running') {
      st.tasks[id] = { ...r, status: t.effect === 'write' ? 'needs-reconciliation' : 'pending', reason: 'Previous process interrupted; read back before replaying writes' };
    }
    if (available(r) && r.status !== 'not_applicable') {
      let valid = false;
      try {
        if (r.status === 'completed_with_gaps') require('./delivery-policy').validateBusinessGaps(r.receipt, t);
        if (r.receipt && r.receipt_hash !== digest(r.receipt)) throw Error('Receipt changed');
        valid = r.input_hash === taskHash(t, st, c, base, taskArgs[id] || []) &&
          r.files.every(f => fileEvidence(base, f.path).sha256 === f.sha256);
      } catch (_) { valid = false; }
      if (!valid) invalidate(st, tasks, id, 'Input/dependency/evidence changed');
    }
  }
  return st;
}
function depsDone(t, st) { return (t.deps || []).every(d => available(st.tasks[d])); }
function validateReceipt(receipt, task, st, c, base, extra = [], allowPending = false) {
  if (!depsDone(task, st)) throw Error('Prerequisites incomplete for receipt');
  if (receipt.task !== task.id || receipt.build_id !== c.build_id || receipt.input_hash !== taskHash(task, st, c, base, extra)) throw Error('Receipt does not match current task/build/inputs');
  if (receipt.ok !== true || !Array.isArray(receipt.pending) || (!allowPending && receipt.pending.length)) throw Error('Task still has unresolved work');
  if (!String(receipt.summary || '').trim() || !Array.isArray(receipt.files) || !receipt.files.length) throw Error('Completion requires summary and immutable evidence files');
  for (const f of receipt.files) if (fileEvidence(base, f.path).sha256 !== f.sha256) throw Error('Evidence changed: ' + f.path);
  if (task.id === 'approval' && !String(receipt.authorization_ref || '').trim()) throw Error('Approval must refer to actual user authorization, not a technical token');
  if (task.effect === 'write') {
    if (!receipt.authorization_ref || !Array.isArray(receipt.operations)) throw Error('Writes require authorization reference and operation readbacks');
    if (!receipt.operations.length && !receipt.noop_reason) throw Error('Empty write receipt requires live no-op explanation');
    for (const op of receipt.operations) {
      if (!op.resource || !op.id || !op.before_sha256 || !op.after_sha256 || op.readback_ok !== true) throw Error('Incomplete write readback; include resource/id/before/after');
    }
  }
  return { status: 'done', input_hash: receipt.input_hash, receipt_hash: digest(receipt), files: receipt.files, receipt, finishedAt: new Date().toISOString() };
}
function stageView(st, tasks) {
  return Object.fromEntries(STAGES.map(stage => {
    const list = tasks.filter(t => t.stage === stage);
    return [stage, { done: list.every(t => terminal(st.tasks[t.id])), available: list.every(t => available(st.tasks[t.id])), tasks: list.map(t => ({ id: t.id, status: st.tasks[t.id]?.status || 'pending' })) }];
  }));
}
function withLock(dir, fn) {
  fs.mkdirSync(dir, { recursive: true });
  const lock = path.join(dir, 'workflow.lock');
  let fd;
  try { fd = fs.openSync(lock, 'wx'); } catch (e) { if (e.code === 'EEXIST') throw Error('Workflow is locked. Confirm old process stopped before removing only workflow.lock'); throw e; }
  fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, at: new Date().toISOString() }));
  return Promise.resolve().then(fn).finally(() => { fs.closeSync(fd); fs.unlinkSync(lock); });
}
module.exports = { STAGES, MODULES, digest, readJson, siteKey, validateContext, topoOrder, applicable, terminal, available, fileEvidence, containedFile, initialState, assertState, taskHash, invalidate, reconcileState, depsDone, validateReceipt, stageView, withLock };
