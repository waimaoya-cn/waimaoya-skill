'use strict';
// Read-only verification of the confirmed Products hierarchy and collection unions.
const positive = n => Number.isInteger(Number(n)) && Number(n) > 0;
const unique = values => [...new Set(values.map(Number))].sort((a, b) => a - b);
const sameIds = (a, b) => JSON.stringify(unique(a)) === JSON.stringify(unique(b));
function normalizePlan(plan) {
  const rows = plan && plan.header_menu;
  if (!Array.isArray(rows)) throw Error('Confirmed plan lacks header_menu.');
  const semanticRoots = rows.filter(row => row.role === 'product_catalog' || row.product_catalog === true);
  const roots = semanticRoots.length ? semanticRoots : rows.filter(row => /^products$/i.test(String(row.label || row.name || '').trim()));
  if (roots.length !== 1) throw Error('Confirmed plan needs exactly one product_catalog root (English Products is a legacy fallback).');
  function node(row, depth) {
    if (depth > 12) throw Error('Plan hierarchy is excessively deep.');
    const label = String(row.label || row.name || '').trim();
    if (!label) throw Error('Plan item lacks a label.');
    const target = row.target ?? row.path ?? row.url_value ?? (row.handle ? '/collections/' + row.handle : null);
    if (target !== null && !/^\/collections\/[^/?#]+\/?$/.test(String(target))) throw Error('Products plan contains a non-collection target: ' + label);
    if (depth > 0 && target === null) throw Error('Products descendants must be collection targets: ' + label);
    const children = row.children ?? row.child ?? [];
    if (!Array.isArray(children)) throw Error('Plan children must be an array.');
    return { label, handle: target === null ? null : String(target).replace(/^\/collections\//, '').replace(/\/$/, ''), children: children.map(child => node(child, depth + 1)) };
  }
  return node(roots[0], 0);
}
function analyzeHierarchy({ plan, actualProducts, collections, memberships }) {
  try {
    const expected = normalizePlan(plan), byHandle = new Map(), byId = new Map(), visited = [];
    for (const collection of collections || []) {
      if (!positive(collection.id) || !collection.handle || byHandle.has(collection.handle) || byId.has(Number(collection.id))) throw Error('Collection identity evidence is missing or ambiguous.');
      byHandle.set(collection.handle, collection); byId.set(Number(collection.id), collection);
    }
    function walk(wanted, actual, prefix) {
      const location = prefix + '/' + wanted.label;
      if (!actual || String(actual.name || '').trim() !== wanted.label) throw Error('Planned menu item/order differs: ' + location);
      if (Number(actual.is_hidden) === 1) throw Error('Planned navigation item is hidden: ' + location);
      const children = actual.child || [];
      if (!Array.isArray(children) || children.length !== wanted.children.length) throw Error('Planned child count differs: ' + location);
      let collection = null;
      if (wanted.handle === null) {
        if (Number(actual.url_type) !== 0 || String(actual.url_value || '') || String(actual.object_id || actual.objectId || '')) throw Error('Linkless Products root differs from confirmed plan.');
      } else {
        collection = byHandle.get(wanted.handle);
        if (!collection) throw Error('No live collection matches planned handle: ' + wanted.handle);
        if (Number(actual.url_type) !== 2 || Number(actual.object_id || actual.objectId) !== Number(collection.id)) throw Error('Menu collection binding differs: ' + location);
        const actualUrl = String(actual.url_value || '').replace(/\/$/, '');
        if (actualUrl !== '/collections/' + collection.handle) throw Error('Menu collection URL differs: ' + location);
        if (!Array.isArray(memberships[String(collection.id)])) throw Error('Missing complete collection membership: ' + collection.id);
        visited.push(Number(collection.id));
      }
      const childIds = wanted.children.map((child, index) => walk(child, children[index], location));
      if (collection && children.length) {
        const union = childIds.flatMap(id => memberships[String(id)] || []);
        if (!sameIds(union, memberships[String(collection.id)])) throw Error('Parent collection differs from child collection union: ' + location);
      }
      return collection && Number(collection.id);
    }
    walk(expected, actualProducts, '');
    return { ok: true, requiredReachableCollectionIds: unique(visited), parentUnionVerified: true, permissionEffect: 'none' };
  } catch (error) { return { ok: false, problems: [error.message], permissionEffect: 'none' }; }
}
async function readHierarchyEvidence({ plan, actualProducts, collectionIds, request }) {
  const wanted = normalizePlan(plan), handles = new Set();
  (function visit(node) { if (node.handle) handles.add(node.handle); node.children.forEach(visit); })(wanted);
  const collections = [], memberships = {};
  for (const id of unique(collectionIds || [])) {
    if (!positive(id)) throw Error('Invalid planned collection ID.');
    const result = await request('GET', '/api/skill/product-collection/info?id=' + id, null);
    if (Number(result.code) !== 200 || Number(result.data?.id) !== id) throw Error('Collection read failed: ' + id);
    collections.push(result.data);
  }
  for (const collection of collections.filter(row => handles.has(row.handle))) {
    const ids = [], seen = new Set(); let total = null, page = 1;
    while (true) {
      const result = await request('GET', '/api/skill/product-collection/get-collect-product-list?collection_id=' + collection.id + '&pageNum=' + page + '&pageSize=200', null);
      const data = result.data;
      if (Number(result.code) !== 200 || !Array.isArray(data?.list) || !Number.isInteger(Number(data.total)) || Number(data.total) < 0) throw Error('Incomplete collection membership read.');
      if (total !== null && total !== Number(data.total)) throw Error('Membership total changed during pagination.');
      total = Number(data.total);
      for (const row of data.list) { const id = Number(row.product_id ?? row.product?.id); if (!positive(id) || seen.has(id)) throw Error('Invalid or duplicated membership record.'); seen.add(id); ids.push(id); }
      if (ids.length === total) break;
      if (ids.length > total || !data.list.length || page++ > 10000) throw Error('Incomplete membership pagination.');
    }
    memberships[String(collection.id)] = ids;
  }
  return { ...analyzeHierarchy({ plan, actualProducts, collections, memberships }), checkedAt: new Date().toISOString(), evidenceSource: 'confirmed hierarchy + fresh collection identities and complete memberships' };
}
module.exports = { normalizePlan, analyzeHierarchy, readHierarchyEvidence };
