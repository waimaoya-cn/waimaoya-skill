/* eslint-disable */
/**
 * 智能建站-商品 Tag 规划与应用（灵活版）
 * 原则：tag 归纳是 AI 决策（按行业动态分析：材质/风格/用途/规格等维度），脚本只做机械执行。
 * 输入（二选一）：
 *   --draft=temp/site-builder/tag-plan-draft.json（推荐，AI 归纳）：{ tags:[{title, productIds}], assignments:[{productId, tags:[title]}] }
 *   --auto：无 draft 时用通用启发式兜底（低置信，按标题关键词，不保证行业适配）
 * 校验：tag title 小写唯一；每 tag ≥2 商品；每商品 1-4 tag（超出截断，不足过滤）。
 * 输出：temp/site-builder/tag-plan.json（可执行）→ product-tag/create + product/update tags 关联。
 * 用法：node scripts/builder/generate-product-tags.js [--draft=...] [--auto] [--data=site-data.json]
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

// v7.23：禁止内置品类/商品词表；tag 归纳必须来自 AI draft（--auto 不再猜测类目，无 draft 时产出空计划）
const FALLBACK_RULES = {};

function fallbackPlan(products) {

  const assignments = [];
  for (const p of products) {
    const t = String(p.title || '').toLowerCase();
    const tags = [];
    for (const dim of Object.values(FALLBACK_RULES)) {
      for (const [reSrc, tag] of dim) {
        if (new RegExp(reSrc, 'i').test(t) && !tags.includes(tag)) tags.push(tag);
        if (tags.length >= 4) break;
      }
      if (tags.length >= 4) break;
    }
    if (tags.length) assignments.push({ productId: p.id, title: p.title, tags: tags.slice(0, 4) });
  }
  return assignments;
}

function main() {
  const args = process.argv.slice(2);
  const draftFile = getArg(args, 'draft', '');
  const dataFile = getArg(args, 'data', require('../base/runtime-context').tempPath('site-builder', 'site-data.json'));
  const useAuto = args.includes('--auto');
  if (!fs.existsSync(dataFile)) { console.error('缺少 site-data.json，请先运行 collect-site-data.js'); process.exit(1); }
  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const products = (data.products || []).filter((p) => p.title && p.status !== 2);

  // 1) 取 AI draft（优先）或兜底
  let assignments = null;
  let source = 'auto-fallback';
  if (draftFile && fs.existsSync(draftFile)) {
    try {
      const draft = JSON.parse(fs.readFileSync(draftFile, 'utf8'));
      assignments = draft.assignments || [];
      source = 'ai-draft';
    } catch (_) {}
  }
  if (!assignments) assignments = fallbackPlan(products);

  // 2) 规范化：tag 小写、每商品 1-4 tag
  assignments = assignments.map((a) => ({
    productId: a.productId,
    title: a.title || '',
    tags: (a.tags || []).map((t) => String(t).toLowerCase().trim()).filter(Boolean).slice(0, 4),
  })).filter((a) => a.tags.length && products.some((p) => p.id === a.productId));

  // 3) tag 池聚合 + 过滤（每 tag ≥2 商品）
  const tagMap = {};
  for (const a of assignments) { for (const tg of a.tags) { (tagMap[tg] = tagMap[tg] || []).push(a.productId); } }
  const keep = new Set(Object.keys(tagMap).filter((k) => tagMap[k].length >= 2));
  const tags = Object.keys(tagMap).sort().filter((k) => keep.has(k)).map((k) => ({ title: k, productIds: tagMap[k] }));
  const filtered = assignments.map((a) => ({ productId: a.productId, title: a.title, tags: a.tags.filter((t) => keep.has(t)) })).filter((a) => a.tags.length);

  const out = {
    generatedAt: new Date().toISOString(),
    source,
    totalProducts: products.length,
    tagPool: tags,
    assignments: filtered,
    summary: { tagCount: tags.length, assignedProducts: filtered.length, droppedTags: Object.keys(tagMap).length - tags.length },
  };
  const outFile = require('../base/runtime-context').tempPath('site-builder', 'tag-plan.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
  console.log(JSON.stringify({ source, tagCount: tags.length, assignedProducts: filtered.length, droppedTags: out.summary.droppedTags, outFile }, null, 2));
}

main();
