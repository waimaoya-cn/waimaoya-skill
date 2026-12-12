#!/usr/bin/env node
/**
 * Section combination selector (theme decoration only, not for site builder)
 *
 * Usage:
 *   node scripts/theme/select-section-combination.js --page-type home --goals hero,trust,select,story,social,convert --industry fashion --density standard --seo 0.8 --geo 0.8 --width container-fluid --top 8
 *   node scripts/theme/select-section-combination.js --card slider
 *   node scripts/theme/select-section-combination.js --theme birox --page-type home ...
 *
 * Knowledge base: docs/theme/sections/<theme>-sections.json (theme defaults to mirox)
 */
'use strict';

const fs = require('fs');
const path = require('path');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i > -1 && process.argv[i + 1] !== undefined) return process.argv[i + 1];
  return def;
}
function flag(name) {
  return process.argv.includes('--' + name);
}
function num(name, def) {
  const v = parseFloat(arg(name, def));
  return isNaN(v) ? def : v;
}

const THEME = arg('theme', 'mirox');
const KB = path.join(__dirname, '..', '..', 'docs', 'theme', 'sections', THEME + '-sections.json');
if (!fs.existsSync(KB)) {
  console.error('[select-section-combination] knowledge base not found: ' + KB);
  console.error('Run the theme section analysis first to generate <theme>-sections.json (see docs/theme/sections/index.md).');
  process.exit(2);
}
const KB_DATA = JSON.parse(fs.readFileSync(KB, 'utf8'));
const CARDS = KB_DATA.cards;

// ---- goal -> cards ----
const ROLES = {
  hero: ['slider', 'image-with-text-2', 'video-hero', 'banner-with-slider', 'slider-video',
    'affiliate-banner-card', 'affiliate_banner_card', 'affiliate_banner_page', 'affiliate-login-card', 'feature-hero', 'popup-video'],
  trust: ['icon-box', 'brand-list', 'brand-grid-list', 'press', 'about-counter', 'testimonials', 'testimonials-2', 'custom-review', 'services-style', 'team-members', 'info-card-list', 'accordion-reviews'],
  select: ['featured-collection', 'collection-list', 'collection-tabs', 'product-tabs', 'collection-showcase',
    'collection-image-showcase', 'cascading-collection', 'cascading-product', 'featured-product-slider',
    'favorite-product-slider', 'product-bundles', 'new-featured-product', 'featured-collection-banner',
    'lookbook', 'hotspots-image', 'gallery', 'multiple-image-with-text', 'multiple-image-with-text-list',
    'image-with-text-1', 'short-video-list', 'aliylbb-recommend-common', 'image-comparison'],
  story: ['image-with-text', 'image-with-text-2', 'image-with-text-tab', 'image-and-text-tab', 'collage-tabs',
    'multiple-image-with-text', 'multiple-image-with-text-list', 'rich-text', 'custom-content', 'video',
    'video-and-text-tab', 'affiliate-text-content-card', 'affiliate-step-icon-card',
    'image-overlay-content-1', 'image-overlay-content-2', 'text-image-swiper', 'hover-image-slider',
    'side-collage-tabs', 'feature-showcase', 'video-feature-list', 'gallery-lightbox', 'portfolio-grid',
    'work-process-grid', 'numbered-services', 'info-card-list', 'accordion-reviews'],
  social: ['testimonials', 'gallery', 'custom-review', 'press', 'brand-list'],
  convert: ['newsletter', 'contact-form', 'contact-form-2', 'promotion-banner', 'promotion-countdown-timer', 'countdown-timer',
    'scrolling-promotion', 'product-bundles', 'new-featured-product', 'compare-highlight',
    'elements-pricing-card', 'maps'],
  info: ['specifications', 'specifications_image', 'collapsible-tabs', 'compare-highlight', 'rich-text',
    'video-and-text-tab', 'affiliate-questions-card', 'accordion-reviews', 'feature-showcase', 'side-collage-tabs'],
  faq: ['collapsible-tabs', 'affiliate-questions-card', 'accordion-reviews'],
};

// ---- canonical cards per goal (used for coverage priority) ----
const CANONICAL = {
  hero: ['slider', 'image-with-text-2', 'video-hero'],
  trust: ['icon-box'],
  select: ['featured-collection', 'collection-list', 'product-tabs', 'collection-tabs'],
  story: ['image-with-text', 'rich-text', 'image-with-text-2'],
  social: ['testimonials', 'gallery'],
  convert: ['newsletter'],
  info: ['specifications', 'collapsible-tabs'],
  faq: ['collapsible-tabs'],
};

// ---- page type allowlist ----
const PAGE_TYPES = {
  home: ['slider', 'image-with-text-2', 'video-hero', 'banner-with-slider', 'slider-video', 'icon-box',
    'featured-collection', 'collection-list', 'collection-tabs', 'product-tabs', 'collection-showcase',
    'collection-image-showcase', 'cascading-collection', 'cascading-product', 'featured-product-slider',
    'favorite-product-slider', 'product-bundles', 'new-featured-product', 'featured-collection-banner',
    'lookbook', 'hotspots-image', 'gallery', 'image-with-text', 'image-with-text-1', 'image-with-text-tab',
    'image-and-text-tab', 'multiple-image-with-text', 'multiple-image-with-text-list', 'rich-text',
    'custom-content', 'custom-code', 'empty-space', 'collage-tabs', 'compare-highlight', 'countdown-timer',
    'promotion-countdown-timer', 'promotion-banner', 'scrolling-promotion', 'newsletter', 'testimonials',
    'brand-list', 'press', 'blog-posts', 'video', 'video-and-text-tab', 'short-video-list', 'custom-review',
    'about-counter', 'services-style', 'specifications', 'specifications_image', 'image-comparison',
    'affiliate-banner-card', 'affiliate_banner_card', 'affiliate_banner_page', 'affiliate-login-card',
    'affiliate-login-2-card', 'affiliate-questions-card', 'affiliate-step-icon-card',
    'affiliate-text-content-card', 'aliylbb-recommend-common'],
  product: ['specifications', 'specifications_image', 'compare-highlight', 'collapsible-tabs', 'testimonials',
    'custom-review', 'product-bundles', 'featured-product-slider', 'favorite-product-slider', 'image-with-text',
    'image-with-text-1', 'image-with-text-2', 'icon-box', 'multiple-image-with-text', 'rich-text',
    'video', 'video-and-text-tab', 'custom-content', 'custom-code', 'empty-space', 'lookbook',
    'hotspots-image', 'new-featured-product', 'gallery', 'image-comparison'],
  collection: ['featured-collection-banner', 'collection-list', 'collection-tabs', 'product-tabs',
    'collection-showcase', 'collection-image-showcase', 'cascading-collection', 'featured-collection',
    'rich-text', 'custom-content', 'custom-code', 'empty-space', 'image-with-text', 'banner-with-slider',
    'icon-box', 'newsletter', 'testimonials', 'brand-list', 'blog-posts', 'scrolling-promotion',
    'countdown-timer', 'promotion-banner', 'video', 'gallery', 'custom-review'],
  page: ['contact-form', 'maps', 'collapsible-tabs', 'rich-text', 'about-counter', 'services-style',
    'image-with-text', 'image-with-text-1', 'image-with-text-2', 'gallery', 'custom-content', 'custom-code',
    'empty-space', 'testimonials', 'brand-list', 'press', 'elements-pricing-card', 'compare-highlight',
    'video', 'video-and-text-tab', 'blog-posts', 'icon-box', 'multiple-image-with-text',
    'multiple-image-with-text-list', 'collage-tabs', 'image-and-text-tab', 'image-with-text-tab',
    'affiliate-questions-card', 'affiliate-text-content-card', 'affiliate-step-icon-card',
    'affiliate-banner-card', 'affiliate_banner_card', 'affiliate_banner_page', 'affiliate-login-card',
    'affiliate-login-2-card', 'specifications', 'specifications_image', 'lookbook', 'hotspots-image',
    'scrolling-promotion', 'countdown-timer', 'promotion-countdown-timer', 'promotion-banner', 'newsletter',
    'slider', 'video-hero', 'banner-with-slider', 'image-comparison'],
  product_description: ['specifications', 'specifications_image', 'image-with-text', 'icon-box',
    'collapsible-tabs', 'custom-review', 'compare-highlight', 'multiple-image-with-text',
    'multiple-image-with-text-list', 'image-with-text-1', 'rich-text', 'custom-content', 'custom-code',
    'empty-space', 'testimonials', 'lookbook', 'hotspots-image', 'video', 'gallery', 'image-comparison',
    'brand-list', 'press'],
};

// ---- industry affinity ----
const INDUSTRY_AFFINITY = {
  fashion: ['lookbook', 'collection-image-showcase', 'cascading-collection', 'cascading-product', 'gallery',
    'image-with-text', 'image-with-text-1', 'rich-text', 'testimonials', 'image-with-text-2'],
  beauty: ['image-comparison', 'lookbook', 'gallery', 'testimonials', 'icon-box', 'image-with-text',
    'custom-review', 'slider'],
  tech: ['specifications', 'specifications_image', 'compare-highlight', 'video-hero', 'video',
    'video-and-text-tab', 'image-with-text-2', 'icon-box', 'product-bundles'],
  b2b: ['about-counter', 'services-style', 'contact-form', 'elements-pricing-card', 'compare-highlight',
    'specifications', 'testimonials', 'brand-list', 'press', 'maps', 'image-with-text'],
  food: ['gallery', 'custom-content', 'rich-text', 'image-with-text', 'testimonials', 'brand-list'],
  sport: ['gallery', 'testimonials', 'featured-collection', 'icon-box', 'image-with-text-2', 'lookbook'],
  luxury: ['slider', 'image-with-text-2', 'lookbook', 'rich-text', 'testimonials', 'brand-list', 'gallery'],
  home_decor: ['gallery', 'hotspots-image', 'lookbook', 'image-with-text', 'featured-collection', 'testimonials'],
};

// ---- SEO / GEO scores (0-3, heuristic, from section analysis) ----
const SEO_HIGH = ['rich-text', 'collapsible-tabs', 'specifications', 'blog-posts', 'image-with-text',
  'custom-content', 'compare-highlight', 'about-counter'];
const SEO_MID = ['slider', 'collection-list', 'featured-collection', 'gallery', 'testimonials', 'lookbook',
  'icon-box', 'image-with-text-2', 'image-with-text-1', 'multiple-image-with-text',
  'multiple-image-with-text-list', 'services-style', 'press', 'product-tabs', 'collection-tabs',
  'collection-showcase', 'collection-image-showcase', 'cascading-collection', 'cascading-product',
  'video-and-text-tab', 'affiliate-questions-card', 'affiliate-text-content-card', 'brand-list',
  'custom-review', 'hotspots-image', 'image-and-text-tab', 'image-with-text-tab', 'collage-tabs',
  'specifications_image'];
const GEO_HIGH = ['collapsible-tabs', 'specifications', 'blog-posts', 'rich-text', 'compare-highlight',
  'lookbook', 'hotspots-image', 'testimonials', 'custom-review', 'affiliate-questions-card'];
const GEO_MID = ['featured-collection', 'collection-list', 'collection-tabs', 'product-tabs',
  'collection-showcase', 'collection-image-showcase', 'cascading-collection', 'cascading-product',
  'image-with-text', 'image-with-text-2', 'image-with-text-1', 'multiple-image-with-text',
  'multiple-image-with-text-list', 'icon-box', 'about-counter', 'services-style', 'brand-list', 'press',
  'custom-content', 'video-and-text-tab', 'contact-form', 'maps', 'new-featured-product', 'product-bundles',
  'specifications_image', 'image-comparison'];

const FULL_BLEED = ['slider', 'image-with-text-2', 'video-hero', 'promotion-banner', 'banner-with-slider',
  'affiliate-banner-card', 'affiliate_banner_card', 'affiliate_banner_page'];
const TAB_CARDS = ['collection-tabs', 'product-tabs', 'collage-tabs', 'image-and-text-tab',
  'image-with-text-tab', 'video-and-text-tab'];
const PROOF_CARDS = ['testimonials', 'brand-list', 'press', 'custom-review'];
const COUNTDOWN_CARDS = ['countdown-timer', 'promotion-countdown-timer'];
const HOME_CORE = ['featured-collection', 'collection-list', 'product-tabs', 'collection-tabs', 'blog-posts'];
const DUP_PAIRS = [
  ['multiple-image-with-text', 'multiple-image-with-text-list'],
  ['image-with-text-tab', 'image-and-text-tab'],
  ['countdown-timer', 'promotion-countdown-timer'],
  ['collection-showcase', 'collection-image-showcase'],
  ['collapsible-tabs', 'affiliate-questions-card'],
  ['image-with-text-1', 'multiple-image-with-text'],
];

function maxRepeat(repeatStr) {
  if (!repeatStr) return 1;
  const m = repeatStr.match(/≤\s*(\d+)/);
  if (m) return parseInt(m[1], 10);
  if (/按需|任意/.test(repeatStr)) return 99;
  if (/全站/.test(repeatStr)) return 1;
  return 1;
}

function roleMatch(card, goals) {
  let hit = 0;
  goals.forEach(g => {
    const list = ROLES[g] || [];
    if (list.includes(card.type)) hit++;
  });
  return hit;
}

function seoScore(type) {
  if (SEO_HIGH.includes(type)) return 3;
  if (SEO_MID.includes(type)) return 2;
  return 1;
}
function geoScore(type) {
  if (GEO_HIGH.includes(type)) return 3;
  if (GEO_MID.includes(type)) return 2;
  return 1;
}

function widthMatch(card, width) {
  const w = card.width_modes || {};
  if (w.recommend === width) return 1;
  if (w.default === width) return 0.5;
  return 0;
}

function buildScore(card, ctx) {
  const { goals, industry, seoW, geoW, width } = ctx;
  let s = 0;
  s += roleMatch(card, goals) * 3.0;
  if (card.card_type === 'system') return -100;
  if (card.type === 'empty-space' || card.type === 'custom-code') return 0;
  const pageList = PAGE_TYPES[ctx.pageType] || PAGE_TYPES.home;
  if (!pageList.includes(card.type)) return -100;
  const aff = INDUSTRY_AFFINITY[industry] || [];
  if (aff.includes(card.type)) s += 1.8;
  if (ctx.pageType === 'home' && HOME_CORE.includes(card.type)) s += 1.2;
  s += seoW * seoScore(card.type) * 0.8;
  s += geoW * geoScore(card.type) * 0.8;
  s += widthMatch(card, width) * 0.6;
  return s;
}

function penalty(card, prev, counts) {
  let p = 0;
  if (prev) {
    if (FULL_BLEED.includes(card.type) && FULL_BLEED.includes(prev.type)) p += 6;
    if (TAB_CARDS.includes(card.type) && TAB_CARDS.includes(prev.type)) p += 4;
    if (PROOF_CARDS.includes(card.type) && PROOF_CARDS.includes(prev.type)) p += 4;
    if (card.type === 'featured-collection' && prev.type === 'featured-collection') p += 5;
    if (COUNTDOWN_CARDS.includes(card.type) && COUNTDOWN_CARDS.includes(prev.type)) p += 4;
    if (card.category && card.category === prev.category && card.category !== '' && card.category !== '图片') p += 1.5;
  }
  for (const pair of DUP_PAIRS) {
    if (pair.includes(card.type)) {
      const other = pair[0] === card.type ? pair[1] : pair[0];
      if (counts[other] > 0) p += 8;
    }
  }
  const limit = maxRepeat(card.combine ? card.combine.repeat : '1');
  if ((counts[card.type] || 0) >= limit) p += 20;
  return p;
}

function orderByRole(types, goals) {
  const order = ['hero', 'trust', 'select', 'story', 'social', 'convert', 'info', 'faq'];
  const ranked = order.filter(g => goals.includes(g));
  const byRole = {};
  types.forEach(t => {
    let best = 99;
    ranked.forEach((g, i) => {
      if ((ROLES[g] || []).includes(t) && i < best) best = i;
    });
    byRole[t] = best;
  });
  let arr = types.slice().sort((a, b) => byRole[a] - byRole[b]);
  const conflict = (a, b) =>
    (FULL_BLEED.includes(a) && FULL_BLEED.includes(b)) ||
    (PROOF_CARDS.includes(a) && PROOF_CARDS.includes(b)) ||
    (TAB_CARDS.includes(a) && TAB_CARDS.includes(b));
  let guard = 0;
  while (guard < arr.length * 3) {
    let moved = false;
    for (let i = 1; i < arr.length; i++) {
      if (conflict(arr[i], arr[i - 1])) {
        const t = arr.splice(i, 1)[0];
        let j = i + 1;
        while (j < arr.length && conflict(t, arr[j - 1])) j++;
        arr.splice(j, 0, t);
        moved = true;
        break;
      }
    }
    if (!moved) break;
    guard++;
  }
  return arr;
}

function recommend() {
  const pageType = arg('page-type', 'home');
  const goals = arg('goals', 'hero,trust,select,story,social,convert').split(',').map(s => s.trim()).filter(Boolean);
  const industry = arg('industry', 'general').toLowerCase();
  const density = arg('density', 'standard');
  const seoW = num('seo', 0.6);
  const geoW = num('geo', 0.6);
  const width = arg('width', 'container-fluid');
  const top = Math.max(4, parseInt(arg('top', '8'), 10) || 8);
  const densityTarget = { minimal: 5, standard: 8, rich: 10, ultra: 13 }[density] || 8;

  const ctx = { pageType, goals, industry, seoW, geoW, width };
  const candidates = CARDS
    .filter(c => c.card_type !== 'system' && c.type !== 'empty-space' && c.type !== 'custom-code')
    .map(c => ({ card: c, s: buildScore(c, ctx) }))
    .filter(x => x.s > -5)
    .sort((a, b) => b.s - a.s);

  const picked = [];
  const counts = {};
  const pickType = (t) => { picked.push(t); counts[t] = (counts[t] || 0) + 1; };
  const bestFor = (goal) => {
    const prev = picked.length ? CARDS.find(c => c.type === picked[picked.length - 1]) : null;
    const pickBest = (pool) => {
      let best = null, bestS = -Infinity;
      for (const x of pool) {
        const p = penalty(x.card, prev, counts);
        if (p >= 20) continue;
        const s = x.s - p;
        if (s > bestS) { bestS = s; best = x.card.type; }
      }
      return best;
    };
    // canonical first (keeps the standard skeleton)
    const canon = (CANONICAL[goal] || []).filter(t => !picked.includes(t));
    const canonPool = canon.map(t => candidates.find(x => x.card.type === t)).filter(Boolean);
    const t1 = pickBest(canonPool);
    if (t1) return t1;
    const pool = candidates.filter(x => !picked.includes(x.card.type) && (ROLES[goal] || []).includes(x.card.type));
    return pickBest(pool);
  };

  // 1) goal coverage: at least one card per goal (layer order)
  const layerOrder = ['hero', 'trust', 'select', 'story', 'social', 'convert', 'info', 'faq'].filter(g => goals.includes(g));
  for (const g of layerOrder) {
    if (picked.length >= densityTarget) break;
    const t = bestFor(g);
    if (t) pickType(t);
  }
  // 2) fill remaining slots
  for (const x of candidates) {
    if (picked.length >= densityTarget) break;
    if (picked.includes(x.card.type)) continue;
    const prev = picked.length ? CARDS.find(c => c.type === picked[picked.length - 1]) : null;
    const p = penalty(x.card, prev, counts);
    if (p >= 6) continue;
    pickType(x.card.type);
  }
  const ordered = orderByRole(picked, goals);
  const detail = ordered.map(t => {
    const c = CARDS.find(x => x.type === t);
    const x = candidates.find(v => v.card.type === t);
    return { type: t, name: c.name_zh, score: Math.round(x.s * 10) / 10 };
  });

  const out = {
    theme: THEME,
    pageType,
    goals,
    industry,
    density,
    targetCardCount: densityTarget,
    widthPreference: width,
    recommended: ordered,
    detail,
    rules: KB_DATA.combinations.rules,
  };
  console.log(JSON.stringify(out, null, 2));
}

function cardInfo(type) {
  const c = CARDS.find(x => x.type === type);
  if (!c) {
    console.error('[select-section-combination] card not found: ' + type);
    console.error('available: ' + CARDS.map(x => x.type).join(', '));
    process.exit(1);
  }
  console.log(JSON.stringify({ theme: THEME, card: c }, null, 2));
}

if (flag('card')) {
  cardInfo(arg('card'));
} else {
  recommend();
}
