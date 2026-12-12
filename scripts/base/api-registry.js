/** Single schema registry for documentation, validation and operation policy. */
'use strict';
const fs = require('fs');
const path = require('path');
let cache;
function load(directory = path.resolve(__dirname, '../../docs/schemas')) {
  if (cache && directory === cache.directory) return cache;
  const modules = {}, endpoints = new Map();
  for (const file of fs.readdirSync(directory).filter(x => x.endsWith('.json')).sort()) {
    const schema = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8').replace(/^\uFEFF/, ''));
    if (!schema.module || modules[schema.module] || !Array.isArray(schema.apis)) throw new Error('Invalid/duplicate API module: ' + file);
    modules[schema.module] = schema;
    const ids = new Set();
    for (const api of schema.apis) {
      if (!api.id || ids.has(api.id)) throw new Error('Invalid/duplicate API id: ' + file + ':' + api.id);
      ids.add(api.id);
      if (['REF', 'WORKFLOW'].includes(api.method) && !api.path) continue; // Documentation, not an endpoint.
      const method = String(api.method || '').toUpperCase();
      if (!['GET','POST','PUT','PATCH','DELETE','HEAD'].includes(method) || !/^\/api\/[\w/-]+$/.test(api.path || '')) throw new Error('Invalid API contract: ' + file + ':' + api.id);
      const key = method + ' ' + api.path;
      if (endpoints.has(key)) throw new Error('Duplicate API endpoint: ' + key);
      endpoints.set(key, { module: schema.module, moduleLabel: schema.label, status: schema.status || 'active', ...api, method });
    }
  }
  cache = { directory, modules, endpoints };
  return cache;
}
function lookup(method, apiPath) { return load().endpoints.get(String(method).toUpperCase() + ' ' + String(apiPath).split('?')[0]) || null; }
function assertKnown(method, apiPath) {
  const api = lookup(method, apiPath);
  if (!api || api.status !== 'active') {
    const error = new Error('API 未注册或尚不可用；先查询 api-doc.js，禁止猜测端点: ' + method + ' ' + String(apiPath).split('?')[0]);
    error.code = 'UNKNOWN_API';
    throw error;
  }
  return api;
}
function reset() { cache = null; }
module.exports = { load, lookup, assertKnown, reset };
