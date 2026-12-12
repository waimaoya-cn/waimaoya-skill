#!/usr/bin/env node
/**
 * Verify that online GEO records cover every current entity in the confirmed scope.
 * This is a read-only acceptance gate. It never generates or saves content.
 * Exit 0 only when every current entity ID set and corresponding online GEO ID set match.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');

function getArg(name, fallback) {
  const raw = process.argv.slice(2).find((arg) => arg.startsWith(`--${name}=`));
  return raw ? raw.split('=').slice(1).join('=') : fallback;
}

function loadConfirmedScope() {
  const explicit = getArg('scope', '');
  if (explicit) return { scope: explicit, product_ids: [] };
  const value = require('./workflow-contract').readConfirm();
  return { scope:value.scope, product_ids:(value.product_ids||[]).map(String) };
}

async function fetchIds(method, endpoint, idField, pageSize) {
  const ids = new Set();
  let pageNum = 1;
  let total = 0;
  let totalPage = 1;
  do {
    const separator = endpoint.includes('?') ? '&' : '?';
    const pagination = {pageNum, pageSize};
    const response = method === 'GET'
      ? await api.request(method, `${endpoint}${separator}pageNum=${pageNum}&pageSize=${pageSize}`)
      : await api.request(method, endpoint, pagination);
    if (!response || response.code !== 200 || !response.data) {
      throw new Error(`${endpoint} failed: ${response && (response.message || response.code)}`);
    }
    if (!Array.isArray(response.data.list)) throw new Error('分页响应缺少 list: '+endpoint);
    const list = response.data.list;
    const previousSize = ids.size;
    for (const item of list) {
      if (item[idField] !== undefined && item[idField] !== null) ids.add(String(item[idField]));
    }
    total = Number(response.data.total || ids.size);
    totalPage = Number(response.data.totalPage || Math.ceil(total / pageSize) || 1);
    if (!Number.isSafeInteger(totalPage) || totalPage<1 || totalPage>100000 || (pageNum<totalPage && ids.size===previousSize)) throw new Error('分页无进展或页数异常: '+endpoint);
    pageNum += 1;
  } while (pageNum <= totalPage);
  return { ids, total };
}

async function main() {
  const pageSize = Number(getArg('page-size', '100')) || 100;
  const reportPath = getArg('report', path.join(TEMP, 'geo-coverage-report.json'));
  const confirmed = loadConfirmedScope();
  const allSpecs = [
    { key: 'products', current: ['GET', '/api/skill/product/list', 'id'], geo: ['GET', '/api/skill/geo/product-list?language_code=en', 'product_id'] },
    { key: 'collections', current: ['GET', '/api/skill/product-collection/list', 'id'], geo: ['GET', '/api/skill/geo/collection-list?language_code=en', 'collection_id'] },
    { key: 'pages', current: ['POST', '/api/skill/page/list', 'id'], geo: ['GET', '/api/skill/geo/page-list?language_code=en', 'page_id'] },
    { key: 'blogCollections', current: ['POST', '/api/skill/blog-collection/list', 'id'], geo: ['GET', '/api/skill/geo/blog-collection-list?language_code=en', 'collection_id'] },
    { key: 'articles', current: ['POST', '/api/skill/blog-article/list', 'id'], geo: ['GET', '/api/skill/geo/article-list?language_code=en', 'article_id'] }
  ];
  const specs = confirmed.scope === 'products' || confirmed.scope === 'custom'
    ? allSpecs.filter((x) => x.key === 'products')
    : confirmed.scope === 'entities'
      ? allSpecs.filter((x) => x.key !== 'products')
      : allSpecs;
  const entities = {};
  for (const spec of specs) {
    const current = await fetchIds(...spec.current, pageSize);
    const geo = await fetchIds(...spec.geo, pageSize);
    const expected = confirmed.scope === 'custom' && spec.key === 'products'
      ? new Set(confirmed.product_ids)
      : current.ids;
    const missing = [...expected].filter((id) => !current.ids.has(id) || !geo.ids.has(id));
    const stale = confirmed.scope === 'custom' ? [] : [...geo.ids].filter((id) => !current.ids.has(id));
    const duplicateOrCountMismatch = confirmed.scope === 'custom' ? false : geo.total !== geo.ids.size;
    entities[spec.key] = {
      pass: missing.length === 0 && stale.length === 0 && !duplicateOrCountMismatch && (confirmed.scope === 'custom' || current.ids.size === geo.ids.size),
      current: current.ids.size,
      onlineGeo: geo.ids.size,
      expectedInScope: expected.size,
      missingCount: missing.length,
      staleCount: stale.length,
      duplicateOrCountMismatch,
      missingIdsSample: missing.slice(0, 100),
      staleIdsSample: stale.slice(0, 100)
    };
  }
  const pass = Object.values(entities).every((entity) => entity.pass);
  const report = {
    at: new Date().toISOString(),
    scope: confirmed.scope,
    pass,
    entities,
    note: confirmed.scope === 'custom'
      ? 'Completion requires every confirmed product ID to exist in the current catalog and online GEO set.'
      : `Completion requires exact ID-set equality for entities included by the confirmed “${confirmed.scope}” scope.`
  };
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report));
  process.exit(pass ? 0 : 2);
}

if (require.main === module) main().catch((error) => {
  console.error(`GEO coverage verification failed: ${error.message || error}`);
  process.exit(1);
});

module.exports = { fetchIds };
