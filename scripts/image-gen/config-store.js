/** Immutable provider catalog + external user state for image generation. */

const fs = require('fs');
const path = require('path');
const { resolveDataRoot } = require('../base/site-config');
const { atomicWriteJson } = require('../base/runtime-context');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const CATALOG_PATH = path.join(SKILL_ROOT, 'config', 'image-ai-config.json');
const STATE_PATH = path.join(resolveDataRoot(), 'image-ai-config.json');
const DOUBLED_PATH = path.join(resolveDataRoot(), 'data', require('../base/legacy-compat').legacyPathParts().shared, 'image-ai-config.json');

function readJson(file, fallback = null) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { return fallback; }
}

function loadCatalog() {
  return readJson(CATALOG_PATH, { version: '1', providers: {} });
}

function normalizeState(value) {
  const state = value && typeof value === 'object' ? value : {};
  return {
    version: '2',
    defaultProvider: state.defaultProvider || null,
    providerOverrides: state.providerOverrides && typeof state.providerOverrides === 'object' ? state.providerOverrides : {},
    apiKeys: state.apiKeys && typeof state.apiKeys === 'object' ? state.apiKeys : {},
    updatedAt: state.updatedAt || null,
  };
}

function loadState() {
  const current = readJson(STATE_PATH);
  if (current) return normalizeState(current);
  // v4.9.0 briefly wrote to a duplicated historical data directory.
  const doubled = readJson(DOUBLED_PATH);
  return normalizeState(doubled);
}

function saveState(value) {
  const state = normalizeState(value);
  state.updatedAt = new Date().toISOString();
  atomicWriteJson(STATE_PATH, state);
  return state;
}

function getProviderConfig(provider) {
  const catalog = loadCatalog();
  const state = loadState();
  const name = provider || state.defaultProvider || catalog.defaultProvider || null;
  const base = name && catalog.providers ? catalog.providers[name] : null;
  if (!base) return { provider: name, catalog, state, config: null };
  const override = state.providerOverrides[name] || {};
  return { provider: name, catalog, state, config: { ...base, ...override, apiKey: state.apiKeys[name] || null } };
}

module.exports = {
  CATALOG_PATH,
  STATE_PATH,
  DOUBLED_PATH,
  loadCatalog,
  loadState,
  saveState,
  getProviderConfig,
};
