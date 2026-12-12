/** Schema-driven API operation classification. */

const apiRegistry = require('./api-registry');
const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const DESTRUCTIVE_NAME = /(?:^|[\/-])(?:delete|remove|publish|clear|reset|purge|erase|truncate|disable|cancel|refund|archive|restore|recover|unbind)(?:$|[\/-])/i;
function loadRegistry() {
  return apiRegistry.load().endpoints;
}

function classify(method, apiPath) {
  const normalizedMethod = String(method || '').toUpperCase();
  const normalizedPath = String(apiPath || '').split('?')[0];
  const api = loadRegistry().get(`${normalizedMethod} ${normalizedPath}`) || null;
  const write = WRITE_METHODS.has(normalizedMethod) || !!(api && api.mutates);
  const destructive = write && !!(
    (api && (api.danger === true || api.need_permit === true)) ||
    DESTRUCTIVE_NAME.test(normalizedPath)
  );
  return {
    method: normalizedMethod,
    path: normalizedPath,
    known: !!api,
    write,
    destructive,
    risk: destructive ? 'destructive' : write ? 'write' : 'read',
    module: api && api.module,
    api: api && api.id,
    label: api && api.label,
    warning: api && api.warning,
    needPermit: !!(api && api.need_permit),
  };
}

function resetCacheForTests() { apiRegistry.reset(); }

module.exports = { classify, loadRegistry, resetCacheForTests };
