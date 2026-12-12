#!/usr/bin/env node
/**
 * Verify that the local product snapshot exactly matches the current online catalog.
 * This is a read-only pre-generation gate and prevents stale or truncated snapshots.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { fetchIds } = require('./geo-coverage-verify');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');

function getArg(name, fallback) {
  const raw = process.argv.slice(2).find((arg) => arg.startsWith(`--${name}=`));
  return raw ? raw.split('=').slice(1).join('=') : fallback;
}

function loadProducts(file) {
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  return Array.isArray(parsed) ? parsed : (parsed.products || []);
}

async function main() {
  const productsPath = getArg('products', path.join(TEMP, 'products-array.json'));
  const siteDataPath = getArg('site-data', path.join(TEMP, 'site-data.json'));
  const reportPath = getArg('report', path.join(TEMP, 'source-coverage-report.json'));
  const pageSize = Number(getArg('page-size', '100')) || 100;
  if (!fs.existsSync(productsPath)) throw new Error(`Product snapshot missing: ${productsPath}`);

  const products = loadProducts(productsPath);
  const localIds = new Set(products.map((product) => String(product.id)).filter(Boolean));
  const duplicateCount = products.length - localIds.size;
  const current = await fetchIds('GET', '/api/skill/product/list', 'id', pageSize);
  const missingLocal = [...current.ids].filter((id) => !localIds.has(id));
  const staleLocal = [...localIds].filter((id) => !current.ids.has(id));
  let declaredTotal = null;
  if (fs.existsSync(siteDataPath)) {
    try {
      const siteData = JSON.parse(fs.readFileSync(siteDataPath, 'utf8'));
      if (siteData.productTotal !== undefined && siteData.productTotal !== null) declaredTotal = Number(siteData.productTotal);
    } catch (_) {}
  }
  const declaredTotalMismatch = declaredTotal !== null && declaredTotal !== localIds.size;
  const pass = duplicateCount === 0 && missingLocal.length === 0 && staleLocal.length === 0 && !declaredTotalMismatch && localIds.size === current.ids.size;
  const report = {
    at: new Date().toISOString(),
    pass,
    localRows: products.length,
    localUniqueProducts: localIds.size,
    currentOnlineProducts: current.ids.size,
    duplicateCount,
    declaredProductTotal: declaredTotal,
    declaredTotalMismatch,
    missingLocalCount: missingLocal.length,
    staleLocalCount: staleLocal.length,
    missingLocalIdsSample: missingLocal.slice(0, 100),
    staleLocalIdsSample: staleLocal.slice(0, 100),
    note: 'GEO generation must not start unless the local product snapshot exactly matches the current online catalog.'
  };
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify(report));
  process.exit(pass ? 0 : 2);
}

main().catch((error) => {
  console.error(`GEO source coverage verification failed: ${error.message || error}`);
  process.exit(1);
});
