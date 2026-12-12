#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — match-collections.js（分类自动匹配专辑，Phase 1 只读）
 *
 * 用法:
 *   node scripts/product-file-import/match-collections.js temp/_mapped.ndjson
 *        [--collections=temp/_collections.json]   # 提供则直接使用；否则调用专辑列表 API 拉取
 *        [--out=temp/_mapped.ndjson]              # 输出（默认覆盖输入）
 *        [--report=temp/_collection_report.json]
 *
 * 输入记录约定: 每条商品含 collection_names: ["分类A", ...]（AI 映射阶段从「分类」列填充）
 * 匹配: 名称精确(忽略大小写) → 包含 → 不映射；不创建专辑；未匹配列入报告
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const SKILL_DIR = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_DIR, 'scripts/base/api-client'));

function parseArgs(argv) {
  const args = { collections: null, out: null, report: null };
  const pos = [];
  for (const a of argv) {
    if (a.startsWith('--collections=')) args.collections = a.slice('--collections='.length);
    else if (a.startsWith('--out=')) args.out = a.slice('--out='.length);
    else if (a.startsWith('--report=')) args.report = a.slice('--report='.length);
    else pos.push(a);
  }
  args.file = pos[0];
  return args;
}

async function fetchCollections() {
  const list = [];
  let page = 1;
  let totalPage = 1;
  do {
    const r = await api.get('/api/skill/product-collection/list?pageNum=' + page + '&pageSize=100');
    if (r.code !== 200 || !r.data) throw new Error('专辑列表获取失败: ' + (r.message || JSON.stringify(r).slice(0, 200)));
    list.push(...(r.data.list || []));
    totalPage = r.data.totalPage || 1;
    page++;
  } while (page <= totalPage && page <= 50);
  return list;
}

function normalize(s) {
  return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

// 精确匹配（忽略大小写）直接映射；包含匹配仅作为候选（需用户确认），不自动映射
function matchName(name, collections) {
  const n = normalize(name);
  if (!n) return { kind: null };
  const exact = collections.find((c) => normalize(c.title) === n);
  if (exact) return { kind: 'exact', collection: exact };
  const contains = collections.find((c) => normalize(c.title).includes(n) || (n.includes(normalize(c.title)) && normalize(c.title).length > 0));
  return contains ? { kind: 'contains', collection: contains } : { kind: null };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    console.error('用法: node scripts/product-file-import/match-collections.js temp/_mapped.ndjson [--collections=...] [--out=...] [--report=...]');
    process.exit(1);
  }
  const src = path.resolve(args.file);
  const outPath = args.out ? path.resolve(args.out) : src;
  const reportPath = args.report ? path.resolve(args.report) : require('../base/runtime-context').tempPath('_collection_report.json');

  const collections = args.collections
    ? JSON.parse(fs.readFileSync(args.collections, 'utf8'))
    : await fetchCollections();

  const lines = [];
  const unmatched = [];
  const containsCandidates = [];
  let total = 0;
  let matched = 0;
  const rl = readline.createInterface({ input: fs.createReadStream(src, { encoding: 'utf8' }), crlfDelay: Infinity });
  await new Promise((res, rej) => {
    rl.on('line', (l) => {
      if (!l.trim()) return;
      let rec;
      try { rec = JSON.parse(l); } catch (_) { lines.push(l); return; }
      if (rec.type && rec.type !== 'product') { lines.push(l); return; }
      total++;
      let names = rec.collection_names;
      if (typeof names === 'string') names = names.split(/[,，、]/).map((x) => x.trim()).filter(Boolean);
      if (!Array.isArray(names) || names.length === 0) { lines.push(l); return; }
      const ids = [];
      for (const name of names) {
        const r = matchName(name, collections);
        if (r.kind === 'exact') {
          ids.push(r.collection.id);
          if (!rec._sources) rec._sources = {};
          rec._sources.collection_ids = 'match:' + name;
        } else if (r.kind === 'contains') {
          containsCandidates.push({ _id: rec._id, name, candidate: r.collection.title, candidateId: r.collection.id, title: rec.title });
        } else {
          unmatched.push({ _id: rec._id, name, title: rec.title });
        }
      }
      rec.collection_ids = Array.from(new Set(ids));
      if (ids.length) matched++;
      lines.push(JSON.stringify(rec));
    });
    rl.on('close', res);
    rl.on('error', rej);
  });

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
  const report = {
    collectionsTotal: collections.length,
    productsTotal: total,
    productsMatched: matched,
    containsCandidates: containsCandidates.slice(0, 50),
    unmatchedNames: Array.from(new Set(unmatched.map((u) => u.name))),
    unmatchedDetail: unmatched.slice(0, 50),
  };
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
  console.log(JSON.stringify({
    ok: true, out: outPath, collections: collections.length,
    products: total, matched, unmatchedNames: report.unmatchedNames.length, containsCandidates: containsCandidates.length,
    report: reportPath,
  }, null, 2));
}

main().catch((e) => { console.error('分类匹配失败: ' + e.message); process.exit(1); });