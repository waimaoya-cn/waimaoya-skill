'use strict';
const fs = require('fs');
const crypto = require('crypto');

function decidePriceFilter({ policy, visiblePrices }) {
  if (policy && policy.native_price_filter === true) return { required: true, reason: 'The confirmed plan requires price filtering.' };
  if (visiblePrices === true) return { required: true, reason: 'Rendered product price components contain displayed content.' };
  if (policy && policy.mode === 'inquiry_catalog' && policy.native_price_filter === false && visiblePrices === false) {
    return { required: false, reason: 'The confirmed inquiry catalog does not require price filtering, and rendered product price components are empty.' };
  }
  return { required: null, reason: 'Price-filter strategy or rendered price visibility is unknown; no omission is authorized by this check.' };
}

function readVerifiedFile(record, readFile = file => fs.readFileSync(file)) {
  if (!record || typeof record.file !== 'string' || !/^[a-f0-9]{64}$/i.test(record.sha256 || '')) throw Error('Missing file/hash evidence.');
  const bytes = readFile(record.file);
  if (crypto.createHash('sha256').update(bytes).digest('hex') !== record.sha256.toLowerCase()) throw Error('Evidence file changed: ' + record.file);
  return bytes.toString('utf8');
}

function inspectPriceComponents(html) {
  const nodes = [...String(html).matchAll(/<f-product-prices\b[^>]*>([\s\S]*?)<\/f-product-prices>/gi)];
  if (!nodes.length) return { known: false, count: 0, visiblePrices: null };
  const text = value => value.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, ' ').trim();
  return { known: true, count: nodes.length, visiblePrices: nodes.some(node => text(node[1]).length > 0) };
}

async function loadPriceDecision({ policyPath, themeId, request, readFile = file => fs.readFileSync(file) }) {
  try {
    const policy = JSON.parse(readFile(policyPath).toString('utf8').replace(/^\uFEFF/, ''));
    if (typeof policy.native_price_filter !== 'boolean') throw Error('The confirmed plan must explicitly state native_price_filter true or false.');
    if (!Array.isArray(policy.plan_basis) || !policy.plan_basis.length) throw Error('Missing confirmed plan provenance.');
    for (const source of policy.plan_basis) readVerifiedFile(source, readFile);
    if (policy.native_price_filter === true) return { ...decidePriceFilter({ policy }), permissionEffect: 'none' };
    const endpoints = { shopb2b: '/api/skill/shopb2b/get', blockprice: '/api/skill/addons-blockprice/get' };
    const endpoint = endpoints[policy.display_source];
    if (!endpoint || typeof request !== 'function') throw Error('Missing supported official price-display evidence source.');
    const response = await request('GET', endpoint, null);
    if (Number(response?.code) !== 200 || !response.data) throw Error('Official price-display read failed.');
    const display = response.data;
    let hiddenForEveryone;
    if (policy.display_source === 'shopb2b') {
      if (![1, 2].includes(Number(display.show_price))) throw Error('Unknown official show_price value.');
      hiddenForEveryone = Number(display.show_price) === 2;
    } else {
      if (![1, 2].includes(Number(display.status)) || ![1, 2].includes(Number(display.type))) throw Error('Unknown official blockprice status/type.');
      hiddenForEveryone = Number(display.status) === 1 && Number(display.type) === 1;
    }
    const rendered = policy.rendered;
    if (!rendered || String(rendered.theme_id) !== String(themeId) || !Number.isFinite(Date.parse(rendered.observed_at))) throw Error('Missing rendered evidence for the current theme.');
    if (!Array.isArray(rendered.samples) || !rendered.samples.some(sample => sample.kind === 'collection')) throw Error('A rendered collection sample is required.');
    const samples = rendered.samples.map(sample => {
      const result = inspectPriceComponents(readVerifiedFile(sample, readFile));
      if (!result.known) throw Error('Product price visibility cannot be determined from ' + sample.file);
      return { file: sample.file, kind: sample.kind, ...result };
    });
    const visiblePrices = samples.some(sample => sample.visiblePrices);
    if (!hiddenForEveryone && !visiblePrices) throw Error('Public samples are empty, but official configuration displays prices to at least one audience; absence is not proven.');
    const decision = decidePriceFilter({ policy, visiblePrices });
    return { ...decision, mode: policy.mode, displayEvidence: { endpoint, hiddenForEveryone }, observedAt: rendered.observed_at, samples, permissionEffect: 'none' };
  } catch (error) {
    return { required: null, reason: error.message, permissionEffect: 'none' };
  }
}

module.exports = { decidePriceFilter, inspectPriceComponents, loadPriceDecision };
