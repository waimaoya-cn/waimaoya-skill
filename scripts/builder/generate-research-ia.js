/* eslint-disable */
/**
 * 智能建站-行业信息架构归纳（v11）
 * 输入：temp/site-builder/research-raw.json（AI 搜索后逐站结构化写入）
 *   { "sites": [ { url, name, type(brand|manufacturer|industry|niche-store|supplier),
 *       menus[], menus_2nd{一级:二级[]}, pages[], collections[],
 *       homepage{hero,sections[]}, seo{title_pattern,keywords[],has_schema,has_faq,has_blog},
 *       geo{strengths[]} } ] }
 * 输出：temp/site-builder/research-ia.json
 *   menuTree（行业类目树）/ collectionDims（专辑维度）/ pageTypes（行业页面）
 *   contentTopics（内容机会）/ seoPatterns（关键词布局+GEO 优势）/ sourceConfidence
 * 用法：node scripts/builder/generate-research-ia.js [--raw=temp/site-builder/research-raw.json]
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function freq(items) {
  const m = {};
  for (const it of items || []) { const k = String(it || '').trim().toLowerCase(); if (k) m[k] = (m[k] || 0) + 1; }
  return m;
}

function topByFreq(m, min) {
  return Object.entries(m).filter(([, c]) => c >= min).sort((a, b) => b[1] - a[1]).map(([k, c]) => ({ name: k, count: c }));
}

function main() {
  const args = process.argv.slice(2);
  const rawFile = getArg(args, 'raw', require('../base/runtime-context').tempPath('site-builder', 'research-raw.json'));
  if (!fs.existsSync(rawFile)) { console.error('缺少 research-raw.json（AI 搜索后逐站写入），请先完成阶段 2 搜索'); process.exit(1); }
  const raw = JSON.parse(fs.readFileSync(rawFile, 'utf8'));
  const sites = raw.sites || [];
  const n = sites.length;
  if (!n) { console.error('research-raw.json 无站点数据'); process.exit(1); }
  const minFreq = Math.max(1, Math.ceil(n * 0.2));

  // menuTree：一级菜单频次 + 二级聚合
  const menuFreq = freq(sites.flatMap((s) => s.menus || []));
  const menuTree = topByFreq(menuFreq, minFreq);
  const secondFreq = {};
  for (const s of sites) {
    const m2 = s.menus_2nd || {};
    for (const [parent, children] of Object.entries(m2)) {
      for (const c of children || []) { const k = parent + '|' + c; secondFreq[k] = (secondFreq[k] || 0) + 1; }
    }
  }
  const menuTree2nd = topByFreq(secondFreq, Math.max(1, Math.ceil(n * 0.15)));

  // 专辑维度：由 AI 在 research-raw 的 collections 中标注 dimension（{name, dimension}）；无标注则输出高频专辑词，framework 的 AI 按行业判断
  const dimSet = new Set();
  const collFreq = {};
  for (const s of sites) {
    for (const c of s.collections || []) {
      if (c && typeof c === 'object') {
        if (c.dimension) dimSet.add(String(c.dimension).toLowerCase());
        if (c.name) { const k = String(c.name).toLowerCase(); collFreq[k] = (collFreq[k] || 0) + 1; }
      } else {
        const k = String(c).toLowerCase(); collFreq[k] = (collFreq[k] || 0) + 1;
      }
    }
  }
  const collectionDims = [...dimSet];
  const topCollections = topByFreq(collFreq, Math.max(1, Math.ceil(n * 0.15))).slice(0, 12).map((t) => t.name);

  // pageTypes：行业页面频次
  const pageFreq = freq(sites.flatMap((s) => s.pages || []));
  const pageTypes = topByFreq(pageFreq, minFreq).map((p) => p.name);

  // contentTopics：GEO 优势 + 页面中的内容型页面
  const geoFreq = freq(sites.flatMap((s) => (s.geo && s.geo.strengths) || []));
  const contentKeywords = ['guide', 'faq', 'comparison', 'vs', 'how to', 'blog', 'article', 'tutorial', 'lookbook', 'size guide', 'material guide'];
  const contentTypes = pageTypes.filter((p) => contentKeywords.some((k) => p.includes(k)));
  const contentTopics = topByFreq(geoFreq, 1).map((g) => g.name).concat(contentTypes.slice(0, 6));

  // seoPatterns：关键词布局 + 结构化/GEO 采用率
  const kwFreq = freq(sites.flatMap((s) => (s.seo && s.seo.keywords) || []));
  const schemaCount = sites.filter((s) => s.seo && s.seo.has_schema).length;
  const faqCount = sites.filter((s) => s.seo && s.seo.has_faq).length;
  const blogCount = sites.filter((s) => s.seo && s.seo.has_blog).length;
  const seoPatterns = {
    topKeywords: topByFreq(kwFreq, 1).slice(0, 10).map((k) => k.name),
    titlePattern: (topByFreq(freq(sites.map((s) => s.seo && s.seo.title_pattern)), 1).map((t) => t.name) || []).slice(0, 3),
    schemaAdoption: schemaCount + '/' + n,
    faqAdoption: faqCount + '/' + n,
    blogAdoption: blogCount + '/' + n,
  };

  const out = {
    generatedAt: new Date().toISOString(),
    sourceSites: n,
    sourceConfidence: n >= 15 ? 'high' : n >= 8 ? 'medium' : 'low',
    menuTree: menuTree.slice(0, 12),
    menuTree2nd: menuTree2nd.slice(0, 12),
    collectionDims,
    topCollections,
    pageTypes: pageTypes.slice(0, 12),
    contentTopics: [...new Set(contentTopics)].slice(0, 12),
    seoPatterns,
  };
  const outFile = require('../base/runtime-context').tempPath('site-builder', 'research-ia.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
  console.log(JSON.stringify({
    sourceSites: n, confidence: out.sourceConfidence,
    menuTree: out.menuTree.length, collectionDims, topCollections: topCollections.length, pageTypes: out.pageTypes.length,
    contentTopics: out.contentTopics.length, outFile,
  }, null, 2));
}

main();
