'use strict';
// Compatibility command: archive a build, never delete an in-progress workspace.
const fs = require('fs');
const path = require('path');
const runtime = require('../base/runtime-context');
const W = require('./workflow-state');
function main() {
  const args = process.argv.slice(2);
  if (args.includes('--dry-run')) {
    console.log('No changes. Explicit --new-build --reason=<user-request-reference> archives the exact session site-builder folder; resume never calls reset.');
    return;
  }
  if (!args.includes('--new-build') || !args.some(a => a.startsWith('--reason=') && a.length > 9)) throw Error('Reset is not a resume step. Requires explicit new-build request and --reason.');
  const root = fs.realpathSync(runtime.getTempRoot()), source = path.join(root, 'site-builder');
  if (!fs.existsSync(source)) { console.log('No previous build to archive.'); return; }
  if (fs.realpathSync(source) !== source) throw Error('Refusing to archive a redirected workspace');
  if (fs.existsSync(path.join(source, 'workflow.lock'))) throw Error('Workflow lock present; do not move an active workspace');
  const stateFile = path.join(source, 'task-state.json');
  if (fs.existsSync(stateFile)) {
    const state = W.readJson(stateFile);
    if (Object.values(state.tasks || {}).some(r => r.begun || r.status === 'running' || r.status === 'needs-reconciliation')) throw Error('Reconcile outstanding writes before archiving');
  }
  const dir = path.join(root, '_site-builder-archives');
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, 'build-' + Date.now() + '-' + process.pid);
  for (const candidate of [source, target]) {
    const rel = path.relative(root, path.resolve(candidate));
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) throw Error('Archive target escapes session temp');
  }
  fs.renameSync(source, target);
  console.log(JSON.stringify({ archived: target, deleted: false, recoverable: true, note: 'Prior evidence preserved. Initialize a new build; do not auto-reuse prior approvals. Root temp/theme caches were not removed.' }, null, 2));
}
if (require.main === module) { try { main(); } catch (e) { console.error(e.message); process.exitCode = 2; } }
