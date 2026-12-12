/* eslint-disable */
/**
 * 智能建站-内容策略校验（rules #93，v6.32，用户规则 666.txt）
 * 按店铺类型（B2C/B2B）校验自定义页面清单与博客文章类型：
 *   - 依据本轮 page-plan 的业务角色、问题覆盖与交付证据，不固定页数或英文名称
 *   - 待资料/未验收项明确返回 pending；博客继续其独立规范
 *   - 博客标题含 B2C/B2B 信号词比例（软指标，低比例 warnings）
 * 用法：node scripts/builder/check-content-strategy.js <theme_id>
 * 退出码：0=通过（无 problems）| 1=参数错误 | 2=存在 problems（硬门禁）
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

const B2C_BLOG_SIGNALS = ['guide', 'how to', 'best', 'comparison', 'vs', 'tips', 'ideas', 'review', 'choose'];
const B2B_BLOG_SIGNALS = ['manufacturer', 'supplier', 'factory', 'wholesale', 'oem', 'odm', 'process', 'industry', 'case study', 'market'];

function load(args) {
  const sdFile = getArg(args, 'site-data', require('../base/runtime-context').tempPath('site-builder', 'site-data.json'));
  if (!fs.existsSync(sdFile)) throw new Error('缺少 temp/site-builder/site-data.json（先运行 collect-site-data.js）');
  const sd = JSON.parse(fs.readFileSync(sdFile, 'utf8'));
  const pages = sd.pages || [];
  const blogs = sd.blog_articles || sd.blogArticles || [];
  return {
    shopType: Number((sd.shop && sd.shop.shopType) || sd.shopType || 0),
    pageTexts: pages.map((p) => ((p.title || '') + ' ' + (p.handle || '')).toLowerCase()),
    blogTitles: blogs.map((b) => String(b.title || b.name || '').toLowerCase()).filter(Boolean),
  };
}

function match(texts, re) {
  return texts.some((t) => re.test(t));
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  if (themeId && !/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/builder/check-content-strategy.js <theme_id>');
    process.exit(1);
  }
  const { shopType, pageTexts, blogTitles } = load(args);
  const problems = [];
  const warnings = [];
  const missing = [];
  const forbiddenPresent = [];

  // Stable business roles replace fixed page counts and English-title matching.
  const planFile = getArg(args, 'page-plan', require('../base/runtime-context').tempPath('site-builder', 'page-plan.json'));
  const pagePlan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  const pageReport = await require('./check-page-plan').checkPagePlan(pagePlan, {
    phase: args.includes('--phase=available') ? 'available' : 'final',
    businessGaps: args.includes('--phase=available') ? require('./delivery-policy').loadBusinessGaps(path.dirname(planFile)) : [], baseDir: path.dirname(planFile),
    readPage: async (id) => {
      const response = await api.request('POST', '/api/skill/page/info?id=' + id);
      if (Number(response?.code) !== 200) throw new Error('page/info readback failed');
      return response.data;
    }
  });
  if (pagePlan.shop_type !== shopType) problems.push('page-plan shop_type differs from current site-data');
  problems.push(...pageReport.problems);
  if (!args.includes('--phase=available') && pageReport.pending.length) problems.push('Page/GMC business data or delivery remains pending; see pageReport.pending');
  warnings.push(...pageReport.warnings);
  const required = pageReport.requiredRoles || [];

  // 博客信号词比例（软指标）
  const signals = shopType === 20 ? B2B_BLOG_SIGNALS : B2C_BLOG_SIGNALS;
  let blogSignalRatio = null;
  if (blogTitles.length) {
    const hit = blogTitles.filter((t) => signals.some((s) => t.includes(s))).length;
    blogSignalRatio = Math.round((hit / blogTitles.length) * 100) / 100;
    if (blogSignalRatio < 0.5) warnings.push('博客标题与 ' + (shopType === 20 ? 'B2B' : 'B2C') + ' 信号词匹配率过低: ' + blogSignalRatio + '（' + hit + '/' + blogTitles.length + '）');
  }

  // v6.64: 博客正文完整性（rules #111）
  const blogProblems = [];
  const onlyPlanned = args.includes('--blog-scope=manifest');
  const plannedBlogs = onlyPlanned ? new Set((JSON.parse(fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'stage-data-manifest.json'), 'utf8')).objects || []).filter(o => o.kind === 'blog_article').map(o => Number(o.id))) : null;
  try {
    let bPage = 1, bTotal = 0;
    const seen = new Set();
    do {
      const br = await api.request('POST', '/api/skill/blog-article/list?pageNum=' + bPage + '&pageSize=100');
      if (Number(br.code) !== 200) throw Error('blog list failed: ' + br.code);
      const bd = br.data || {};
      const blist = bd.list || [];
      bTotal = bd.total || blist.length;
      if (!blist.length && seen.size < bTotal) throw Error('Incomplete blog pagination');
      for (const a of blist) {
        if (seen.has(Number(a.id))) throw Error('Repeated blog pagination');
        seen.add(Number(a.id));
        if (plannedBlogs && !plannedBlogs.has(Number(a.id))) continue;
        const response = await api.request('POST', '/api/skill/blog-article/info?id=' + a.id);
        if (Number(response.code) !== 200) throw Error('blog info failed: ' + response.code);
        const info = response.data || {};
        const body = String(info.body_html || '');
        const words = (body.replace(/<[^>]+>/g, ' ').match(/[A-Za-z0-9][A-Za-z0-9''-]*/g) || []).length;
        if (Number(info.is_published) === 2) continue;
        if (!body) blogProblems.push({ articleId: a.id, title: info.title, problem: '正文为空（rules #111）' });
        else if (/^en(?:[-_]|$)/i.test(pagePlan.language || '') && words < 500) blogProblems.push({ articleId: a.id, title: info.title, problem: '正文词数 ' + words + ' < 500（rules #111）' });
        if (!String(info.summary_html || '').trim()) blogProblems.push({ articleId: a.id, title: info.title, problem: '摘要为空（rules #111）' });
        if (!info.meta_title || !info.meta_description) blogProblems.push({ articleId: a.id, title: info.title, problem: 'meta 不完整（rules #111）' });
      }
      bPage++;
    } while (seen.size < bTotal && bTotal > 0);
  } catch (error) { problems.push('Blog verification incomplete: ' + error.message); }
  problems.push(...blogProblems.map((b) => 'blog ' + b.articleId + ' (' + (b.title || '') + '): ' + b.problem));
  const out = {
    themeId,
    shopType,
    required,
    forbidden: [],
    pageReport,
    missing,
    forbiddenPresent,
    blogSignalRatio,
    warnings,
    problems,
    blogProblems,
    ok: problems.length === 0,
  };
  console.log(JSON.stringify(out, null, 2));
  process.exit(out.ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
