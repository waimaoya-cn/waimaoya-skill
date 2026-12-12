'use strict';
// Immutable scoped snapshots. Rollback generates a reviewed plan, never blindly writes stale fields.
const fs = require('fs');
const path = require('path');
const runtime = require('../base/runtime-context');
const crypto = require('crypto');
const W = require('./workflow-state');
async function snapshot(c, base, themeId, label, request) {
  const files = [], errors = [], version = Date.now() + '-' + process.pid + '-' + crypto.randomBytes(6).toString('hex');
  const dir = path.join(base, 'versions', version);
  function save(name, data) {
    const file = path.join(dir, name);
    runtime.atomicWriteJson(file, data);
    files.push(W.fileEvidence(base, path.relative(base, file)));
  }
  async function read(method, url, body) {
    const r = await request(method, url, body);
    if (Number(r?.code) !== 200 || r.data == null) throw Error(url + ' failed: ' + r?.code);
    return r.data;
  }
  async function objects(name, apiName, method) {
    const all = [], seen = new Set();
    for (let page = 1; ; page++) {
      const d = await read(method, '/api/skill/' + apiName + '/list?pageNum=' + page + '&pageSize=100');
      if (!Array.isArray(d.list) || !Number.isFinite(Number(d.total))) throw Error('Incomplete ' + apiName + ' list');
      for (const row of d.list) {
        if (seen.has(Number(row.id))) throw Error('Repeated pagination: ' + apiName);
        seen.add(Number(row.id));
        const detail = await read(method, '/api/skill/' + apiName + '/info?id=' + row.id);
        if (Number(detail.id) !== Number(row.id)) throw Error('Wrong snapshot object ID');
        all.push(detail);
      }
      if (seen.size >= Number(d.total)) break;
      if (!d.list.length) throw Error('Truncated snapshot: ' + apiName);
    }
    save(name + '.json', all);
  }
  const work = [
    ['pages', () => objects('pages', 'page', 'POST')],
    ['collections', () => objects('collections', 'product-collection', 'GET')],
    ['menus', async () => {
      const data = await read('GET', '/api/skill/menu/list');
      const list = Array.isArray(data) ? data : data.list;
      if (!Array.isArray(list)) throw Error('Unexpected menu list');
      const menus = [];
      for (const row of list) menus.push(await read('GET', '/api/skill/menu/info?menu_id=' + row.id));
      save('menus.json', menus);
    }],
    ['basic-config', async () => save('basic-config.json', await read('GET', '/api/skill/system-setting/basic-get'))]
  ];
  if (themeId) work.push(['theme', async () => {
    const d = await read('GET', '/api/skill/theme-liquid/get-file-tree?theme_id=' + themeId);
    const tree = (d.tree || d).final_tree;
    if (!tree || !Object.keys(tree).length) throw Error('Empty theme snapshot');
    // Store version-specific files, not the shared latest _theme_snapshots directory.
    for (const [dir_name, names] of Object.entries(tree)) for (const file_name of names) {
      const result = await read('POST', '/api/skill/theme-liquid/get-file-content', { theme_id: Number(themeId), dir_name, file_name });
      const content = result.file_content?.content;
      if (typeof content !== 'string') throw Error('Missing theme file content');
      save('theme/' + W.digest([dir_name, file_name]) + '.json', { dir_name, file_name, content });
    }
  }]);
  for (const [name, fn] of work) try { await fn(); } catch (e) { errors.push({ name, error: e.message }); }
  const manifest = { version: 2, id: version, build_id: c.build_id, shop_url: W.siteKey(c.shop_url), theme_id: themeId || null, label, at: new Date().toISOString(), files, errors, complete: !errors.length, scope: 'pages, collections, menus, basic configuration, optional theme; product backups remain per-object' };
  runtime.atomicWriteJson(path.join(dir, 'manifest.json'), manifest);
  return { dir, manifest };
}
function loadVersion(base, id, c) {
  if (!/^[0-9]+-[0-9]+-[a-f0-9]{12}$/.test(id || '')) throw Error('Use an exact v2 snapshot id; legacy snapshots are not trusted for automatic restoration');
  const file = path.join(base, 'versions', id, 'manifest.json'), m = W.readJson(file);
  if (m.version !== 2 || !m.complete || m.build_id !== c.build_id || m.shop_url !== W.siteKey(c.shop_url)) throw Error('Incomplete or mismatched snapshot');
  for (const f of m.files) if (W.fileEvidence(base, f.path).sha256 !== f.sha256) throw Error('Snapshot evidence changed: ' + f.path);
  return m;
}
async function main() {
  const args = process.argv.slice(2), val = name => { const eq = args.find(a => a.startsWith('--' + name + '=')); const i = args.indexOf('--' + name); return eq ? eq.slice(name.length + 3) : i >= 0 ? args[i+1] : ''; };
  if (args.includes('--help') || args.includes('--dry-run')) { console.log('--snapshot <label> [--theme=id] | --rollback <exact-id> (plan only) | --diff <id1> <id2>'); return; }
  const base = runtime.tempPath('site-builder'), c = W.validateContext(W.readJson(path.join(base, 'build-context.json')));
  if (args.includes('--snapshot')) {
    const config = require('../base/site-config').getCurrentConfig();
    if (!config || W.siteKey(config.url) !== W.siteKey(c.shop_url)) throw Error('Bound shop differs');
    const theme = val('theme');
    if (theme && !/^[1-9]\d*$/.test(theme)) throw Error('Invalid theme id');
    const r = await snapshot(c, base, theme, val('snapshot'), require('../base/api-client').request);
    console.log(JSON.stringify(r, null, 2)); process.exitCode = r.manifest.complete ? 0 : 2;
  } else if (args.includes('--rollback')) {
    const m = loadVersion(base, val('rollback'), c);
    const plan = { snapshot: m.id, build_id: c.build_id, files: m.files, theme_id: m.theme_id, writesPerformed: false, note: 'Read current objects and compare with this exact snapshot. Restore only approved fields with per-object before/after verification. Publishing old theme needs explicit authorization; --yes does not bypass this.' };
    const file = path.join(base, 'rollback-plan.json'); runtime.atomicWriteJson(file, plan);
    console.log(JSON.stringify({ plan: file, writesPerformed: false }, null, 2));
  } else if (args.includes('--diff')) {
    const i = args.indexOf('--diff'), left = loadVersion(base, args[i+1], c), right = loadVersion(base, args[i+2], c);
    console.log(JSON.stringify({ left: left.id, right: right.id, leftFiles: left.files, rightFiles: right.files }, null, 2));
  } else throw Error('Use --help');
}
module.exports = { snapshot, loadVersion };
if (require.main === module) main().catch(e => { console.error(e.message); process.exitCode = 2; });
