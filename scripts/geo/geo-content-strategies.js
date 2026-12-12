#!/usr/bin/env node
/**
 * v7.34：生成 content-strategies.json（门禁 per-product length_target / paragraph_count）
 * 用法: node scripts/geo/geo-content-strategies.js [--products=temp/geo-workflow/products-array.json]
 * 输出: temp/geo-workflow/content-strategies.json
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const TEMP = require('../base/runtime-context').tempPath('geo-workflow');
const PRODUCTS = path.join(TEMP, 'products-array.json');

function getArg(args, name, def) { const a = args.find(x => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }

const productsFile = getArg(process.argv.slice(2), 'products', PRODUCTS);
const products = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
const list = Array.isArray(products) ? products : (products.products || []);
const strategies = {
  at: new Date().toISOString(),
  marketing_phrase_blacklist: [
    'as listed',
    'based on the product information available',
    'details shown in its listing',
    'this description stays within the details'
  ],
  products: list.map(p => ({
    product_id: p.id,
    length_target: [100, 400],
    paragraph_count: 5
  })),
  versions: { v: 'v7.34' }
};
fs.mkdirSync(TEMP, { recursive: true });
fs.writeFileSync(path.join(TEMP, 'content-strategies.json'), JSON.stringify(strategies, null, 2), 'utf8');
console.log('content-strategies.json: ' + strategies.products.length + ' 商品（length_target=[100,400], paragraph_count=5）');
