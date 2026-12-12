/* eslint-disable */
/**
 * waimaoya-doc-search.js — docs/waimaoya 问答知识库检索（v6.79）
 *
 * 用法：
 *   node scripts/proxy/waimaoya-doc-search.js --entity=blockaccess
 *   node scripts/proxy/waimaoya-doc-search.js --query=退款 --b2b
 *   node scripts/proxy/waimaoya-doc-search.js --b2c            （B2C 支持的插件/功能清单）
 *   node scripts/proxy/waimaoya-doc-search.js --type=11         （AI 类插件）
 *   node scripts/proxy/waimaoya-doc-search.js --module=order    （系统模块）
 *   node scripts/proxy/waimaoya-doc-search.js --page=order/audit（按页面 URL 反查）
 *   node scripts/proxy/waimaoya-doc-search.js --list            （分区统计）
 *
 * 输出 JSON：命中实体摘要 + 店铺类型 + 页面路径 + 分篇路径。只读索引，不读分篇全文。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const IDX = path.join(SKILL_ROOT, 'docs', 'waimaoya', '_index.json');

function baseUrl() {
  let u = '';
  try { const cfg = require('../base/site-config').getCurrentConfig(); if (cfg && cfg.url) u = String(cfg.url); } catch (_) {}
  return u.replace(/\/$/, '');
}

function arg(args, name) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.slice(name.length + 3) : '';
}

function has(args, name) {
  return args.includes('--' + name);
}

function norm(s) {
  return String(s || '').toLowerCase();
}

function main() {
  if (!fs.existsSync(IDX)) {
    console.error('索引不存在: ' + IDX + '（请先运行 scripts/proxy/gen-waimaoya-guide.js）');
    process.exit(1);
  }
  const idx = JSON.parse(fs.readFileSync(IDX, 'utf8'));
  const args = process.argv.slice(2);

  if (has(args, 'list')) {
    const out = {};
    for (const k of Object.keys(idx)) out[k] = idx[k].length;
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  const entity = arg(args, 'entity');
  const query = arg(args, 'query');
  const page = arg(args, 'page');
  const moduleName = arg(args, 'module');
  const type = arg(args, 'type');
  const category = arg(args, 'category');
  const wantB2C = has(args, 'b2c');
  const wantB2B = has(args, 'b2b');
  const withSnippet = has(args, 'snippet');
  const limit = Math.min(Number(arg(args, 'limit') || 20), 500);
  const base = (arg(args, 'base-url') || baseUrl()).replace(/\/$/, '');

  const hits = [];

  const pushMatch = (kind, item, score) => {
    hits.push({
      kind,
      id: item.identity || item.id,
      name: item.name,
      addons_type: item.addons_type,
      type: item.type,
      is_b2c: item.is_b2c,
      is_b2b: item.is_b2b,
      summary: item.summary || '',
      pages: (item.pages || []).slice(0, 12).map((p) => ({ path: p.path, name: p.name, is_b2c: p.is_b2c, is_b2b: p.is_b2b, fullUrl: base ? base + p.path : '' })),
      doc: item.doc,
      hasGuide: item.hasGuide,
      score
    });
  };

  const all = [
    ...idx.plugins.map((x) => ({ kind: 'plugins', x })),
    ...idx.system.map((x) => ({ kind: 'system', x }))
  ];

  for (const { kind, x } of all) {
    let score = 0;
    if (entity) {
      if (x.identity === entity) score += 100;
      else if (norm(x.identity).includes(norm(entity))) score += 40;
    }
    if (page) {
      for (const p of x.pages || []) {
        if (norm(p.path).includes(norm(page))) score += 60;
      }
    }
    if (query) {
      const q = norm(query);
      const hay = norm(x.name + ' ' + x.summary + ' ' + (x.keywords || []).join(' ') + ' ' + (x.pages || []).map((p) => norm(p.name) + ' ' + norm(p.path)).join(' '));
      if (hay.includes(q)) score += 25;
      for (const k of x.keywords || []) if (norm(k).includes(q)) score += 15;
    }
    if (moduleName && kind === 'system' && (x.identity === moduleName || norm(x.name).includes(norm(moduleName)))) score += 80;
    if (type && x.type === Number(type)) score += 20;
    if (category && x.category !== category) continue;
    if (wantB2C && x.is_b2c === false) continue;
    if (wantB2B && x.is_b2b === false) continue;
    if (entity || page || query || moduleName || type || wantB2C || wantB2B || category) {
      const onlyShopType = !entity && !page && !query && !moduleName && !type && (wantB2C || wantB2B || category);
      if (score > 0 || onlyShopType) pushMatch(kind, x, score);
    }
  }

  // 分区桶检索（ops/theme/misc）
  if (query && !entity && !page) {
    const q = norm(query);
    for (const bucket of ['ops', 'theme', 'misc']) {
      for (const x of idx[bucket]) {
        const hay = norm(x.name + ' ' + x.summary + ' ' + (x.keywords || []).join(' '));
        if (hay.includes(q)) pushMatch(bucket, x, 10);
      }
    }
  }

  hits.sort((a, b) => b.score - a.score);
  const out = hits.slice(0, limit).map(({ score, ...rest }) => {
    if (withSnippet && rest.doc) {
      try {
        const dp = path.join(SKILL_ROOT, rest.doc);
        if (fs.existsSync(dp)) {
          const txt = fs.readFileSync(dp, 'utf8').replace(/[#>*`\-]/g, ' ').replace(/\s+/g, ' ').trim();
          rest.snippet = txt.slice(0, 300);
        }
      } catch (_) {}
    }
    return rest;
  });
  if (!out.length) {
    console.log(JSON.stringify({ hits: [], message: '无命中：请换关键词，或用 --list 查看分区，或用 --entity/--module 精确定位' }, null, 2));
    return;
  }
  console.log(JSON.stringify({ hits: out, total: hits.length }, null, 2));
}

main();
