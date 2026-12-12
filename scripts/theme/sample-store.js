'use strict';

const fs = require('fs');
const path = require('path');
const runtime = require('../base/runtime-context');

const STORE_ROOT = path.resolve(__dirname, '..', '..', 'docs', 'theme', 'sample-store');
const INDEX_FILE = path.join(STORE_ROOT, 'index.json');
let cachedIndex = null;

function loadIndex() {
  if (!cachedIndex) cachedIndex = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
  return cachedIndex;
}

function familyFolder(identity) {
  return identity === 'new_default_theme_b2b' ? 'new_default_theme_b2b' : 'new_default_theme';
}

function listTemplates(identity) {
  const family = loadIndex().families[familyFolder(identity)];
  return family ? Object.keys(family.industries || {}).sort() : [];
}

function mapping(identity, template) {
  const index = loadIndex();
  const familyName = familyFolder(identity);
  const family = index.families[familyName];
  const industry = family && family.industries && family.industries[template];
  if (!family || !industry) return null;
  return { ...(index.base || {}), ...(family.files || {}), ...(industry.files || {}) };
}

function objectFile(hash) {
  return path.join(STORE_ROOT, 'objects', hash.slice(0, 2), hash + '.json');
}

function materialize(identity, template) {
  const index = loadIndex();
  const files = mapping(identity, template);
  if (!files) return null;
  const family = familyFolder(identity);
  const dir = runtime.tempPath('theme-samples', index.contentHash, family, runtime.safeSegment(template));
  for (const [rel, hash] of Object.entries(files)) {
    const target = path.join(dir, ...rel.split('/'));
    if (fs.existsSync(target)) continue;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, require('../base/runtime-protocol').restoreRuntimeValues(fs.readFileSync(objectFile(hash), 'utf8')), 'utf8');
  }
  return dir;
}

function resolveFile(identity, template, rel) {
  const dir = materialize(identity, template);
  return dir ? path.join(dir, ...String(rel).replace(/\\/g, '/').split('/')) : null;
}

function readJson(identity, template, rel) {
  const file = resolveFile(identity, template, rel);
  if (!file || !fs.existsSync(file)) return null;
  return require('../base/runtime-protocol').readRuntimeJson(file);
}

function familyMetaFile(identity, name) {
  return path.join(STORE_ROOT, 'meta', familyFolder(identity), name);
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const identity = (args.find((x) => x.startsWith('--identity=')) || '').slice('--identity='.length) || 'new_default_theme';
  const template = (args.find((x) => x.startsWith('--materialize=')) || '').slice('--materialize='.length);
  if (template) console.log(JSON.stringify({ identity: familyFolder(identity), template, path: materialize(identity, template) }, null, 2));
  else console.log(JSON.stringify({ identity: familyFolder(identity), templates: listTemplates(identity), stats: loadIndex().stats }, null, 2));
}

module.exports = { STORE_ROOT, INDEX_FILE, loadIndex, familyFolder, listTemplates, materialize, resolveFile, readJson, familyMetaFile };
