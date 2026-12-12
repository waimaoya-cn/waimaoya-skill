'use strict';
// Read-only acceptance aggregation; does not require its own stage-6 completion.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const runtime = require('../base/runtime-context');
const W = require('./workflow-state');
const ROOT = path.resolve(__dirname, '..', '..');
function gatePlan(c, themeId, pending = []) {
  const has = m => c.modules.includes(m), plan = [];
  const add = (name, script, args = []) => plan.push([name, script, args]);
  if (has('research')) add('research-ready', 'builder/check-research-ready.js');
  if (has('catalog') || has('attributes')) {
    add('product-coverage', 'builder/check-product-coverage.js');
  }
  if (has('attributes')) {
    add('attribute-policy', 'theme/check-attribute-policy.js', has('theme') ? [themeId] : ['--scope=data']);
    add('translations', 'builder/check-translations.js');
  }
  if (has('catalog') || has('pages')) add('data', 'builder/check-stage-data.js');
  if (has('catalog') || has('pages') || has('theme')) add('validate-links', 'builder/validate-links.js');
  if (has('pages')) add('content-strategy', 'builder/check-content-strategy.js', [...(themeId ? [themeId] : []), ...(c.mode === 'full' ? [] : ['--blog-scope=manifest']), ...(pending.length ? ['--phase=available'] : [])]);
  if (has('theme')) {
    for (const [name, file] of [
      ['collection-layout','check-collection-layout.js'], ['menu-binding','check-menu-binding.js'],
      ['image-spec','check-image-spec.js'], ['section-schema','check-section-schema.js'],
      ['home-selectors','check-home-selectors.js'], ['image-variety','check-image-variety.js'],
      ['rendered-layout','check-rendered-layout.js']
    ]) add(name, 'theme/' + file, [themeId]);
  }
  if (has('seo')) add('public-seo', 'builder/verify-site.js');
  if (has('theme') || has('pages') || has('seo')) add('delivery-review', 'builder/check-delivery-review.js');
  // Skill installation checks belong to release/maintenance, not each shop build.
  return plan;
}
function run(name, script, args) {
  const result = spawnSync(process.execPath, [path.join(ROOT, 'scripts', script), ...args], {
    cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: 600000, maxBuffer: 8 * 1024 * 1024
  });
  return { name, ok: result.status === 0 && !result.error, exitCode: result.status, detail: String(result.error?.message || result.stdout || result.stderr || '').slice(-4000) };
}
function main() {
  const args = process.argv.slice(2);
  if (args.some(a => a.startsWith('--skip-gates'))) throw Error('Skipping gates cannot produce acceptance. Declare authorized module scope before the build.');
  if (args.includes('--dry-run') || args.includes('--help')) {
    console.log('Read-only scoped gates from build-context.json; no --skip-gates. Optional theme_id must match target-theme.json. Stage 6 does not depend on itself.'); return;
  }
  const base = runtime.tempPath('site-builder'), c = W.readJson(path.join(base, 'build-context.json'));
  const st = W.readJson(path.join(base, 'task-state.json')), tasks = W.readJson(path.join(__dirname, 'build-tasks.json')).tasks;
  W.reconcileState(st, tasks, c, base, st.task_args || c.task_args || {});
  const config = require('../base/site-config').getCurrentConfig();
  if (!config || W.siteKey(config.url) !== W.siteKey(c.shop_url)) throw Error('Bound shop differs from build');
  const missing = tasks.filter(t => t.stage !== '6' && !W.available(st.tasks[t.id])).map(t => t.id);
  if (missing.length) throw Error('Earlier applicable tasks incomplete/stale: ' + missing.join(','));
  for (const [needed, file] of [[c.modules.includes('pages'), 'page-plan.json'], [c.modules.includes('catalog') || c.modules.includes('pages'), 'stage-data-manifest.json']]) {
    if (!needed) continue;
    const manifest = W.readJson(path.join(base, file));
    if (manifest.build_id !== c.build_id || manifest.language !== c.language) throw Error('Mismatched build/language in ' + file);
  }
  let themeId = (args.find(a => !a.startsWith('--')) || '').trim();
  if (c.modules.includes('theme')) {
    const target = W.readJson(path.join(base, 'target-theme.json'));
    if (target.build_id !== c.build_id || !/^[1-9]\d*$/.test(String(target.theme_id))) throw Error('Missing/mismatched target theme');
    if (themeId && themeId !== String(target.theme_id)) throw Error('Do not validate a different/old theme');
    themeId = String(target.theme_id);
  }
  const pending = require('./delivery-policy').pendingBusiness(st);
  const gates = gatePlan(c, themeId, pending).map(([name, script, flags]) => run(name, script, flags));
  const ok = gates.every(g => g.ok);
  const report = { build_id: c.build_id, context_hash: st.context_hash, checkedAt: new Date().toISOString(), modules: c.modules, exclusions: c.exclusions || {}, themeId, gates, ok, scopeReady: ok && !pending.length, availableWorkReady: ok, pendingBusiness: pending, siteReady: false, publishReady: false, note: 'Mechanical checks only. Acceptance still requires host visual/interactive review and business gaps; publishing is separate authorization.' };
  runtime.atomicWriteJson(path.join(base, 'build-gates-report.json'), report);
  console.log(JSON.stringify(report, null, 2)); process.exitCode = ok ? 0 : 2;
}
module.exports = { gatePlan };
if (require.main === module) { try { main(); } catch (e) { console.error(e.message); process.exitCode = 2; } }
