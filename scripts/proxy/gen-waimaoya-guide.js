/* eslint-disable */
/**
 * gen-waimaoya-guide.js — 从 WaiMaoYa 官方帮助文档归纳生成 docs/waimaoya 问答知识库（v6.79）
 * 用法：node scripts/proxy/gen-waimaoya-guide.js <system-doc目录> <system-2-doc目录>
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(SKILL_ROOT, 'docs', 'waimaoya');

const CURATED_PLUGIN = {
  'addons-base-blog': 'blog', 'addons-base-custom-script': 'scripttag',
  'addons-base-google-seo-struct': 'goseo', 'addons-base-notice-email': 'notice',
  'addons-base-site-seo': 'siteseo', 'addons-base-sitemap': 'sitemap',
  'addons-block-access': 'blockaccess', 'addons-country-code-popup': 'autocurrency',
  'addons-custom-file': 'customfile', 'addons-customervip': 'customervip',
  'addons-generate-skus': 'generatesku', 'addons-google-cookies': 'gcookie',
  'addons-insurance': 'insurance', 'addons-japan-checkout': 'japancheckout',
  'addons-order-remark': 'orderremark', 'addons-prodlist': 'prodlistattr',
  'addons-product-description-diy': 'proddescdiy', 'addons-product-faq': 'prodfaq', 'addons-product-ico': 'prodlabel',
  'addons-sizechart': 'sizechart', 'addons-upload-file': 'fileupload',
  'ai-auto-blog': 'autoblog', 'ai-auto-review': 'autoreview',
  'ai-chatgpt-ai': 'chatgpthelper', 'ai-chatgpt': 'chatgpt', 'ai-helper': 'chatgpthelper',
  'ai-create-image': 'aiprodimageedit', 'ai-cutout-image': 'cutoutimage', 'ai-company': 'aiprospector',
  'ai-product-description-generate': 'aiproddesc', 'ai-product-generate-video': 'aiprodvideo',
  'ai-product-image-merge': 'aiprodimgmerge', 'ai-product-meta-generate': 'aiprodmeta',
  'ai-product-system': 'aiproduct', 'ai-product-text-template': 'aiproduct',
  'ai-product-title-generate': 'aiprodtitle', 'ai-product-upload': 'aiproduct',
  'ai-product': 'aiproduct', 'ai-site': 'aisite',
  'ai-text-translate': 'translateimage', 'ai-translate-image': 'translateimage',
  'ai-theme-diy-card': 'aitheme', 'ai-theme-diy-one': 'aitheme', 'ai-theme-diy': 'aitheme',
  'market-affiliate-front': 'affiliate', 'market-affiliate-manager': 'affiliate', 'market-affiliate': 'affiliate',
  'market-bing-ads': 'bing', 'market-bing-clarity': 'bing', 'market-bing': 'bing',
  'market-facebook-feed': 'facebook', 'market-facebook-pixel': 'facebook', 'market-facebook': 'facebook',
  'market-Goaffpro': 'goaffpro',
  'market-google-advertise-b2b': 'google', 'market-google-advertise-strong': 'google',
  'market-google-advertise': 'google', 'market-google-analysis': 'google',
  'market-google-feed': 'google', 'market-google': 'google',
  'market-mambasms': 'mambasms', 'market-omnisend': 'omnisend',
  'market-pinterest-ads': 'pinterest', 'market-pinterest': 'pinterest',
  'market-rebate': 'rebate', 'market-seckill': 'seckill',
  'market-shareasale': 'shareasale', 'market-simprosysapis': 'simprosysapis', 'market-tiktok': 'tiktok',
  'strong-address-auto-complete': 'autoaddress', 'strong-batch-edit': 'prodbtmodify',
  'strong-batch-product-video': 'prodvideo', 'strong-currency': 'currency',
  'strong-facebook-login': 'fblogin', 'strong-google-login': 'googlelogin',
  'strong-language': 'language', 'strong-livechat': 'livechat',
  'strong-shipping': 'prodshipping', 'strong-storage': 'cloudstorage',
  'sync-data-alibaba-1688-daicai': 'aliylbb', 'sync-data-alibaba-1688': 'aliylbb',
  'sync-data-caiji': 'cjalibaba', 'sync-data-dianxiaomi': 'erpdianxiaomi',
  'sync-data-shopify-export': 'shopifyexport', 'sync-data-shopify': 'shopify',
  'sync-data-store-sync': 'storesync',
  'erp-dianxiaomi': 'erpdianxiaomi', 'erp-jst': 'erpjst',
  'customized-dress-custom': 'dressattr', 'customized-glasses-lenses': 'glasses',
  'customized-product-custom': 'customeow',
  '1688-search-api': 'aliylbbsearch', '1688-tj-api': 'aliylbbrecommend',
  'product-prod-review': 'prodreview', 'product-group-buy': 'groupbuy',
  'product-group': 'prodgroup', 'product-coll-sort': 'collsort',
  'product-coll-advertise': 'colladvertise', 'product-third-buy': 'thirdbuy',
  'product-wholesale': 'wholesale', 'product-block-price': 'blockprice',
  'product-variant-image': 'variantimage', 'product-variant-main-image': 'collvariantimage',
  'product-variant-mutil-images': 'variantmutilimage', 'product-shipping': 'prodshipping',
  'product-payment-secure-icon': 'securepay', 'product-short-video': 'shortvideo',
  'product-web-image-to-local': 'webimglocal', 'product-online-csv-edit': 'prodcsvedit',
  'product-mutil-lang-import': 'prodlangimport', 'product-order-strong-recall': 'emailrecall',
  'product-download-file': 'proddlfile', 'product-favorite': 'prodfavorite',
  'product-cj-alibaba': 'cjalibaba', 'product-cj-shopify': 'cjshopify',
  'product-cj-shopify-csv': 'cjshopifycsv', 'product-airwallex-order-export': 'orderairexport',
  'product-top-search-bar': 'searchbar',
  'order-tips': 'ordertips', 'order-virtual-shipping': 'virtualshipping',
  'barrage': 'barrage', 'customer-country-redirect': 'countryredirect',
  'order-invoice': 'orderinvoice', 'product-image-convert-webp': 'imagetowebp',
  'product-view-history': 'prodviewed', 'sku-generate': 'generatesku',
  'waterfallreview-review': 'waterfallreview',
  'atmosphere': 'atmosphere', 'cart-limit': 'cartlimit', 'color-card': 'colorcard',
  'contacts-form': 'contactsform', 'customeow-config': 'customeow',
  'customeow-create-product-sku': 'customeow', 'customeow-create-product': 'customeow',
  'customeow-mutil-product': 'customeow', 'customeow-order-sync': 'customeow', 'customeow': 'customeow',
  'ip-cloak-domain-data': 'ipcloak', 'ip-cloak-logic': 'ipcloak', 'ip-cloak-manager': 'ipcloak',
  'ip-cloak-params': 'ipcloak', 'ip-cloak-qa': 'ipcloak', 'ip-cloak-site-ab': 'ipcloak',
  'ip-cloak-site-new': 'ipcloak', 'ip-cloak-third': 'ipcloak', 'ip-cloak': 'ipcloak',
  'offline-pay': 'offlinepay', 'paypal-random': 'paypalrandom', 'plc': 'plc',
  'popup': 'popup', 'prod-attr': 'prodattr', 'prodban': 'prodban',
  'site-ck': 'sitecloak', 'site-doctor': 'doctor', 'variant-fold': 'variantfold',
  'variant-remark': 'variantremark', 'wx-login-and-share': 'wechat',
  'url-redirect': 'url-redirect', 'theme-ell': 'theme_b2c_ell', 'theme-b2b-sky': 'theme_b2b_sky', 'cloudflare-saas-admin': 'cfsaas',
  'cloudflare-saas-manager-saas-not-use': 'cfsaas', 'cloudflare-saas-manager-saas-open': 'cfsaas',
  'cloudflare-saas-manager-saas-special': 'cfsaas', 'cloudflare-saas-manager-saas': 'cfsaas',
  'cloudflare-saas-manager': 'cfsaas', 'cloudflare-saas': 'cfsaas',
  'typesense-about': 'searchengines', 'typesense-config': 'searchengines',
  'typesense-info': 'searchengines', 'typesense-install': 'searchengines', 'typesense': 'searchengines',
  'page': 'page', 'custom': 'page'
};

const PAYMENT_GATEWAYS = new Set(['cod', 'paypal', 'stripe', 'asiabill', 'pingpong', 'onerway', 'wintopay', 'paydollar', 'alipay', 'checkout', 'payssion', 'airwallex', 'useepay', 'komoju', 'lianlianpay', 'netnewpower']);

const PAYMENT_METHODS = ['货到付款', 'PayPal', 'Stripe', 'Checkout', 'AsiaBill', 'OneRway', 'Wintopay', '支付宝（Alipay）', 'Payssion', '好易联（Easylink）', 'Oceanpayment（钱海）', 'Airwallex（空中云汇）', 'USEEPAY', 'KOMOJU', '连连支付', '线下支付', 'NetNewPower（新动力支付）', '博雅支付', '锦鲤支付', 'PayZL'];
const SYSTEM_DIRECT = { 'data': 'statistics', 'discount': 'discount', 'inquire': 'quote', 'menu': 'shop', 'shop': 'shop', 'order': 'order', 'product': 'products', 'customer': 'customer', 'config': 'setting', 'collection-list': 'products', 'finance': 'finance', 'admin-order-manage': 'order', 'coupon': 'discount', 'shipping-and-order': 'order', 'data-customer': 'statistics', 'data-order': 'statistics', 'data-product': 'statistics', 'system-AI': 'ai_menu' };

const SYSTEM_MODULES = {
  products: 'products', product: 'products',
  order: 'order', customer: 'customer', config: 'setting', setting: 'setting',
  shop: 'shop', data: 'statistics', discount: 'discount', inquire: 'quote',
  finance: 'finance'
};

function stripImages(md) {
  return md.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/<img[^>]*>/gi, '').replace(/[ \t]*\n{2,}/g, '\n\n');
}

function parseMd(md) {
  const lines = md.split(/\r?\n/);
  const title = (lines[0] || '').replace(/^#+\s*/, '').trim();
  const sections = [];
  let cur = null;
  const pushCur = () => { if (cur && cur.body.trim()) sections.push(cur); };
  for (const raw of lines.slice(1)) {
    const line = raw.trimEnd();
    const h = line.match(/^(#{2,6})\s+(.*)$/);
    if (h) {
      pushCur();
      cur = { level: Math.min(h[1].length, 4), title: h[2].trim(), body: '' };
    } else if (/^={3,}\s*$/.test(line)) {
      continue;
    } else {
      if (!cur) { cur = { level: 2, title: '说明', body: '' }; }
      cur.body += line + '\n';
    }
  }
  pushCur();
  return { title, sections };
}

function extractFaq(body) {
  const parts = [];
  const re = /(问题[:：]?|问[:：]?|注意[:：]?\d*|答[:：]?)([^\n]*)/g;
  let m;
  while ((m = re.exec(body))) parts.push(m[0].trim());
  return parts.slice(0, 8);
}

function domainOf(base) {
  // v6.81：排除服务端后台/版本/其他/cloudflare丢弃/openapi明细；install 恢复纳入
  if (/^waimaoya-merchant-admin-strong-copy-store$/.test(base)) return 'exclude';
  if (/^waimaoya-admin-/.test(base)) return 'exclude';
  if (/^waimaoya-merchant-admin-admin/.test(base)) return 'exclude';
  if (/^waimaoya-shop-server-/.test(base)) return 'exclude';
  if (/^waimaoya-version-/.test(base)) return 'exclude';
  if (/^waimaoya-other$/.test(base)) return 'exclude';
  if (/^waimaoya-(admin|shop-server|version)$/.test(base)) return 'exclude';
  if (/^waimaoya-shop-(banqian|b2b|b2b-best-way|best-going|console|system-config-params|auth-domain-and-shop-domain)$/.test(base)) return 'exclude';
  if (/^waimaoya-shop-helper-cloudflare-(hand|daili|www|page-cache|change-domain-error)$/.test(base)) return 'exclude';
  if (/^waimaoya-shop-helper-cloudflare$/.test(base)) return 'exclude';
  if (/^waimaoya-shop-openapi-.+/.test(base)) return 'exclude';
  if (/^waimaoya-liquid-theme-/.test(base)) return 'theme';
  if (/^waimaoya-shop-helper-/.test(base)) return 'ops';
  if (/^waimaoya-install/.test(base)) return 'ops';
  if (/^waimaoya-(about|waimaoya-about)$/.test(base)) return 'about';
  if (/^waimaoya-system-(about|video|news|ai-zhishiku)$/.test(base)) return 'about';
  if (/^waimaoya-shop-webhook/.test(base)) return 'webhook';
  if (/^waimaoya-shop-openapi$/.test(base)) return 'openapi';
  if (/^waimaoya-shop-payment$/.test(base)) return 'payment';
  if (/^waimaoya-merchant-admin-addons-base$/.test(base)) return 'misc';
  if (/^waimaoya-merchant-admin-(page|custom|theme|url-redirect|strong-copy-store)$/.test(base)) return 'misc';
  if (/^waimaoya-merchant-data-/.test(base)) return 'system';
  if (/^waimaoya-merchant-admin-(addons|ai|market|strong|sync-data|erp|customized|1688)-/.test(base)) return 'plugin';
  if (/^waimaoya-merchant-admin-(product|order|customer|config|shop|data|discount|inquire|finance)(?:-|$)/.test(base)) return 'system';
  if (/^waimaoya-merchant-admin-(addons|ai|market|strong|sync-data)(-base)?$/.test(base)) return 'misc';
  if (/^waimaoya-merchant-admin-main$/.test(base)) return 'misc';
  if (/^waimaoya-merchant-admin-admin/.test(base)) return 'ops';
  if (/^waimaoya-merchant-admin-system-AI/.test(base)) return 'system';
  if (/^waimaoya-merchant-admin-system-/.test(base)) return 'misc';
  if (/^waimaoya-merchant-admin-(collection-list|coupon|menu|shipping-and-order)$/.test(base)) return 'system';
  if (/^waimaoya-merchant-admin-theme/.test(base)) return 'plugin';
  if (/^waimaoya-merchant-(admin|main)$/.test(base)) return 'misc';
  if (/^waimaoya-merchant-/.test(base)) return 'plugin';
  if (/^waimaoya-shop-/.test(base)) return 'misc';
  if (/^waimaoya-system-/.test(base)) return 'misc';
  return 'misc';
}

function systemModuleOf(base) {
  const m = base.match(/^waimaoya-merchant-admin-(product|order|customer|config|shop|data|discount|inquire|finance)(?:-|$)/);
  return m ? SYSTEM_MODULES[m[1]] : null;
}

function pluginSlugOf(base) {
  const m = base.match(/^waimaoya-merchant-admin-(.*)$/);
  if (m) return m[1];
  const m2 = base.match(/^waimaoya-merchant-(?!admin|main)(.*)$/);
  if (m2) return m2[1];
  return base;
}

function opsTopicOf(base) {
  const m = base.match(/^waimaoya-shop-helper-(.*)$/);
  if (m) return (m[1].split('-')[0] || 'misc').toLowerCase();
  if (/^waimaoya-merchant-admin-admin-/.test(base)) return 'admin';
  if (/^waimaoya-install-/.test(base)) return 'install';
  if (/^waimaoya-admin-/.test(base)) return 'admin';
  return 'misc';
}

function themeTailOf(base) {
  return (base.replace(/^waimaoya-liquid-theme-?/, '') || 'index').toLowerCase();
}

function miscTopicOf(base) {
  if (/^waimaoya-merchant-admin-(addons|ai|market|strong|sync-data)(-base)?$/.test(base)) return 'plugin-overview';
  if (/^waimaoya-merchant-admin-main$/.test(base)) return 'merchant-admin';
  if (/^waimaoya-merchant-admin-(page|custom)$/.test(base)) return 'page';
  if (/^waimaoya-merchant-admin-theme$/.test(base)) return 'theme-overview';
  if (/^waimaoya-merchant-admin-url-redirect$/.test(base)) return 'other';
  if (/^waimaoya-merchant-admin-strong-copy-store$/.test(base)) return 'copy-store';
  if (/^waimaoya-merchant-admin-addons-base$/.test(base)) return 'plugin-overview';
  if (/^waimaoya-shop-openapi-/.test(base)) return 'openapi';
  if (/^waimaoya-shop-webhook-/.test(base)) return 'webhook';
  if (/^waimaoya-version-/.test(base)) return 'version-update';
  if (/^waimaoya-shop-front-/.test(base)) return 'shop-front';
  if (/^waimaoya-shop-console-/.test(base)) return 'shop-console';
  if (/^waimaoya-shop-qa-/.test(base)) return 'faq';
  if (/^waimaoya-shop-question-/.test(base)) return 'faq';
  if (/^waimaoya-shop-note-/.test(base)) return 'note';
  if (/^waimaoya-shop-server-/.test(base)) return 'server';
  if (/^waimaoya-shop-payment/.test(base)) return 'payment';
  return 'other';
}

function trimBody(body, limit) {
  const t = body.replace(/\n{3,}/g, '\n\n').trim();
  const lim = limit || 1500;
  if (t.length <= lim) return t;
  let cut = t.slice(0, lim);
  // 不切断行：扩展到最近的行尾
  const nl = t.indexOf('\n', lim);
  if (nl > 0 && nl - lim < 200) cut = t.slice(0, nl);
  // 剥离未闭合的 markdown 链接尾巴
  cut = cut.replace(/\[[^\]\n]*$/, '').replace(/\]\([^)\n]*$/, '').trimEnd();
  return cut + '\n\n…（完整内容见源文档）';
}

function buildPluginDoc(identity, plugin, srcDocs, sources) {
  const typeName = { 1: '基础应用', 2: '功能增强', 3: '营销推广', 5: '同步工具', 7: '模板', 8: '行业定制', 9: '收款支付', 10: '订单物流', 11: 'AI-人工智能' };
  const L = [];
  L.push('# ' + plugin.name + '（' + identity + '）');
  L.push('');
  L.push('> 店铺类型：' + (plugin.is_b2c ? 'B2C' : '') + (plugin.is_b2c && plugin.is_b2b ? ' / ' : '') + (plugin.is_b2b ? 'B2B' : '') + ' ｜ 类型：' + (typeName[plugin.type] || plugin.type) + ' ｜ addons_type=' + plugin.addons_type);
  L.push('');
  L.push('## 功能简介');
  L.push('');
  L.push(plugin.description || '（暂无官方简介）');
  L.push('');
  L.push('## 如何进入');
  L.push('');
  if (plugin.pages && plugin.pages.length) {
    L.push('| 页面路径 | 菜单名称 |');
    L.push('|------|------|');
    for (const p of plugin.pages) {
      const n = typeof p.name === 'object' ? p.name.text : p.name;
      L.push('| `' + p.path + '` | ' + n + ' |');
    }
  } else {
    L.push('（该插件无独立后台页面）');
  }
  L.push('');
  L.push('## 操作步骤');
  L.push('');
  if (srcDocs.length) {
    for (const d of srcDocs) {
      for (const s of d.sections) {
        L.push('### ' + s.title);
        L.push('');
        L.push(trimBody(s.body));
        L.push('');
      }
    }
  } else {
    L.push('（官方指南暂无该插件的详细操作文档）');
  }
  L.push('');
  L.push('## 常见问题');
  L.push('');
  const faqs = [];
  for (const d of srcDocs) for (const s of d.sections) faqs.push(...extractFaq(s.body));
  const uniqFaqs = [...new Set(faqs)];
  if (faqs.length) {
    for (const f of uniqFaqs.slice(0, 8)) L.push('- ' + f);
  } else {
    L.push('（暂无常见问题记录）');
  }
  L.push('');

  return L.join('\n');
}

function buildSystemDoc(identity, mod, srcDocs, sources, summary) {
  const L = [];
  const name = typeof mod.name === 'object' ? mod.name.text : mod.name;
  L.push('# ' + name + '（' + identity + '）');
  L.push('');
  L.push('> 店铺类型：' + (mod.is_b2c ? 'B2C' : '') + (mod.is_b2c && mod.is_b2b ? ' / ' : '') + (mod.is_b2b ? 'B2B' : '') + ' ｜ 一级菜单');
  L.push('');
  L.push('## 功能简介');
  L.push('');
  L.push(summary || '商家端后台一级菜单，包含以下二级页面。');
  L.push('');
  L.push('## 页面入口');
  L.push('');
  L.push('| 页面路径 | 菜单名称 | B2C | B2B |');
  L.push('|------|------|:---:|:---:|');
  for (const p of mod.pages) {
    const n = typeof p.name === 'object' ? p.name.text : p.name;
    L.push('| `' + p.path + '` | ' + n + ' | ' + (p.is_b2c ? '✓' : '✗') + ' | ' + (p.is_b2b ? '✓' : '✗') + ' |');
  }
  L.push('');
  L.push('## 操作步骤');
  L.push('');
  if (srcDocs.length) {
    for (const d of srcDocs) {
      for (const s of d.sections) {
        L.push('### ' + s.title);
        L.push('');
        L.push(trimBody(s.body));
        L.push('');
      }
    }
  } else {
    L.push('（官方指南暂无该模块的详细操作文档）');
  }
  L.push('');
  L.push('## 常见问题');
  L.push('');
  const faqs = [];
  for (const d of srcDocs) for (const s of d.sections) faqs.push(...extractFaq(s.body));
  const uniqFaqs = [...new Set(faqs)];
  if (faqs.length) {
    for (const f of uniqFaqs.slice(0, 8)) L.push('- ' + f);
  } else {
    L.push('（暂无常见问题记录）');
  }
  L.push('');

  return L.join('\n');
}

function buildAboutDoc(srcDocs, sources) {
  const L = [];
  L.push('# WaiMaoYa 系统介绍');
  L.push('');
  L.push('> WaiMaoYa 是跨境独立站 SaaS 建站系统，支持多店铺、多货币、多语言，内置商品/订单/顾客/营销/物流/支付等完整电商能力，并提供 AI 智能建站、插件市场与 Liquid 模板二次开发。');
  L.push('');
  for (const d of srcDocs) {
    L.push('## ' + d.title);
    L.push('');
    for (const s of d.sections.slice(0, 2)) {
      L.push('### ' + s.title);
      L.push('');
      L.push(trimBody(s.body, 350));
      L.push('');
    }
    L.push('');
  }
  L.push('');
  for (const s of sources) L.push('- ' + s);
  L.push('');
  return L.join('\n');
}

function buildBucketDoc(title, srcDocs, sources) {
  const L = [];
  L.push('# ' + title);
  L.push('');
  if (title === 'payment') {
    L.push('## 系统支持的支付方式');
    L.push('');
    L.push('WaiMaoYa 系统支持以下支付方式：');
    L.push('');
    for (const m of PAYMENT_METHODS) L.push('- ' + m);
    L.push('');
  }
  for (const d of srcDocs) {
    L.push('## ' + d.title);
    L.push('');
    for (const s of d.sections.slice(0, 2)) {
      L.push('### ' + s.title);
      L.push('');
      L.push(trimBody(s.body, 350));
      L.push('');
    }
    L.push('');
  }

  return L.join('\n');
}

function kw(a, b, pages) {
  const s = new Set();
  for (const x of [a, b]) {
    if (!x) continue;
    for (const seg of String(x).split(/[\s，。、：:；;（）()/\\-]+/)) {
      const w = seg.trim();
      if (w && w.length >= 2 && w.length <= 12) s.add(w);
    }
  }
  if (pages) for (const p of pages) {
    const n = typeof p.name === 'object' ? p.name.text : p.name;
    if (n) s.add(String(n));
  }
  return [...s].slice(0, 24);
}

function main() {
  const args = process.argv.slice(2);
  const d1 = args[0], d2 = args[1];
  if (!d1 || !d2 || !fs.existsSync(d1) || !fs.existsSync(d2)) {
    console.error('用法: node scripts/proxy/gen-waimaoya-guide.js <system-doc目录> <system-2-doc目录>');
    process.exit(1);
  }
  const plugins = JSON.parse(fs.readFileSync(path.join(OUT, 'plugins.json'), 'utf8'));
  const system = JSON.parse(fs.readFileSync(path.join(OUT, 'system.json'), 'utf8'));

  const sources = [];
  const collect = (dir, kind) => {
    for (const f of fs.readdirSync(dir)) {
      if (!/\.md$/i.test(f)) continue;
      const base = f.replace(/\.md$/i, '');
      if (base === 'README' || base === 'SUMMARY') continue;
      const raw = fs.readFileSync(path.join(dir, f), 'utf8');
      const parsed = parseMd(stripImages(require('../base/public-content').sanitizePublicText(raw)));
      parsed.file = require('../base/public-content').normalizeSourceName(f);
      parsed.kind = kind;
      sources.push(parsed);
    }
  };
  collect(d1, 'd1');
  collect(d2, 'd2');

  const targets = {};
  const mapping = { plugins: {}, system: {}, ops: {}, theme: {}, misc: {}, excluded: [], unmapped: [] };
  for (const doc of sources) {
    const base = require('../base/public-content').normalizeSourceName(doc.file.replace(/\.md$/i, ''));
    const domain = domainOf(base);
    let key = null, type = null;
    if (domain === 'exclude') {
      mapping.excluded = mapping.excluded || [];
      mapping.excluded.push(base);
      continue;
    }
    if (domain === 'about') { key = 'about'; type = 'about'; mapping.misc[base] = 'about'; }
    else if (domain === 'webhook') { key = 'plugins/webhook'; type = 'plugins'; mapping.plugins[base] = 'webhook'; }
    else if (domain === 'openapi') { key = 'plugins/openapi'; type = 'plugins'; mapping.plugins[base] = 'openapi'; }
    else if (domain === 'payment') { key = 'misc/payment'; type = 'misc'; mapping.misc[base] = 'payment'; }
    else if (domain === 'ops' && /^waimaoya-shop-helper-cloudflare-/.test(base)) { key = 'misc/cloudflare'; type = 'misc'; mapping.misc[base] = 'cloudflare'; }
    else if (domain === 'ops' && /^waimaoya-shop-helper-bt$/.test(base)) { key = 'ops/install'; type = 'ops'; mapping.ops[base] = 'install'; }
    else if (domain === 'ops' && /^waimaoya-shop-helper-/.test(base)) {
      const g = base.replace(/^waimaoya-shop-helper-/, '').split('-')[0].toLowerCase();
      if (PAYMENT_GATEWAYS.has(g)) { key = 'misc/payment'; type = 'misc'; mapping.misc[base] = 'payment'; }
      else { const topic = opsTopicOf(base); key = 'ops/' + topic; type = 'ops'; mapping.ops[base] = topic; }
    }
    else if (domain === 'plugin') {
      const slug = pluginSlugOf(base);
      const identity = CURATED_PLUGIN[slug] || (plugins[slug.replace(/-/g, '_')] ? slug.replace(/-/g, '_') : null) || (plugins[slug] ? slug : null);
      if (identity && plugins[identity]) { key = 'plugins/' + identity; type = 'plugins'; mapping.plugins[base] = identity; }
      else { key = 'misc/unmapped'; type = 'misc'; mapping.unmapped.push(base); }
    } else if (domain === 'system') {
      const slug = base.replace(/^waimaoya-merchant-admin-/, '');
      const pluginId = CURATED_PLUGIN[slug];
      if (pluginId && plugins[pluginId]) {
        key = 'plugins/' + pluginId; type = 'plugins'; mapping.plugins[base] = pluginId;
      } else {
        let stripped = base.replace(/^waimaoya-merchant-admin-/, '');
    if (/^waimaoya-merchant-admin-system-AI/.test(base)) stripped = 'system-AI';
        if (/^waimaoya-merchant-data-/.test(base)) stripped = base.replace(/^waimaoya-merchant-/, '');
        const mod = systemModuleOf(base) || SYSTEM_DIRECT[stripped];
        if (mod && system[mod]) { key = 'system/' + mod; type = 'system'; mapping.system[base] = mod; }
        else { key = 'misc/unmapped'; type = 'misc'; mapping.unmapped.push(base); }
      }
    } else if (domain === 'ops') {
      const topic = opsTopicOf(base);
      key = 'ops/' + topic; type = 'ops'; mapping.ops[base] = topic;
    } else if (domain === 'theme') {
      let tg, mapBucket;
      if (/^waimaoya-liquid-theme-new-paypal/.test(base)) { tg = 'misc/payment'; mapBucket = 'misc'; }
      else if (/^waimaoya-liquid-theme-do-custom-develop-payafteruse$/.test(base)) { tg = 'plugins/payafteruse'; mapBucket = 'plugins'; }
      else if (/^waimaoya-liquid-theme-develop/.test(base)) { tg = 'theme/develop'; mapBucket = 'theme'; }
      else if (/^waimaoya-liquid-theme-do/.test(base)) { tg = 'theme/theme-diy'; mapBucket = 'theme'; }
      else if (/^waimaoya-liquid-theme-waimaoya-example/.test(base) || /^waimaoya-liquid-theme-waimaoya-b2c-demo-site$/.test(base)) { tg = 'theme/example'; mapBucket = 'theme'; }
      else { tg = 'theme/intro'; mapBucket = 'theme'; }
      key = tg;
      type = tg.split('/')[0];
      mapping[mapBucket][base] = tg.split('/')[1];
    } else if (/^waimaoya-merchant-admin-(addons|ai|market|strong|sync-data)$/.test(base) || /^waimaoya-merchant-admin-addons-base$/.test(base)) {
      key = 'misc/plugin-overview'; type = 'misc'; mapping.misc[base] = 'plugin-overview';
    } else {
      const topic = miscTopicOf(base);
      key = 'misc/' + topic; type = 'misc'; mapping.misc[base] = topic;
    }
    if (!targets[key]) targets[key] = { type, docs: [], sources: [] };
    targets[key].docs.push(doc);
    targets[key].sources.push(doc.file);
  }

  fs.mkdirSync(OUT, { recursive: true });
  require('../base/public-content').writePublicFile(path.join(OUT, '_guide-mapping.json'), JSON.stringify(mapping, null, 2) + '\n', 'utf8');

  const index = { plugins: [], system: [], ops: [], theme: [], misc: [], about: [] };
  let pluginDocs = 0, systemDocs = 0;
  const pdir = path.join(OUT, 'plugins');
  const sdir = path.join(OUT, 'system');
  fs.mkdirSync(pdir, { recursive: true });
  fs.mkdirSync(sdir, { recursive: true });

  if (targets['about']) {
    const at = targets['about'];
    if (!fs.existsSync(path.join(OUT, 'about.md'))) require('../base/public-content').writePublicFile(path.join(OUT, 'about.md'), buildAboutDoc(at.docs, at.sources), 'utf8');
    index.about.push({ category: 'about', id: 'about', name: 'WaiMaoYa 系统介绍', summary: 'WaiMaoYa 跨境独立站 SaaS 建站系统整体介绍', doc: 'docs/waimaoya/about.md', hasGuide: true, sourceCount: at.docs.length });
  }

  for (const [identity, plugin] of Object.entries(plugins)) {
    const t = targets['plugins/' + identity];
    const docs = t ? t.docs : [];
    const srcs = t ? t.sources : [];
    require('../base/public-content').writePublicFile(path.join(pdir, identity + '.md'), buildPluginDoc(identity, plugin, docs, srcs), 'utf8');
    if (docs.length) pluginDocs++;
    index.plugins.push({
      category: 'plugin', identity, name: plugin.name, addons_type: plugin.addons_type, type: plugin.type,
      is_b2c: plugin.is_b2c, is_b2b: plugin.is_b2b,
      pages: (plugin.pages || []).map((p) => ({ path: p.path, name: typeof p.name === 'object' ? p.name.text : p.name })),
      summary: plugin.description || '', keywords: kw(plugin.name, plugin.description, plugin.pages),
      doc: 'docs/waimaoya/plugins/' + identity + '.md', hasGuide: !!docs.length
    });
  }

  const moduleSummary = {
    products: '商品管理：商品列表、专辑、回收站、导入导出等。',
    quote: '询盘（仅 B2B）：询价单管理、回收站、详情。',
    order: '订单管理：待处理/未完成/售后订单、发货、退款退货等。',
    customer: '顾客管理：顾客列表、顾客留言。',
    shop: '店铺管理：主题装修、菜单导航等。',
    finance: '财务管理：财务相关页面。',
    addons: '应用：应用列表与插件入口。',
    ai_menu: 'AI：AI 配置与智能功能入口。',
    discount: '折扣（仅 B2C）：优惠券等促销管理。',
    setting: '设置：基础/支付/税费/物流/权限/缓存等系统配置。',
    statistics: '数据：订单/商品等统计分析。',
    themeConfig: '装修配置：主题装修页面入口。'
  };

  for (const [identity, mod] of Object.entries(system)) {
    const t = targets['system/' + identity];
    const docs = t ? t.docs : [];
    const srcs = t ? t.sources : [];
    require('../base/public-content').writePublicFile(path.join(sdir, identity + '.md'), buildSystemDoc(identity, mod, docs, srcs, moduleSummary[identity] || ''), 'utf8');
    if (docs.length) systemDocs++;
    index.system.push({
      category: 'system', identity, name: typeof mod.name === 'object' ? mod.name.text : mod.name,
      is_b2c: mod.is_b2c, is_b2b: mod.is_b2b,
      pages: mod.pages.map((p) => ({ path: p.path, name: typeof p.name === 'object' ? p.name.text : p.name, is_b2c: p.is_b2c, is_b2b: p.is_b2b })),
      summary: moduleSummary[identity] || '', keywords: kw(moduleSummary[identity] || mod.name, '', mod.pages),
      doc: 'docs/waimaoya/system/' + identity + '.md', hasGuide: !!docs.length
    });
  }

  for (const bucket of ['ops', 'theme', 'misc']) {
    const bdir = path.join(OUT, bucket);
    fs.mkdirSync(bdir, { recursive: true });
    const keys = Object.keys(targets).filter((k) => k.startsWith(bucket + '/'));
    for (const key of keys) {
      const t = targets[key];
      const id = key.slice(bucket.length + 1);
      const title = bucket === 'theme' ? 'Liquid 模板：' + id : id;
      require('../base/public-content').writePublicFile(path.join(bdir, id + '.md'), buildBucketDoc(title, t.docs, t.sources, bucket), 'utf8');
      const allTitles = t.docs.map((d) => d.title).join(' ');
      const entry = {
        category: bucket, id, name: title, sourceCount: t.docs.length,
        summary: t.docs[0] ? t.docs[0].title : '',
        keywords: kw(title, allTitles, null),
        doc: 'docs/waimaoya/' + bucket + '/' + id + '.md'
      };
      if (id === 'payment') {
        entry.summary = '系统支持的支付方式：' + PAYMENT_METHODS.join('、');
        entry.keywords = [...new Set([...(entry.keywords || []), ...PAYMENT_METHODS])].slice(0, 40);
      }
      index[bucket].push(entry);
    }
  }

  // v6.80：陈旧文件清理（分区内无对应 target 的分篇删除）
  // 仅清理 ops/theme/misc 中本次不再有 target 的分篇（插件/系统始终全量生成，README 保留）
  const keep = new Set(Object.keys(targets));
  const aboutMd = path.join(OUT, 'about.md');
  if (!index.about.length && fs.existsSync(aboutMd)) index.about.push({ category: 'about', id: 'about', name: 'WaiMaoYa 系统介绍', summary: 'WaiMaoYa 外贸独立站平台介绍', doc: 'docs/waimaoya/about.md', hasGuide: true });
  for (const bucket of ['ops', 'theme', 'misc']) {
    const bdir = path.join(OUT, bucket);
    if (!fs.existsSync(bdir)) continue;
    for (const f of fs.readdirSync(bdir)) {
      if (!f.endsWith('.md') || f === 'README.md') continue;
      const key = bucket + '/' + f.replace(/\.md$/i, '');
      if (!keep.has(key)) {
        fs.unlinkSync(path.join(bdir, f));
        console.log('清理陈旧: ' + key);
      }
    }
  }

  require('../base/public-content').writePublicFile(path.join(OUT, '_index.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');

  // v6.84：分篇头部注入元信息（分类/关键词）
  const injectMeta = () => {
    const idx2 = JSON.parse(fs.readFileSync(path.join(OUT, '_index.json'), 'utf8'));
    for (const arr of Object.values(idx2)) {
      for (const e of arr) {
        if (!e.doc) continue;
        if (e.doc === 'docs/waimaoya/about.md') continue; // Independently maintained brand introduction.
        const dp = path.join(OUT, e.doc.replace(/^docs\/waimaoya\//, ''));
        if (!fs.existsSync(dp)) continue;
        let c = fs.readFileSync(dp, 'utf8');
        const nl = c.indexOf('\n');
        if (nl < 0) continue;
        const kws = (e.keywords || []).slice(0, 10).join('、');
        const meta = '\n\n> 分类：' + (e.category || '') + ' ｜ 关键词：' + (kws || '—') + '\n';
        if (c.includes('> 分类：')) continue;
        c = c.slice(0, nl) + meta + c.slice(nl + 1);
        require('../base/public-content').writePublicFile(dp, c, 'utf8');
      }
    }
  };
  injectMeta();
  console.log('✅ 生成完成');
  console.log('   插件分篇: ' + Object.keys(plugins).length + '（有官方指南 ' + pluginDocs + '）');
  console.log('   系统分篇: ' + Object.keys(system).length + '（有官方指南 ' + systemDocs + '）');
  console.log('   ops: ' + index.ops.length + ' | theme: ' + index.theme.length + ' | misc: ' + index.misc.length);
  console.log('   未映射: ' + mapping.unmapped.length);
  for (const u of mapping.unmapped.slice(0, 25)) console.log('     ' + u);
  fixStaleLinks();
}


function fixStaleLinks() {
  const mapping = JSON.parse(fs.readFileSync(path.join(OUT, '_guide-mapping.json'), 'utf8'));
  const index = JSON.parse(fs.readFileSync(path.join(OUT, '_index.json'), 'utf8'));
  const baseToKey = {};
  for (const [bucket, obj] of Object.entries(mapping)) {
    if (bucket === 'unmapped') continue;
    for (const [base, val] of Object.entries(obj)) {
      let key = (bucket === 'plugins' ? 'plugins/' : bucket === 'system' ? 'system/' : bucket + '/') + val;
      if (bucket === 'misc' && val === 'about') key = 'about';
      baseToKey[base] = key;
    }
  }
  const docByKey = {};
  for (const [bucket, arr] of Object.entries(index)) {
    for (const x of arr) {
      const id = x.identity || x.id;
      docByKey[(bucket === 'plugins' ? 'plugins/' : bucket === 'system' ? 'system/' : bucket + '/') + id] = x.doc.replace(/^docs\/waimaoya\//, '');
    }
  }
  const summaryByKey = {};
  for (const [bucket, arr] of Object.entries(index)) {
    for (const x of arr) {
      const id = x.identity || x.id;
      summaryByKey[(bucket === 'plugins' ? 'plugins/' : bucket === 'system' ? 'system/' : bucket + '/') + id] = x.summary || '';
    }
  }

  const walk = (dir) => {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      if (fs.statSync(p).isDirectory()) { walk(p); continue; }
      if (!f.endsWith('.md')) continue;
      if (p === path.join(OUT, 'about.md')) continue;
      const rel = path.relative(OUT, p).replace(/\\/g, '/').replace(/\.md$/i, '');
      const myKey = rel;
      let c = fs.readFileSync(p, 'utf8');
      let changed = false;
      const refs = [...c.matchAll(/\[([^\]]*)\]\((waimaoya-[^)#]*\.md)(?:#[^)]*)?\)/g)];
      const cross = new Map();
      for (const m of refs) {
        const base = m[2].replace(/\.md$/i, '');
        const rk = baseToKey[base];
        if (!rk || rk === myKey) {
          c = c.replace(m[0], m[1].trim() || base);
          changed = true;
        } else if (docByKey[rk]) {
          const canon = 'docs/waimaoya/' + docByKey[rk];
          c = c.replace(m[0], '[' + (m[1].trim() || base) + '](' + canon + ')');
          if (!cross.has(rk)) cross.set(rk, { label: m[1].trim() || base, summary: summaryByKey[rk] || '' });
          changed = true;
        } else {
          c = c.replace(m[0], m[1].trim() || base);
          changed = true;
        }
      }
      // 残缺片段清理（负向断言：仅无前置 [ 的 ](waimaoya-... 残片）
      const cleaned = c.replace(/\]\(waimaoya-[^)#]*\.md\)?/g, '').replace(/\]\(waimaoya-[^)#]*\.md\)?/g, '');
      if (cleaned !== c) { c = cleaned; changed = true; }
      // v6.84：统一剥离源文件名（waimaoya-*.md / waimaoya-*.md），不影响 docs/ 链接
      const srcStripped = c.replace(/waimaoya-[a-z0-9-]+\.md/gi, '').replace(/waimaoya-[a-z0-9-]+\.md/gi, '');
      if (srcStripped !== c) { c = srcStripped; changed = true; }
      // 目标文件不存在的相对链接 → 去链留文字
      const relLinks = [...c.matchAll(/\[([^\]]*)\]\(([^)#]*\.md)(?:#[^)]*)?\)/g)].filter((m) => !/^(waimaoya|waimaoya|http|#)/.test(m[2]));
      for (const m of relLinks) {
        const target = m[2].startsWith('docs/') ? path.join(SKILL_ROOT, m[2]) : path.resolve(path.dirname(p), m[2]);
        if (!fs.existsSync(target)) {
          c = c.replace(m[0], m[1].trim() || m[2]);
          changed = true;
        }
      }
      if (cross.size && !c.includes('## 相关功能')) {
        const L = [];
        L.push('## 相关功能');
        L.push('');
        for (const [rk, r] of cross) {
          const canon = 'docs/waimaoya/' + docByKey[rk];
          L.push('- [' + r.label + '](' + canon + ')' + (r.summary ? ' — ' + r.summary : ''));
        }
        L.push('');
        c = c.trimEnd() + '\n\n' + L.join('\n') + '\n';
        changed = true;
      }
      // v6.84：列表项未闭合 [ 清理（相关功能节追加后执行；仅 markdown 列表行，不动代码块）
      c = c.replace(/^\s*-\s*\[[^\]\n]*$/gm, (m) => m.replace('[', ''));
      if (changed) require('../base/public-content').writePublicFile(p, c, 'utf8');
    }
  };
  walk(OUT);
}

main();
