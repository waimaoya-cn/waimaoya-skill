/* eslint-disable */
/**
 * 装修后浏览器实测-共享布局检查表达式（rules #87，v6.30）
 * 提取自 check-rendered-layout.js，供 check-rendered-layout.js 与 qa-rendered-visual.js 共用：
 *   - buildCheckExpr()：返回在浏览器中执行的 IIFE 字符串（含模板默认文案词表）
 *   - evalChecks(data)：把表达式返回值转成问题清单（两处口径一致）
 */
'use strict';

const SAMPLE_PATTERNS = [
  // v7.23：去除品牌/品类演示文案；仅保留通用演示占位短语
  /"It's a total game-changer/i, /Helps you doze off/i, /for parents who could really use/i,
  /All fashion news/i, /Precision engineered for reliability/i, /Discover our premium collection/i,
];
const { loadAllTemplateReferences } = require('./sample-refs');

const { buildExperienceExpr, evaluateExperience } = require('./experience-check');
const { contrastProblem } = require('./hero-contrast');

const HERO_TYPES = ['slider', 'custom-content', 'image-banner', 'hero', 'image-with-text'];

function escapeRegExp(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function buildCheckExpr(identity) {
  let patterns = SAMPLE_PATTERNS.map((r) => r.source).filter((p) => { const tt = String(p || '').replace(/\\\./g, '.').trim(); return tt.length >= 8 && /\s/.test(tt); });
  if (identity) {
    const refs = loadAllTemplateReferences(identity);
    if (refs && refs.size) {
      patterns = [...refs].filter((t) => { const tt = String(t || '').trim(); return tt.length >= 8 && /\s/.test(tt); }).map((t) => escapeRegExp(t.trim()));
    } else {
      console.warn('[render-check] same-family samples missing (identity=' + identity + '), fallback to built-in wordlist');
    }
  }
  const patternJson = JSON.stringify(patterns);
  return `(() => {
  const q = (s) => document.querySelector(s);
  const qa = (s, root) => Array.from((root || document).querySelectorAll(s));
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top) }; };
  const visible = (el) => { if (!el) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.5; };
  const out = { viewport: window.innerWidth };
  const desk = q('[data-screen="f-header__desktop"]') || q('.f-header__desktop') || q('.f-header');
  if (!desk) { out.header = { error: '未找到桌面 header' }; }
  else {
    const inner = desk.querySelector('.f-header__inner') || desk;
    const links = qa('a.f-menu__link--main', desk).filter((a) => {
      const r = a.getBoundingClientRect(); const t = (a.textContent || '').trim();
      return r.width > 20 && r.height > 12 && r.height < 90 && t.length > 0;
    });
    const items = links.map((a) => ({ text: (a.textContent || '').trim(), ...rect(a) }));
    const tops = [...new Set(items.map((i) => i.top))];
    const nav = desk.querySelector('nav, [class*="menu"]');
    out.header = { innerHeight: Math.round(inner.getBoundingClientRect().height), menuCount: items.length, menuRows: tops.length, rowTops: tops, navOverflow: nav && items.length ? Math.max(...items.map((i) => i.x + i.w)) > Math.round(nav.getBoundingClientRect().right) + 1 : false, items };
  }
  const main = q('main, .f-main, #main, .main-content') || document.body;
  const sections = qa('.f-section', main).filter((s) => { const r = s.getBoundingClientRect(); const cs = getComputedStyle(s); return r.width > 100 && cs.display !== 'none' && cs.visibility !== 'hidden'; });
  const first = sections[0];
  out.firstSection = first ? { type: (first.getAttribute('data-section-type') || ''), id: (first.getAttribute('data-section-id') || '').slice(0, 40), h: Math.round(first.getBoundingClientRect().height) } : null;
  out.heroTypeOk = first ? ${JSON.stringify(HERO_TYPES)}.includes((first.getAttribute('data-section-type') || '').toLowerCase()) : false;
  let hero = null;
  if (first && ${JSON.stringify(HERO_TYPES)}.includes((first.getAttribute('data-section-type') || '').toLowerCase())) hero = first;
  if (!hero) hero = sections.find((s) => ${JSON.stringify(HERO_TYPES)}.includes((s.getAttribute('data-section-type') || '').toLowerCase()));
  if (hero) {
    const heroType = (hero.getAttribute('data-section-type') || '').toLowerCase();
    let scope = hero;
    if (heroType === 'slider') {
      // ????? slide?swiper ????????????????? slide
      const active = qa('.swiper-slide-active', hero).filter(visible);
      const slides = qa('.swiper-slide, .f-slide', hero).filter(visible);
      if (active.length) scope = active[0];
      else if (slides.length) scope = slides[0];
    }
    const imgs = qa('img', scope).filter((i) => { const r = i.getBoundingClientRect(); return r.width > 300 && r.height > 300 && visible(i) && r.right > 0 && r.left < window.innerWidth; }).map((i) => ({ src: (i.src || '').slice(0, 90), ...rect(i) }));
    const titles = qa('h1,h2,h3,.f-slide__title,.f-richtext__title', hero).filter((el) => visible(el) && (!el.closest('.swiper-slide, .f-slide') || visible(el.closest('.swiper-slide, .f-slide'))));
    const txt = titles[0] || hero.querySelector('.f-richtext');
    let textColor = null;
    if (txt) textColor = getComputedStyle(txt).color;
    let overlayAlpha = 0, overlayColor = null;
    try {
      const ps = getComputedStyle(hero, '::before');
      overlayColor = ps.backgroundColor;
      const m = String(ps.backgroundColor).match(/rgba?\\(([^)]*)\\)/i);
      if (m) { const n = m[1].split(',').map((x) => parseFloat(x)); if (n.length >= 4) overlayAlpha = n[3]; }
    } catch (_) {}
    const slideOv = hero.querySelector('.f-slide__overlay');
    if (slideOv) {
      const m = String(getComputedStyle(slideOv).backgroundColor).match(/rgba?\\(([^)]*)\\)/i);
      if (m) { const n = m[1].split(',').map((x) => parseFloat(x)); if (n.length >= 4 && n[3] > overlayAlpha) overlayAlpha = n[3]; }
    }
    out.hero = { sectionId: (hero.getAttribute('data-section-id') || '').slice(0, 40), heroType, bigImageCount: imgs.length, bigImages: imgs.slice(0, 3), textColor, overlayColor, overlayAlpha: Math.round(overlayAlpha * 100) / 100 };
  }
  const padOf = (sec) => {
    const py = sec.querySelector('.f-section-py, [class*="section-py"]');
    if (!py) return { pt: 0, pb: 0, has: false };
    const cs = getComputedStyle(py);
    return { pt: parseFloat(cs.paddingTop) || 0, pb: parseFloat(cs.paddingBottom) || 0, has: true };
  };
  const padArr = sections.map((s) => ({ id: (s.getAttribute('data-section-id') || '').slice(0, 30), pad: padOf(s) }));
  const gaps = [];
  for (let i = 0; i < padArr.length - 1; i++) {
    const gap = Math.round(padArr[i].pad.pb + padArr[i + 1].pad.pt);
    gaps.push({ id: padArr[i + 1].id, gap });
  }
  const vgaps = [];
for (let i = 0; i < sections.length - 1; i++) {
  const ar = sections[i].getBoundingClientRect();
  const br = sections[i + 1].getBoundingClientRect();
  const vb = Math.round(br.top - ar.bottom);
  vgaps.push({ id: (sections[i + 1].getAttribute('data-section-id') || '').slice(0, 30), vb });
}
out.sectionGaps = { tooTight: gaps.filter((g) => g.gap < 30), tooLoose: gaps.filter((g) => g.gap > 120), gaps };
out.visualGaps = { tooLoose: vgaps.filter((g) => g.vb > 60), gaps: vgaps };
  // v6.62: 残留检查只扫主内容区，排除页头/页脚等合法导航文案
  let residueRoot = main || document.body;
  try {
    const tmp = (main || document.body).cloneNode(true);
    tmp.querySelectorAll('[class*="price"], [class*="badge"], [class*="sale"], .f-product-card, style, script, noscript').forEach((el) => el.remove());
    residueRoot = tmp;
  } catch (_) {}
  const bodyText = (((residueRoot && residueRoot.innerText) || document.body.innerText) || '').replace(/\\s+/g, ' ');
  const hits = [];
  for (const re of ${patternJson}) {
    const rx = new RegExp(re, 'i');
    if (rx.test(bodyText)) hits.push(re);
  }
  const cjk = (bodyText.match(/[\\u4e00-\\u9fff]/g) || []).length;
  out.textResidue = { hits, cjkCount: cjk };
  const footerEl = q('.f-footer') || q('footer');
  let footerMenuLinks = 0;
  if (footerEl) {
    footerMenuLinks = qa('a[href*="/collections/"], a[href*="/pages/"], a[href*="/blogs/"]', footerEl).filter((a) => visible(a)).length;
  }
  out.footer = { found: !!footerEl, menuLinks: footerMenuLinks };

  // v6.70 rules #118: 渲染级商品卡断言（占位卡/空卡拦截）
  // v6.70: featured-collection/blog-posts 的 section 可能无 data-section-type，按 id/class 兜底识别
  const isGridSec = (s) => {
    const t = (s.getAttribute('data-section-type') || '').toLowerCase();
    const id = (s.getAttribute('data-section-id') || '').toLowerCase();
    const cls = String(s.className || '').toLowerCase();
    return ['featured-collection', 'featured-product-slider', 'f-featured-slider'].includes(t) ||
      id.startsWith('featured-collection') || id.startsWith('featured-product-slider') ||
      cls.includes('f-featured-collection') || cls.includes('f-featured-slider');
  };
  out.productGrids = sections.filter(isGridSec).map((s) => {
    const cards = qa('.f-product-card', s).filter(visible);
    const real = cards.filter((c) => !String(c.className || '').includes('placeholder') && c.querySelector('a[href*="/products/"]'));
    return { sectionId: s.getAttribute('data-section-id'), total: cards.length, real: real.length };
  });
  const collSec = sections.find((s) => { const t = (s.getAttribute('data-section-type') || '').toLowerCase(); const id = (s.getAttribute('data-section-id') || '').toLowerCase(); return t === 'collection-list' || id.startsWith('collection-list') || String(s.className || '').toLowerCase().includes('collection-list'); });
  if (collSec) {
    out.collectionListCards = qa('a[href*="/collections/"]', collSec).filter((el) => { const rr = el.getBoundingClientRect(); return rr.width > 40 && rr.height > 40 && visible(el) && el.querySelector('img'); }).length;
  }
  const blogSec = sections.find((s) => { const t = (s.getAttribute('data-section-type') || '').toLowerCase(); const id = (s.getAttribute('data-section-id') || '').toLowerCase(); return t === 'blog-posts' || id.startsWith('blog-posts') || String(s.className || '').toLowerCase().includes('f-blog-grid'); });
  if (blogSec) {
    const articles = qa('article, [class*="article-card"]', blogSec).filter(visible);
    out.blogCards = { total: articles.length, withTitle: articles.filter((a) => /[\\p{L}\\p{N}]/u.test(a.textContent || '')).length };
  }
  out.experience = ${buildExperienceExpr()};
  return out;
})()`;
}

function evalChecks(data) {
  const problems = [];
  const h = data.header || {};
  if (h.error) problems.push('header: ' + h.error);
  else {
    if (h.menuCount > 0 && h.menuRows > 1) problems.push('header: 一级菜单换行（' + h.menuRows + ' 行），需缩短菜单标签或调整 header_design（rules #79/#87）');
    if (h.innerHeight > 120) problems.push('header: 容器高 ' + h.innerHeight + 'px > 120px（疑似两行）');
    if (h.navOverflow) problems.push('header: 导航横向溢出');
  }
  if (data.heroTypeOk === false) problems.push('hero: 首页第一屏非 hero 类区块（slider/custom-content/image-banner）');
  if (data.hero) {
    if (data.hero.bigImageCount > 1) problems.push('hero[' + data.hero.heroType + ']: 激活大图 ' + data.hero.bigImageCount + ' 张 > 1（同一画面只保留一张背景/主图；slider 按激活页计）');
    const contrast = contrastProblem(data.hero);
    if (contrast) problems.push('hero[' + data.hero.heroType + ']: ' + contrast);
  }
  if (data._evalError) problems.push('eval: ' + String(data._evalError).slice(0, 120));
  if (data.sectionGaps && (data.sectionGaps.tooTight.length || data.sectionGaps.tooLoose.length)) {
    problems.push('spacing: 卡片间距异常（合理范围 30~120px）' + JSON.stringify({ tight: data.sectionGaps.tooTight.slice(0, 4), loose: data.sectionGaps.tooLoose.slice(0, 4) }));
}
if (data.visualGaps && data.visualGaps.tooLoose && data.visualGaps.tooLoose.length) {
  problems.push('spacing: 卡片视觉间距过大（margin/自定义 CSS 造成）' + JSON.stringify(data.visualGaps.tooLoose.slice(0, 4)));
  }
  if (data.textResidue && (data.textResidue.hits.length)) {
    problems.push('text: 模板默认文案残留（非拉丁字符本身合法，语言另做语义核验） ' + JSON.stringify({ hits: data.textResidue.hits.slice(0, 5), cjk: data.textResidue.cjkCount }));
  }

  if (Array.isArray(data.productGrids)) {
    for (const g of data.productGrids) {
      if (g.real < 1) problems.push('product-grid[' + g.sectionId + ']: 无真实商品卡（real=' + g.real + '/total=' + g.total + '，疑似未绑定/类型错误导致占位卡，rules #118）');
    }
  }
  if (data.collectionListCards !== undefined && data.collectionListCards < 1) {
    problems.push('collection-list: 专辑卡未渲染真实链接（带图 /collections/ 链接 <1，rules #118）');
  }
  if (data.blogCards && data.blogCards.total >= 1 && data.blogCards.withTitle < 1) {
    problems.push('blog-posts: 文章卡无内容（total=' + data.blogCards.total + ' withTitle=' + data.blogCards.withTitle + '，疑似博客选择器未绑定，rules #118）');
  }
  if (data.footer && data.footer.found && data.footer.menuLinks < 2) {
    problems.push('footer: 菜单链接渲染过少（' + data.footer.menuLinks + ' < 2，rules #109）');
  }
  if (data.experience) problems.push(...evaluateExperience(data.experience).problems);
  return problems;
}

module.exports = { buildCheckExpr, evalChecks, SAMPLE_PATTERNS, HERO_TYPES };
