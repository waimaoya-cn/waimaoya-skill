/* eslint-disable */
'use strict';
// Read-only data-stage check. A successful result is explicitly not publish-ready.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFERRED_GATES = Object.freeze([
  'collection-layout', 'menu-binding', 'attribute-policy:theme', 'image-spec',
  'section-schema', 'home-selectors', 'image-source', 'image-variety',
  'theme-spacing', 'rendered-visual', 'page-diy-render'
]);
const TYPES = {
  collection: ['GET', 'product-collection', '/collections/'],
  product: ['GET', 'product', '/products/'],
  page: ['POST', 'page', '/pages/'],
  blog_collection: ['POST', 'blog-collection', '/blogs/'],
  blog_article: ['POST', 'blog-article', null]
};
const MENU_TYPES = { 2: 'collection', 3: 'product', 4: 'blog_collection', 5: 'blog_article', 6: 'page' };
const positiveId = (id) => /^\d+$/.test(String(id)) && Number(id) > 0;
const words = (html) => (String(html || '').replace(/<[^>]*>/g, ' ').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
const normalizedMenu = (items) => (items || []).map((item) => ({
  name: item.name, url_type: Number(item.url_type), url_value: String(item.url_value || ''),
  object_id: positiveId(item.object_id) ? Number(item.object_id) : null,
  child: normalizedMenu(item.child || [])
}));

async function checkStageData(manifest, options) {
  const problems = [], checked = [], pending = [];
  const request = options.request;
  const readDraft = options.readDraft || ((file) => JSON.parse(fs.readFileSync(file, 'utf8')));
  const baseDir = options.baseDir || process.cwd();
  const cache = new Map();
  async function data(method, endpoint) {
    const response = await request(method, endpoint);
    if (!response || Number(response.code) !== 200 || !response.data) throw new Error('Read failed: ' + endpoint);
    return response.data;
  }
  async function entity(kind, id) {
    if (!TYPES[kind] || !positiveId(id)) throw new Error('Invalid object reference: ' + kind + ':' + id);
    const key = kind + ':' + Number(id);
    if (!cache.has(key)) {
      const [method, apiName] = TYPES[kind];
      const record = await data(method, '/api/skill/' + apiName + '/info?id=' + Number(id));
      if (Number(record.id) !== Number(id)) throw new Error('Missing object: ' + key);
      cache.set(key, record);
    }
    return cache.get(key);
  }
  if (!manifest || !manifest.build_id || !manifest.language || !Array.isArray(manifest.objects) || !Array.isArray(manifest.menus)) {
    return { scope: 'data', ok: false, publishReady: false, problems: ['Manifest requires build_id, language, objects[] and menus[].'], deferredGates: DEFERRED_GATES };
  }
  if (!manifest.objects.length && !manifest.menus.length) problems.push('Empty data scope cannot pass.');
  const deferredPages = new Map();
  for (const spec of manifest.objects) {
    const label = spec.kind + ':' + (spec.handle || spec.id || '?');
    try {
      if (!TYPES[spec.kind]) throw new Error('Unsupported kind: ' + spec.kind);
      if (!spec.handle || !String(spec.handle).trim()) throw new Error('Expected handle is required.');
      let draft = null;
      if (spec.draft_file) {
        draft = readDraft(path.resolve(baseDir, spec.draft_file));
        if (draft.handle !== spec.handle) throw new Error('Draft handle differs from plan.');
        if (draft.language !== manifest.language) throw new Error('Draft language differs from plan.');
      }
      const deferred = spec.render_stage5 === true && spec.kind === 'page';
      if (spec.render_stage5 === true && !deferred) throw new Error('Only page DIY content may be deferred to theme rendering.');
      if (!positiveId(spec.id) && !deferred) throw new Error('Actual object id is required.');
      if (deferred && !draft) throw new Error('Deferred DIY page requires a complete local JSON draft.');
      const actual = positiveId(spec.id) ? await entity(spec.kind, spec.id) : null;
      if (actual && actual.handle !== spec.handle) throw new Error('Actual handle differs from plan.');
      if (actual && spec.expected_fields) {
        for (const [key, value] of Object.entries(spec.expected_fields)) {
          if (JSON.stringify(actual[key]) !== JSON.stringify(value)) throw new Error('Readback differs: ' + key);
        }
      }
      const content = deferred ? draft : actual;
      const bodyRequired = spec.require_body !== false && ['collection', 'page', 'blog_article'].includes(spec.kind);
      const metaRequired = spec.require_meta !== false && ['collection', 'page', 'blog_article'].includes(spec.kind);
      if (!String(content.title || '').trim()) throw new Error('Title is empty.');
      if (metaRequired && (!String(content.meta_title || '').trim() || !String(content.meta_description || '').trim())) throw new Error('SEO meta is empty.');
      if (bodyRequired) {
        const body = String(content.body_html || '');
        const minimum = spec.min_words == null ? (spec.kind === 'blog_article' ? 1500 : 1) : Number(spec.min_words);
        if (!Number.isInteger(minimum) || minimum < 1) throw new Error('min_words must be a positive integer.');
        if (/<(?:h1|script)\b/i.test(body)) throw new Error('Body contains H1 or script.');
        if (words(body) < minimum) throw new Error('Body below planned minimum: ' + words(body) + ' < ' + minimum);
      }
      if (spec.kind === 'collection' && spec.product_ids != null) {
        if (!Array.isArray(spec.product_ids) || spec.product_ids.some((id) => !positiveId(id))) throw new Error('product_ids must contain actual positive ids.');
        const found = new Set();
        for (let page = 1; ; page++) {
          const result = await data('GET', '/api/skill/product-collection/get-collect-product-list?collection_id=' + Number(spec.id) + '&pageNum=' + page + '&pageSize=100');
          if (!Array.isArray(result.list) || !Number.isFinite(Number(result.total))) throw new Error('Collection membership response lacks list/total.');
          const before = found.size;
          for (const row of result.list) {
            const pid = row.product_id || (row.product && row.product.id);
            if (!positiveId(pid)) throw new Error('Invalid membership product id.');
            found.add(Number(pid));
          }
          if (found.size >= Number(result.total)) break;
          if (found.size === before) throw new Error('Incomplete collection membership pagination.');
        }
        for (const pid of spec.product_ids) if (!found.has(Number(pid))) throw new Error('Missing product association: ' + pid);
        if (spec.exact_products === true && found.size !== new Set(spec.product_ids.map(Number)).size) throw new Error('Collection includes unplanned products.');
      }
      if (deferred) {
        deferredPages.set(spec.handle, spec);
        pending.push({ kind: 'page-diy-render', handle: spec.handle, id: actual ? Number(actual.id) : null, stage: '5' });
      }
      checked.push({ object: label, actualObject: !!actual, content: deferred ? 'local-draft' : 'readback' });
    } catch (error) { problems.push(label + ': ' + error.message); }
  }
  async function checkItems(items, allowDeferred, label) {
    if (!Array.isArray(items) || !items.length) throw new Error('Menu tree is empty.');
    for (const item of items) {
      if (!String(item.name || '').trim()) throw new Error('Menu label is empty.');
      const type = Number(item.url_type), url = String(item.url_value || '');
      const kind = MENU_TYPES[type];
      if (kind) {
        const deferredHandle = kind === 'page' && url.startsWith('/pages/') ? url.slice(7) : '';
        if (allowDeferred && !positiveId(item.object_id) && deferredPages.has(deferredHandle)) {
          pending.push({ kind: 'menu-page-target', handle: deferredHandle, menu: label, stage: '5' });
        } else {
          const actual = await entity(kind, item.object_id);
          const prefix = TYPES[kind][2];
          if (prefix && url !== prefix + actual.handle) throw new Error('Menu target differs from actual handle: ' + item.name);
          if (!url) throw new Error('Dynamic menu URL is empty: ' + item.name);
        }
      } else if (type === 0) {
        if (url || !Array.isArray(item.child) || !item.child.length) throw new Error('Linkless menu must be an empty-URL parent with children.');
      } else if (type === 8) {
        if (!url.trim() || /^(?:#|javascript:)/i.test(url)) throw new Error('Custom menu URL is empty or placeholder.');
      } else if (![1, 7, 9, 10, 11, 12].includes(type)) throw new Error('Unsupported menu url_type: ' + type);
      if (item.child && item.child.length) await checkItems(item.child, allowDeferred, label);
    }
  }
  for (const menu of manifest.menus) {
    try {
      if (!positiveId(menu.id)) throw new Error('Actual menu id is required.');
      const result = await data('GET', '/api/skill/menu/info?menu_id=' + Number(menu.id));
      if (!result.menu || Number(result.menu.id) !== Number(menu.id)) throw new Error('Menu object missing.');
      await checkItems(result.menu_tree_items, false, String(menu.id));
      if (menu.expected_items && JSON.stringify(normalizedMenu(result.menu_tree_items)) !== JSON.stringify(normalizedMenu(menu.expected_items))) throw new Error('Stored menu differs from planned tree.');
      checked.push({ menu: Number(menu.id), actualObject: true });
    } catch (error) { problems.push('menu:' + menu.id + ': ' + error.message); }
  }
  for (const menu of manifest.navigation_plans || []) {
    try { await checkItems(menu.items, true, menu.name || 'planned'); }
    catch (error) { problems.push('navigation-plan:' + (menu.name || '?') + ': ' + error.message); }
  }
  return { buildId: manifest.build_id, language: manifest.language, scope: 'data', ok: problems.length === 0,
    publishReady: false, checked, pending, deferredGates: DEFERRED_GATES, problems };
}

async function main() {
  const args = process.argv.slice(2);
  const arg = (name) => { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.slice(name.length + 3) : ''; };
  const manifestFile = arg('manifest') || require('../base/runtime-context').tempPath('site-builder', 'stage-data-manifest.json');
  const raw = fs.readFileSync(manifestFile, 'utf8');
  const report = await checkStageData(JSON.parse(raw), { request: (...a) => require('../base/api-client').request(...a), baseDir: path.dirname(manifestFile) });
  report.manifestHash = crypto.createHash('sha256').update(raw).digest('hex');
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 2);
}
module.exports = { checkStageData, DEFERRED_GATES };
if (require.main === module) main().catch((error) => { console.error('FATAL: ' + error.message); process.exit(2); });
