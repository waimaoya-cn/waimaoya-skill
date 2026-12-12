#!/usr/bin/env node
/**
 * GEO 工作流-Workflow Engine（复用智能建站 workflow-runner 模式，路径独立）
 * 读取 scripts/geo/build-tasks-geo.json 任务注册表，按依赖拓扑 + 并发组调度：
 *   - mode=auto 任务自动执行（spawn node，超时 kill、失败重试、错误记录）
 *   - mode=manual 任务打印指引，等待 Agent 用 --mark <id> done 标记
 * 状态写入 temp/geo-workflow/task-state.json（deps/status/retries/input/output/error）
 * ⛔ 二段式确认硬门禁：写任务（stage>=3）启动/标记前必须存在通过校验的 geo-confirm.json（scope/title_level/body_level/meta_level/handle_choice 默认 sync/concurrency/enable_geo/research_budget/user_confirmed=true），缺失/无效 exit 3 拒绝
 * 用法:
 *   node scripts/geo/geo-runner.js --reset（归档 temp/geo-workflow 全部旧产物并清空任务状态，从零开始）
 *   node scripts/geo/geo-runner.js --dry-run
 *   node scripts/geo/geo-runner.js [--from=<task_id>] [--retries=N] [--concurrency=<group>=<n>] [--task-args "<id>=<args>"]
 *   node scripts/geo/geo-runner.js --mark <task_id> <status> [--output=<desc>]
 */
'use strict';
const path = require('path');
const fs = require('fs');
const runtime = require('../base/runtime-context');
const contract = require('./workflow-contract');
const { spawnCommand, parseCommandLine } = require('../base/process-runner');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TASKS_FILE = path.join(__dirname, 'build-tasks-geo.json');
const NO_WRITE_MODE = process.argv.includes('--dry-run') || process.argv.includes('--help') || process.argv.includes('-h');
const TEMP_DIR = NO_WRITE_MODE
  ? path.join(runtime.assertExternalTemp(runtime.configuredTempRoot() || runtime.EXTERNAL_TEMP_ROOT), 'sessions', runtime.getSessionContext().id, 'geo-workflow')
  : runtime.tempPath('geo-workflow');
const STATE_FILE = path.join(TEMP_DIR, 'task-state.json');

function loadTasks() { return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf8').replace(/^\uFEFF/, '')); }
function loadState() {
  if (!fs.existsSync(STATE_FILE)) return { tasks: {}, updatedAt: null };
  const state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  if (!state.tasks || typeof state.tasks !== 'object' || Array.isArray(state.tasks)) throw new Error('GEO state 损坏，保留现场，不自动清空');
  return state;
}
function saveState(st) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  st.updatedAt = new Date().toISOString();
  runtime.atomicWriteJson(STATE_FILE, st);
}
function statusOf(st, id) { const t = st.tasks[id]; return t ? t.status : 'pending'; }

const CONFIRM_TASK = 'geo-confirm';
const GATED_STAGES = new Set(['3', '3.5', '4', '4.5', '5', '5.5', '5.7', '5.8', '5.9', '6']);
const OPTIMIZE_TASKS = new Set(['optimize-write', 'score-gate', 'optimize-apply']);

function loadConfirm() {
  const p = path.join(TEMP_DIR, 'geo-confirm.json');
  if (!fs.existsSync(p)) return null;
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; }
}
function confirmValid(c) { return contract.valid(c); }
function confirmCovers(c, ids) {
  if (!c || typeof c !== 'object') return false;
  if (c.scope === 'all' || c.scope === 'products') return true;
  if (c.scope === 'custom') {
    const confirmed = new Set((c.product_ids || []).map(String));
    return ids.every(id => confirmed.has(String(id)));
  }
  return false;
}

function optimizationRequested(c) {
  if (!confirmValid(c)) return true;
  if ([c.title_level, c.body_level, c.meta_level].every(v => [1, 2, 3, 4, 5].includes(Number(v)))) {
    return [c.title_level, c.body_level, c.meta_level].some(v => Number(v) > 1);
  }
  if (c.field_levels && typeof c.field_levels === 'object') return Object.values(c.field_levels).some(v => Number(v) > 1);
  return Number(c.product_optimization_level || 1) > 1;
}

function confirmGateOk() {
  const c = loadConfirm();
  try { contract.assertBound(c); } catch (_) {
    console.error('⛔ 二段式确认硬门禁未通过：geo-confirm.json 缺失或字段不完整（需 scope/title_level/body_level/meta_level/concurrency/enable_geo/research_budget，且 user_confirmed=true；handle_choice 默认 sync，填写须为 sync|keep）。先展示确认单并等待用户逐项确认。');
    return false;
  }
  return true;
}
function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

function runCommand(cmdLine, extraArgs, timeoutMs) {
  cmdLine = String(cmdLine || '').split('（')[0].trim();
  return new Promise((resolve) => {
    let child;
    try {
      child = spawnCommand(cmdLine, extraArgs, { cwd: SKILL_ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (error) {
      resolve({ code: -1, err: String(error.message || error) });
      return;
    }
    let out = '', err = '';
    child.stdout.on('data', d => { out = (out + d).slice(-8000); });
    child.stderr.on('data', d => { err = (err + d).slice(-8000); });
    const timer = timeoutMs ? setTimeout(() => { try { child.kill('SIGKILL'); } catch {} }, timeoutMs) : null;
    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      resolve({ code: code == null ? -1 : code, out: out.slice(-2000), err: err.slice(-2000) });
    });
    child.on('error', e => { if (timer) clearTimeout(timer); resolve({ code: -1, err: String(e.message || e) }); });
  });
}

const topoOrder = contract.topoOrder;

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log('用法:');
    console.log('  node scripts/geo/geo-runner.js --scope=full          # 全站首次/全量（等价 --reset：归档旧产物+清空状态）');
    console.log('  node scripts/geo/geo-runner.js --scope=incremental [--ids=1,2]  # 新增/修改商品（差异检测或显式 ids，不 reset）');
    console.log('  node scripts/geo/geo-runner.js --scope=repair [--ids=1,2]       # 失败重试（geo-processed 中 failed，不 reset）');
    console.log('  node scripts/geo/geo-runner.js --reset          # 等价 --scope=full（保留兼容）');
    console.log('  node scripts/geo/geo-runner.js --dry-run        # 仅打印任务拓扑与 scope，不执行');
    console.log('  node scripts/geo/geo-runner.js [--from=<task_id>] [--retries=N] [--concurrency=<group>=<n>] [--task-args <id>=<args>]');
    console.log('  node scripts/geo/geo-runner.js --mark <task_id> <status> [--output=<desc>]');
    console.log('  node scripts/geo/geo-runner.js --audit        # skill 独立审计（度量/回归基线，不改 verify）');
    console.log('⚠️ 无参数执行会按任务依赖自动开始工作流；请确认当前会话已有明确 GEO 指令再运行。');
    process.exit(0);
  }
  if (args.includes('--audit')) {
    const audit = await runCommand('node scripts/geo/geo-skill-audit.js', [], 300000);
    console.log(audit.out || audit.err || 'audit produced no output');
    process.exit(audit.code === 0 ? 0 : 1);
  }
  if (!args.includes('--dry-run')) {
    const lock = runtime.tempPath('geo-runner.lock');
    let fd;
    try { fd = fs.openSync(lock, 'wx', 0o600); }
    catch (e) { throw new Error('GEO runner 已占用或有残留锁；核对进程是否结束后再清理 ' + lock); }
    fs.writeFileSync(fd, JSON.stringify({pid:process.pid,at:new Date().toISOString()}));
    process.once('exit', () => { try {fs.closeSync(fd);fs.unlinkSync(lock);} catch (_) {} });
  }
  const registry = loadTasks();
  const tasks = registry.tasks;
  topoOrder(tasks);
  const byId = Object.fromEntries(tasks.map(t => [t.id, t]));
  const groupCaps = Object.assign({}, registry.groups);
  const dryRun = args.includes('--dry-run');
  const from = getArg(args, 'from', '');
  const retriesOverrideRaw = parseInt(getArg(args, 'retries', ''), 10);
  const retriesOverride = Number.isNaN(retriesOverrideRaw) ? null : retriesOverrideRaw;
  const markIdx = args.indexOf('--mark');
  const taskArgs = [];
  for (const a of args) if (a.startsWith('--task-args=')) taskArgs.push(a.split('=').slice(1).join('='));
  for (const a of args) if (a.startsWith('--concurrency=')) {
    const v = a.split('=').slice(1).join('=');
    const m = v.split('=');
    if (m.length === 2) groupCaps[m[0]] = parseInt(m[1], 10) || groupCaps[m[0]];
  }
  let st;
  const scope = args.includes('--reset') ? 'full' : getArg(args, 'scope', 'resume');
  const idsArg = getArg(args, 'ids', '');
  const explicitIds = idsArg ? idsArg.split(',').map(x => Number(x.trim())) : [];
  if (explicitIds.some(id=>!Number.isSafeInteger(id)||id<=0)) throw new Error('--ids 只能为正整数');
  if (!['full','incremental','repair','resume'].includes(scope)) throw new Error('未知 scope: '+scope);
  if (from && !byId[from]) throw new Error('未知 --from 任务: '+from);
  if (retriesOverride !== null && (!Number.isSafeInteger(retriesOverride) || retriesOverride<0 || retriesOverride>3)) throw new Error('--retries 必须为 0–3');

  // Dry-run is strictly read-only, including when combined with --scope=full/--reset.
  // Keep it ahead of every state-changing scope/mark branch so an Agent can safely
  // inspect the exact topology and scope on any platform without archiving temp data.
  if (dryRun) {
    let order;
    try { order = topoOrder(tasks); } catch (e) { console.error(e.message); process.exit(1); }
    console.log('GEO scope: ' + scope + (explicitIds.length ? ' ids=[' + explicitIds.join(',') + ']' : ''));
    console.log('GEO 工作流任务拓扑（dry-run）:');
    for (const id of order) {
      const t = byId[id];
      console.log(`  [${t.stage}] ${id} (${t.mode}) deps=[${(t.deps || []).join(',')}] → ${t.output}`);
    }
    process.exit(0);
  }

  if (scope === 'full') {
    const ts = new Date().toISOString().replace(/[:.]/g, '-');
    const archive = path.join(TEMP_DIR, '..', 'geo-workflow-archive-' + ts);
    if (fs.existsSync(TEMP_DIR)) fs.renameSync(TEMP_DIR, archive);
    fs.mkdirSync(TEMP_DIR, { recursive: true });
    const empty = { tasks: {}, updatedAt: null };
    saveState(empty);
    console.log('⛔ GEO 工作流已重置（scope=full，从零开始）：旧产物归档至 ' + archive + '，任务状态已清空，禁止沿用旧结论/旧调研。');
    process.exit(0);
  }
  st = contract.assertState(loadState());
  if (markIdx < 0 && Object.values(st.tasks).some(t=>t.status==='running')) throw new Error('存在中断的 running 任务；先核对线上结果，再 --mark 该任务 failed（允许重新运行）或以证据标记完成');
  if (markIdx >= 0) {
    const id = args[markIdx + 1];
    const status = args[markIdx + 2] || 'done';
    if (!byId[id]) { console.error('未知任务: ' + id); process.exit(1); }
    if (!['done','success','failed','pending'].includes(status)) throw new Error('不允许的任务状态: '+status);
    if (['done','success'].includes(status) && !contract.depsDone(byId[id],st)) throw new Error('任务依赖尚未完成: '+id);
    // 二段式确认硬门禁
    if (status === 'done' || status === 'success') {
      if (id === CONFIRM_TASK) {
        if (!confirmGateOk()) { console.error('⛔ geo-confirm 标记被拒绝：确认文件缺失/无效'); process.exit(3); }
      } else if (GATED_STAGES.has(String(byId[id].stage))) {
        const cfState = (st.tasks[CONFIRM_TASK] || {}).status || 'pending';
        if (cfState !== 'done' && cfState !== 'success') { console.error('⛔ 写任务 ' + id + ' 被拒绝：geo-confirm 任务未确认（二段式确认硬门禁）'); process.exit(3); }
        if (!confirmGateOk()) { console.error('⛔ 写任务 ' + id + ' 被拒绝：geo-confirm.json 缺失/无效'); process.exit(3); }
      }
    }
    if (id === 'score-gate' && (status === 'done' || status === 'success')) {
      const aiGate = await runCommand('node scripts/geo/check-ai-score.js', [], 30000);
      if (aiGate.code !== 0) { console.error('⛔ score-gate 标记被拒绝：AI 评分报告缺失/不达标（rules R15，质量评分必须由 AI 完成）'); process.exit(3); }
    }
    const t0 = st.tasks[id] && st.tasks[id].startedAt ? new Date(st.tasks[id].startedAt).getTime() : 0;
    const budgetMs = byId[id].timeoutMs || 0;
    if (status === 'done' && budgetMs > 0 && t0 && (Date.now() - t0) > budgetMs) {
      st.tasks[id].timedOut = true;
      st.tasks[id].output = (st.tasks[id].output || '') + ' | 超时降级（预算 ' + Math.round(budgetMs / 60000) + ' 分钟）';
      console.log('  ⚠️ 该任务超过时间预算（' + Math.round(budgetMs / 60000) + ' 分钟），已自动按降级处理: ' + id);
    }
    st.tasks[id] = Object.assign({}, st.tasks[id], { status, markedAt: new Date().toISOString() });
    if (['pending','failed'].includes(status)) contract.invalidateDescendants(tasks,st,id);
    const oi = args.findIndex(a => a.startsWith('--output='));
    if (oi >= 0) st.tasks[id].output = args[oi].split('=').slice(1).join('=');
    saveState(st);
    console.log('已标记 ' + id + ' -> ' + status);
    process.exit(0);
  }

  let order;
  try { order = topoOrder(tasks); } catch (e) { console.error(e.message); process.exit(1); }

  if (scope === 'incremental' || scope === 'repair') {
    if (!fs.existsSync(path.join(TEMP_DIR, 'products-array.json'))) {
      console.error('⛔ ' + scope + ' 需要本轮工作区产物（products-array.json / geo-tasks.json 等），请先 --scope=full 或 --reset');
      process.exit(2);
    }
    const diffArgs = ['--list', '--scope=' + scope];
    if (explicitIds.length) diffArgs.push('--ids=' + explicitIds.join(','));
    const diff = await runCommand('node scripts/geo/geo-diff.js', diffArgs, 30000);
    let targetIds = [];
    try { targetIds = JSON.parse(fs.readFileSync(path.join(TEMP_DIR, 'geo-target-ids.json'), 'utf8')); } catch (e) {}
    if (diff.code !== 0) { console.error('⛔ geo-diff 失败: ' + (diff.err || diff.out)); process.exit(2); }
    if (!targetIds.length) { console.log('ℹ️ ' + scope + '：无变更/待修复商品，无需处理'); process.exit(0); }
    const c = loadConfirm();
    if (!confirmCovers(c, targetIds)) {
      console.error('⛔ ' + scope + ' 范围未被已确认范围覆盖（target=' + targetIds.length + '），请先更新 geo-confirm.json（node scripts/geo/geo-confirm.js --make --data=<answers.json>）');
      process.exit(3);
    }
    contract.assertBound(c);
    // New incremental work invalidates downstream success; resume does not.
    for (const task of tasks) if (task.id !== CONFIRM_TASK && task.id !== 'geo-preflight') delete st.tasks[task.id];
    st.scope = scope; st.targetIds = targetIds; st.targetUpdatedAt = new Date().toISOString();
    saveState(st);
    console.log('🔄 ' + scope + ' 目标商品 ' + targetIds.length + ' 个: ' + targetIds.slice(0, 30).join(',') + (targetIds.length > 30 ? ' …' : ''));
  }

  console.log('GEO 工作流开始（scope=' + scope + (from ? ', from=' + from : '') + '）...');
  // 简单串行拓扑执行：同一时刻只跑一个任务（GEO 流程为 AI 驱动，天然串行；并发组约束为脚本任务预留）
  let started = from ? false : true;
  for (const id of order) {
    const t = byId[id];
    if (from && id === from) started = true;
    if (!started) continue;
    const stt = st.tasks[id] || {};
    const stStatus = stt.status || 'pending';
    if (stStatus === 'done' || stStatus === 'success') { console.log('  ⏭ 跳过（已完成）: ' + id); continue; }
    const rawConfirm = loadConfirm();
    const currentConfirm = confirmValid(rawConfirm) ? contract.executionScope(rawConfirm,st) : rawConfirm;
    if (confirmValid(currentConfirm)) contract.assertBound(currentConfirm);
    if (confirmValid(currentConfirm) && (contract.taskExcluded(id,currentConfirm) || (OPTIMIZE_TASKS.has(id) && !optimizationRequested(currentConfirm)))) {
      if (!contract.depsDone(t, st)) { console.log('  依赖未完成: '+id); continue; }
      st.tasks[id] = Object.assign({}, stt, { status: 'success', skipped: contract.taskExcluded(id,currentConfirm) ? 'outside-confirmed-scope' : 'protected-fields-level-1', output: '按已确认实体范围或等级 1 保护跳过，未执行写入' });
      saveState(st);
      console.log('  ⏭ 等级 1 保护跳过商品优化: ' + id);
      continue;
    }
    if (stStatus === 'running') { console.log('  ⏸ 待续: ' + id); continue; }
    if (stStatus === 'failed') throw new Error('失败任务不自动重放: '+id+'；核对结果后显式 --mark '+id+' pending 再续跑');
    if (stStatus === 'needs-reconciliation') throw new Error('上游改变后的写任务需先回读核对: '+id);
    const depsOk = (t.deps || []).every(d => (st.tasks[d] || {}).status === 'done' || (st.tasks[d] || {}).status === 'success');
    if (!depsOk) { console.log('  ⏳ 依赖未完成: ' + id); continue; }
    if (id === 'research' && ['incremental','repair'].includes(st.scope) && fs.existsSync(path.join(TEMP_DIR, 'category-knowledge.json')) && fs.existsSync(path.join(TEMP_DIR, 'research-report.json'))) {
      st.tasks[id] = Object.assign({}, stt, { status: 'success', skipped: 'scope-conditional', output: '本轮 category-knowledge.json 已存在，' + scope + ' 跳过调研' });
      saveState(st);
      console.log('  ⏭ scope 条件跳过（本轮知识库已存在）: ' + id);
      continue;
    }
    // ⛔ 二段式确认硬门禁：写任务执行前校验确认文件
    if (GATED_STAGES.has(String(t.stage))) {
      if (!confirmGateOk()) {
        st.tasks[id] = Object.assign({}, stt, { status: 'blocked', startedAt: new Date().toISOString(), error: '等待二段式确认（geo-confirm.json 缺失/无效）' });
        saveState(st);
        console.error('⛔ 阻塞（等待二段式确认）: ' + id);
        process.exit(3);
      }
    }
    if (t.mode === 'manual') {
      console.log('\n  🤖 [manual] ' + id + ': ' + t.command);
      if (t.timeoutMs > 0) console.log('    ⏱ 时间预算 ' + Math.round(t.timeoutMs / 60000) + ' 分钟（超时标记将自动降级）');
      st.tasks[id] = Object.assign({}, stt, { status: 'waiting', startedAt: new Date().toISOString() });
      saveState(st);
      continue;
    }
    // auto
    console.log('\n  ⚙️ [auto] ' + id + ': ' + t.command);
    st.tasks[id] = Object.assign({}, stt, { status: 'running', startedAt: new Date().toISOString() });
    saveState(st);
    const extra = taskArgs.filter(a => a.startsWith(id + '=')).map(a => a.split('=').slice(1).join('=')).flatMap(parseCommandLine);
    // Only explicitly read-only tasks may be retried by the engine.
    const retries = t.retrySafe === true ? (retriesOverride != null ? retriesOverride : (t.retries || 0)) : 0;
    let ok = false;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const r = await runCommand(t.command, extra, t.timeoutMs || 60000);
      if (r.code === 0) { console.log('    ✅ ' + id + ' (attempt ' + (attempt + 1) + ')'); ok = true; break; }
      console.log('    ❌ ' + id + ' attempt ' + (attempt + 1) + ' code=' + r.code + ' err=' + (r.err || r.out).slice(0, 300));
    }
    st.tasks[id] = Object.assign({}, st.tasks[id], { status: ok ? 'success' : 'failed', finishedAt: new Date().toISOString(), error: ok ? '' : ('failed after retries') });
    saveState(st);
    if (!ok) { console.error('任务失败并停止: ' + id); process.exit(2); }
  }
  console.log('GEO 工作流执行结束（manual 任务等待 --mark 标记，见上方指引）。');
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });

module.exports = { confirmValid, optimizationRequested, runCommand, topoOrder };
