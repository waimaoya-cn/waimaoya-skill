#!/usr/bin/env node
require('../base/legacy-compat').importLegacyEnvironment();
/** Manage image provider selection and secrets outside the Skill package. */

const fs = require('fs');
const store = require('./config-store');
const { detectNativeImageSupport } = require('./image-client');

function keyInput(args) {
  const fileArg = args.find((x) => x.startsWith('--key-file='));
  if (fileArg) return fs.readFileSync(fileArg.slice('--key-file='.length), 'utf8').trim();
  if (args.includes('--key-stdin')) return fs.readFileSync(0, 'utf8').trim();
  if (process.env.WAI_MAO_YA_IMAGE_API_KEY) return process.env.WAI_MAO_YA_IMAGE_API_KEY.trim();
  return '';
}

function show() {
  const catalog = store.loadCatalog();
  const state = store.loadState();
  const selected = state.defaultProvider || catalog.defaultProvider || null;
  const native = detectNativeImageSupport();
  console.log(JSON.stringify({
    nativeImage: native,
    defaultProvider: selected,
    providers: Object.entries(catalog.providers || {}).map(([name, value]) => ({
      name,
      selected: name === selected,
      enabled: value.enabled !== false,
      model: (state.providerOverrides[name] || {}).model || value.model,
      apiBase: (state.providerOverrides[name] || {}).apiBase || value.apiBase,
      apiKeyConfigured: !!state.apiKeys[name],
    })),
    catalogPath: store.CATALOG_PATH,
    statePath: store.STATE_PATH,
  }, null, 2));
}

function setKey(args) {
  const catalog = store.loadCatalog();
  const state = store.loadState();
  const providerArg = args.find((x) => x.startsWith('--provider='));
  const provider = providerArg ? providerArg.slice('--provider='.length) : state.defaultProvider;
  const key = keyInput(args);
  if (!provider || !catalog.providers[provider]) throw new Error('请先 use <provider>，或传 --provider=<provider>');
  if (!key) throw new Error('Key 必须通过 --key-stdin、--key-file=<文件> 或 WAI_MAO_YA_IMAGE_API_KEY 提交');
  state.apiKeys[provider] = key;
  store.saveState(state);
  console.log(JSON.stringify({ code: 200, provider, apiKeyConfigured: true }));
}

function useProvider(name) {
  const catalog = store.loadCatalog();
  if (!name || !catalog.providers[name]) throw new Error(`Provider 不存在: ${name || '(empty)'}`);
  const state = store.loadState();
  state.defaultProvider = name;
  store.saveState(state);
  console.log(JSON.stringify({ code: 200, defaultProvider: name }));
}

function setField(provider, key, value) {
  const catalog = store.loadCatalog();
  if (!provider || !catalog.providers[provider]) throw new Error(`Provider 不存在: ${provider || '(empty)'}`);
  if (!key) throw new Error('缺少配置字段');
  if (key === 'apiKey' || /key|token|secret/i.test(key)) throw new Error('敏感字段只能通过 setkey 写入');
  const state = store.loadState();
  state.providerOverrides[provider] = { ...(state.providerOverrides[provider] || {}), [key]: value };
  store.saveState(state);
  console.log(JSON.stringify({ code: 200, provider, field: key }));
}

try {
  const [action, ...args] = process.argv.slice(2);
  if (!action || action === 'show') show();
  else if (action === 'setkey') setKey(args);
  else if (action === 'use') useProvider(args[0]);
  else if (action === 'set') setField(args[0], args[1], args[2]);
  else throw new Error('用法: config.js show | use <provider> | setkey [--provider=P] (--key-stdin|--key-file=F) | set <provider> <field> <value>');
} catch (error) {
  console.error(JSON.stringify({ code: -1, message: error.message }));
  process.exit(1);
}
