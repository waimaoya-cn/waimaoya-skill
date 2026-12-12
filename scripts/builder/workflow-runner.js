'use strict';
require('../base/legacy-compat').importLegacyEnvironment();

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const runtime = require('../base/runtime-context');
const { spawnCommand, parseCommandLine } = require('../base/process-runner');
const W = require('./workflow-state');
const D = require('./delivery-policy');
const ROOT = path.resolve(__dirname, '..', '..');
const registry = () => W.readJson(path.join(__dirname, 'build-tasks.json'));
const arg = (args, name, fallback = '') => {
  const i = args.indexOf('--' + name);
  const eq = args.find(x => x.startsWith('--' + name + '='));
  return eq ? eq.slice(name.length + 3) : i >= 0 ? args[i + 1] : fallback;
};
function assertBound(c) {
  const config = require('../base/site-config').getCurrentConfig();
  if (!config || W.siteKey(config.url) !== W.siteKey(c.shop_url)) throw Error('Current session shop does not match build-context; do not auto-switch shops');
}
function ownerFile(c) {
  // One cooperating writer per shop across sessions using the same temp base.
  const dir = path.resolve(runtime.getTempRoot(), '..', '..', '_site-builder-locks');
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, W.digest(W.siteKey(c.shop_url)) + '.json');
}
function claim(c, id) {
  const file = ownerFile(c), owner = { build_id: c.build_id, session: runtime.getSessionContext().id, task: id };
  if (fs.existsSync(file)) {
    const old = W.readJson(file);
    if (JSON.stringify(old) !== JSON.stringify(owner)) throw Error('Shop write claimed by another task/session. Reconcile it before taking over.');
    return;
  }
  fs.writeFileSync(file, JSON.stringify(owner), { flag: 'wx', mode: 0o600 });
}
function release(c, id) {
  const file = ownerFile(c);
  if (!fs.existsSync(file)) return;
  const owner = W.readJson(file);
  if (owner.build_id === c.build_id && owner.session === runtime.getSessionContext().id && owner.task === id) fs.unlinkSync(file);
}
function runCommand(command, extra, timeoutMs, cwd) {
  return new Promise(resolve => {
    let child, timer, timedOut = false, settled = false, out = '', err = '';
    const finish = r => { if (!settled) { settled = true; clearTimeout(timer); resolve(r); } };
    try { child = spawnCommand(command, extra, { cwd, stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32' }); }
    catch (e) { finish({ code: -1, err: e.message }); return; }
    child.stdout.on('data', d => { out = (out + d).slice(-16000); });
    child.stderr.on('data', d => { err = (err + d).slice(-8000); });
    timer = setTimeout(() => {
      timedOut = true;
      try {
        if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 10000 });
        else process.kill(-child.pid, 'SIGKILL');
      } catch (_) { try { child.kill(); } catch (_) {} }
    }, timeoutMs || 180000);
    child.once('error', e => finish({ code: -1, err: e.message }));
    child.once('close', code => finish({ code: timedOut ? -1 : code, out, err, timedOut }));
  });
}
function checkpoint(base, task, result) {
  const files = [];
  // Immutable checkpoint copies are runtime evidence, not development Skill copies.
  for (const relative of task.outputs || []) {
    const source = W.containedFile(base, relative), data = fs.readFileSync(source);
    const dest = path.join('checkpoints', task.id, W.digest(data) + '-' + path.basename(source));
    runtime.atomicWriteFile(path.join(base, dest), data);
    files.push(W.fileEvidence(base, dest));
  }
  const log = path.join('checkpoints', task.id, W.digest(result) + '-result.json');
  runtime.atomicWriteJson(path.join(base, log), result);
  files.push(W.fileEvidence(base, log));
  return files;
}
async function drive(st, tasks, c, base, execute, save, options = {}) {
  const order = W.topoOrder(tasks), byId = Object.fromEntries(tasks.map(t => [t.id, t]));
  while (true) {
    const ready = order.map(id => byId[id]).filter(t => st.tasks[t.id]?.status === 'pending' && W.depsDone(t, st));
    for (const t of ready.filter(t => t.mode === 'manual')) st.tasks[t.id] = { status: 'manual-pending', input_hash: W.taskHash(t, st, c, base, options.taskArgs?.[t.id] || []) };
    const auto = ready.filter(t => t.mode === 'auto');
    save(st);
    if (!auto.length) break;
    // Registry tasks sharing mutable outputs are deliberately serialized here.
    // Parallelism belongs inside isolated collection/page workers, not whole-stage writers.
    for (const t of auto) {
      const extra = options.taskArgs?.[t.id] || [];
      const inputHash = W.taskHash(t, st, c, base, extra);
      const retries = Number.isInteger(options.retries) ? options.retries : t.retries || 0;
      let result;
      for (let attempt = 0; attempt <= retries; attempt++) {
        st.tasks[t.id] = { status: 'running', input_hash: inputHash, attempt, startedAt: new Date().toISOString() }; save(st);
        result = await execute(t, extra);
        if (result.code === 0 || result.timedOut || /10000014|10000025|NEED_CONFIRM/.test((result.err || '') + (result.out || ''))) break;
      }
      if (result.code === 0) {
        const files = checkpoint(base, t, result);
        st.tasks[t.id] = { status: 'success', input_hash: inputHash, files, receipt_hash: W.digest({ inputHash, files }), finishedAt: new Date().toISOString() };
      } else st.tasks[t.id] = { ...st.tasks[t.id], status: result.timedOut ? 'blocked' : 'failed', error: String(result.err || result.out || 'command failed').slice(-2000) };
      save(st);
    }
  }
  return Object.values(st.tasks).every(W.terminal) ? 0 : Object.values(st.tasks).every(W.available) ? 3 : Object.values(st.tasks).some(t => t.status === 'failed') ? 1 : 2;
}
async function main() {
  const args = process.argv.slice(2), reg = registry(), tasks = reg.tasks, order = W.topoOrder(tasks);
  // No runtime directory creation, config access, state writes, or --mark in dry-run.
  if (args.includes('--dry-run') || args.includes('--help')) {
    console.log(JSON.stringify({ version: reg.version, tasks: order.map(id => tasks.find(t => t.id === id)), note: 'Use --init=<context.json>, --status, --begin=<manual-task>, --mark <task> done --receipt=<file>. No auto publish/reset/cleanup.' }, null, 2));
    return 0;
  }
  const base = runtime.tempPath('site-builder'), contextFile = path.join(base, 'build-context.json'), stateFile = path.join(base, 'task-state.json');
  return W.withLock(base, async () => {
    const init = arg(args, 'init');
    if (init) {
      const c = W.validateContext(W.readJson(init));
      if (fs.existsSync(stateFile)) {
        W.assertState(W.readJson(stateFile), c);
        console.log('Matching build already initialized; preserved checkpoints.'); return 0;
      }
      if (fs.existsSync(path.join(base, 'stage-state.json'))) throw Error('Legacy stages found: reconcile/archive; do not silently trust prior done flags');
      runtime.atomicWriteJson(contextFile, c); runtime.atomicWriteJson(stateFile, W.initialState(c));
      console.log('Initialized ' + c.build_id + ' (no shop changes)'); return 0;
    }
    const c = W.readJson(contextFile), st = W.readJson(stateFile);
    const taskArgs = Object.assign({}, c.task_args || {}, st.task_args || {});
    for (let i = 0; i < args.length; i++) {
      let value;
      if (args[i] === '--task-args') value = args[++i];
      else if (args[i].startsWith('--task-args=')) value = args[i].slice(12);
      if (value) {
        const split = value.indexOf('='), id = value.slice(0, split);
        if (split < 1 || !tasks.some(t => t.id === id)) throw Error('Invalid task-args task');
        taskArgs[id] = parseCommandLine(value.slice(split + 1));
      }
    }
    for (const [id, values] of Object.entries(taskArgs)) if (!tasks.some(t => t.id === id) || !Array.isArray(values) || values.some(v => typeof v !== 'string')) throw Error('task_args must map task IDs to argv arrays');
    W.reconcileState(st, tasks, c, base, taskArgs);
    st.task_args = taskArgs;
    const save = state => { state.updatedAt = new Date().toISOString(); runtime.atomicWriteJson(stateFile, state); };
    const inv = arg(args, 'invalidate'), from = arg(args, 'from');
    if (inv || from) {
      const id = inv || from, task = tasks.find(t => t.id === id);
      if (!task) throw Error('Unknown task: ' + id);
      if (from && !W.depsDone(task, st)) throw Error('--from cannot skip incomplete prerequisites');
      W.invalidate(st, tasks, id, inv ? 'Explicit selective invalidation' : 'Explicit retry from checkpoint'); save(st);
      console.log('Invalidated task and descendants; previous write results need reconciliation.');
      return 0;
    }
    const begin = arg(args, 'begin'), markIndex = args.indexOf('--mark');
    if (begin || markIndex >= 0) {
      const id = begin || args[markIndex + 1], task = tasks.find(t => t.id === id);
      if (!task || task.mode !== 'manual' || !W.applicable(task, c)) throw Error('Only applicable manual tasks can be begun/marked');
      if (!W.depsDone(task, st)) throw Error('Prerequisites incomplete: ' + id);
      if (begin) {
        if (W.terminal(st.tasks[id])) { console.log('Already complete; no replay. Invalidate explicitly if inputs changed.'); return 0; }
        if (task.effect === 'write') { assertBound(c); await D.assertDefaultLanguage(c, (...v) => require('../base/api-client').request(...v)); claim(c, id); }
        st.tasks[id] = { ...st.tasks[id], status: 'manual-pending', begun: true, input_hash: W.taskHash(task, st, c, base, taskArgs[id] || []) };
        save(st); console.log(JSON.stringify({ task: id, input_hash: st.tasks[id].input_hash, instruction: task.command, reconcileFirst: !!st.tasks[id].previous })); return 0;
      }
      const status = args[markIndex + 2];
      if (!['done', 'completed_with_gaps', 'waiting_for_data', 'blocked'].includes(status)) throw Error('Mark status must be done/completed_with_gaps/waiting_for_data/blocked; skipping is not completion');
      if (status === 'completed_with_gaps') {
        if (task.effect === 'write' && !st.tasks[id]?.begun) throw Error('Use --begin before recording a partial write');
        const receipt = W.readJson(arg(args, 'receipt'));
        D.validateBusinessGaps(receipt, task);
        const verified = W.validateReceipt(receipt, task, st, c, base, taskArgs[id] || [], true);
        if (task.effect === 'write') assertBound(c);
        st.tasks[id] = { ...verified, status, begun: false }; save(st);
        if (task.effect === 'write') release(c, id);
        console.log(JSON.stringify({ status, continue: true, pending: D.pendingBusiness(st), siteReady: false, next: 'Continue available downstream work; consolidate business questions at delivery.' }));
        return 3;
      }
      if (status !== 'done') {
        const reason = arg(args, 'reason');
        if (!reason) throw Error('Blocked/pending status requires --reason');
        const partialPath = arg(args, 'receipt');
        let partial = null;
        if (partialPath) partial = W.validateReceipt(W.readJson(partialPath), task, st, c, base, taskArgs[id] || [], true);
        st.tasks[id] = { ...st.tasks[id], status, reason, ...(partial ? { partial, begun: false } : {}) }; save(st);
        // Only a verified partial receipt releases ownership; an unknown write stays quarantined.
        if (partial && task.effect === 'write') release(c, id);
        return 2;
      }
      if (task.effect === 'write' && !st.tasks[id]?.begun) throw Error('Use --begin before writes or reconciliation');
      const receipt = W.readJson(arg(args, 'receipt'));
      st.tasks[id] = W.validateReceipt(receipt, task, st, c, base, taskArgs[id] || []);
      if (task.effect === 'write') assertBound(c);
      save(st);
      if (task.effect === 'write') release(c, id); console.log('Recorded verified task evidence: ' + id); return 0;
    }
    if (args.includes('--status')) {
      console.log(JSON.stringify({ build_id: c.build_id, mode: c.mode, stages: W.stageView(st, tasks), pendingBusiness: D.pendingBusiness(st), ready: tasks.filter(t => !W.terminal(st.tasks[t.id]) && W.depsDone(t, st)).map(t => ({ id: t.id, status: st.tasks[t.id].status, input_hash: W.taskHash(t, st, c, base, taskArgs[t.id] || []) })) }, null, 2)); return 0;
    }
    const retryRaw = arg(args, 'retries');
    const retries = retryRaw === '' ? undefined : Number(retryRaw);
    if (retries !== undefined && (!Number.isInteger(retries) || retries < 0 || retries > 3)) throw Error('retries must be an integer 0..3; only read tasks retry');
    assertBound(c);
    process.env.WAI_MAO_YA_ACTIVE_WORKFLOW = 'site-builder';
    const code = await drive(st, tasks, c, base, (t, extra) => runCommand(t.command, extra, t.timeoutMs, ROOT), save, { taskArgs, retries });
    console.log(JSON.stringify({ build_id: c.build_id, stages: W.stageView(st, tasks), note: 'Complete ready manual tasks using receipts; failed read tasks use --from; writes reconcile before retry. Publishing remains a separate user-authorized action.' }, null, 2));
    return code;
  });
}
module.exports = { drive, runCommand, checkpoint, main };
if (require.main === module) main().then(code => { process.exitCode = code; }).catch(e => { console.error('FATAL: ' + e.message); process.exitCode = 1; });
