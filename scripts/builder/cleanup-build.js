'use strict';
// Deliberately conservative: checkpoint/evidence loss costs more than temp storage.
const fs = require('fs');
const path = require('path');
const runtime = require('../base/runtime-context');
const W = require('./workflow-state');
function main() {
  const args = process.argv.slice(2);
  if (args.includes('--dry-run') || args.includes('--help')) {
    console.log('No automatic deletion. All build evidence stays in temp and is excluded from ZIP. --auto only verifies acceptance and retains files. Archive explicitly with reset-build-context --new-build --reason=...');
    return;
  }
  if (!args.includes('--auto')) throw Error('Use --dry-run or --auto (non-destructive compatibility mode)');
  const base = runtime.tempPath('site-builder'), c = W.readJson(path.join(base, 'build-context.json'));
  const st = W.readJson(path.join(base, 'task-state.json')), tasks = W.readJson(path.join(__dirname, 'build-tasks.json')).tasks;
  W.reconcileState(st, tasks, c, base, st.task_args || c.task_args || {});
  if (!tasks.every(t => W.terminal(st.tasks[t.id]))) throw Error('Build pending/failed/stale; keep all artifacts for resumption');
  console.log(JSON.stringify({ ok: true, deleted: [], retained: base, note: 'Evidence retained for recheck/resume. Publishing is not implied. No ZIP created.' }, null, 2));
}
if (require.main === module) { try { main(); } catch (e) { console.error(e.message); process.exitCode = 2; } }
