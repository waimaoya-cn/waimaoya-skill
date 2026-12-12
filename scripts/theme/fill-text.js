/**
 * WaiMaoYa 模版装修 — 文案填充工具
 * 
 * 扫描 home.json 中所有 section/block 的文字字段，按 section type 分配合适的文案。
 * 不再硬编码 section 类型假设——有什么就填什么。
 * 
 * 用法:
 *   const ft = require('./fill-text');
 *   ft.fillProductText(home, {
 *     name: 'Electric Nail Clipper',
 *     short: 'Safe Auto Clipper',
 *     tagline: 'Gentle Care for Everyone',
 *     desc: 'Touch-safe sensor stops when touching skin',
 *     features: ['Touch-Safe', 'USB Charging', 'Quiet Motor'],
 *     featureDescs: ['Sensor stops on contact', '1-hour fast charge', 'Under 40dB'],
 *     categories: ['Electric Clipper', 'Baby Safe', 'Portable'],
 *     reviews: ['"So safe!"', '"Best purchase!"', '"Love it!"'],
 *     reviewDescs: ['Finally works perfectly', 'Quiet and convenient', 'LED light is great'],
 *     brand: 'WAI_MAO_YA',
 *   });
 *   console.log(ft.getUpdateSummary(home));
 */

const FILLED_MARK = Symbol('filled');
// 跟踪已填充的 text 对象（不序列化），供通用兑底 sweep 跳过
const FILLED_OBJS = new WeakSet();
const sampleRefs = require('./sample-refs');
let _ctx = { refs: null, family: 'new_default_theme' };
function normText(s) { return String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }
function isFillable(curText) {
  const cur = normText(curText);
  if (!cur) return true;
  if (!_ctx.refs) return false;
  return _ctx.refs.has(cur);
}

// ════════════════════════════════════════════════════════════════
// HTML 标签保留 — 替换文字时保留原 HTML 结构
// ════════════════════════════════════════════════════════════════

/**
 * 替换文字内容，保留 HTML 标签结构。
 * 
 * 铁律 B.7b：装修卡片的文字配置可能包含 HTML 标签（<span class>、<br>、<p> 等），
 * 替换文字时必须保留所有 HTML 标签原样，只替换标签之间的可见文字。
 * 
 * @param {string} originalHtml - 原始文本（可能含 HTML）
 * @param {string} newPlainText - 新的纯文本内容
 * @returns {string} - 保留 HTML 结构的新文本
 */
function preserveHtmlReplace(originalHtml, newPlainText) {
  if (typeof originalHtml !== 'string' || !originalHtml) return newPlainText;
  // 不含 HTML 标签 → 直接替换
  if (!/<[^>]+>/.test(originalHtml)) return newPlainText;

  // 纯 HTML 装饰（无可见文本，如 <img> / 图标）→ 原样返回，不破坏装饰
  const visibleOnly = originalHtml.replace(/<[^>]+>/g, '');
  if (!visibleOnly.trim()) return originalHtml;

  // 外包裹标签：<tag>可见文本</tag> → 保留外层标签，内部整体替换为 newPlainText
  const m = originalHtml.match(/^(<[^>]+>)([\s\S]*?)(<\/[^>]+>)$/);
  if (m) {
    const inner = m[2].replace(/<[^>]+>/g, '');
    if (inner.trim()) return m[1] + newPlainText + m[3];
    return originalHtml;
  }

  // 仅内部标签（<br> 等）无外包裹 → 整体替换为纯文本（如 "PUSH YOUR<br>LIMITS" → newPlainText）
  return newPlainText;
}

/**
 * 安全设置文字字段，自动保留 HTML 标签结构。
 * 用法同 setText，但会检查原值是否含 HTML。
 */
function setTextSafe(obj, key, text, upd) {
  if (!obj || !obj[key] || typeof obj[key] !== 'object' || !('text' in obj[key])) return;
  const oldText = obj[key].text || '';
  if (!isFillable(oldText)) return; // v6.55: only fill empty or same-family sample default text
  const newText = preserveHtmlReplace(oldText, text);
  if (obj[key].text !== newText) {
    obj[key].text = newText;
    if (obj[key].lang_params && typeof obj[key].lang_params === 'object' && Object.keys(obj[key].lang_params).length > 0) {
      obj[key].lang_params = {};
    }
    if (upd) upd.fields++;
  }
  FILLED_OBJS.add(obj[key]);
}

// ════════════════════════════════════════════════════════════════
// 主入口
// ════════════════════════════════════════════════════════════════
function fillProductText(home, product, identity) {
  const family = identity || 'new_default_theme';
  const refsRaw = sampleRefs.loadAllTemplateReferences(family);
  _ctx = { refs: refsRaw ? new Set([...refsRaw].map(normText)) : null, family };
  if (!_ctx.refs) console.warn('[fill-text] same-family samples missing (identity=' + family + '), skip text fill');
  const p = {
    name: '', short: '', tagline: '', desc: '', brand: '',
    features: [], featureDescs: [], categories: [],
    reviews: [], reviewDescs: [],
    ...product
  };
  const updated = {};
  const typeCounts = {};  // 跟踪每种 section type 出现的次数

  for (const [sk, section] of Object.entries(home.sections || {})) {
    const type = section.type;
    const count = countSlots(section, type);
    // 统计该类型第几次出现（位置索引，从 1 开始）
    typeCounts[type] = (typeCounts[type] || 0) + 1;
    const instanceIndex = typeCounts[type];
    updated[sk] = _ctx.family === 'new_default_theme_b2b'
      ? fillSectionB2B(section, type, p, instanceIndex)
      : fillSection(section, type, p, count, instanceIndex);
  }

  home[FILLED_MARK] = updated;
  // 🔑 通用兑底 sweep：扫全部 section+block 的文字字段，补填 per-type 漏掉的残留模板文字
  universalSweep(home, p, updated);
  return home;
}

// 通用兑底：任何 section/block 中非空且未被 per-type 填过的文字字段，按字段名启发式填充（保证无模板文字残留；空值保持空）
// v6.55: B2B ??new_default_theme_b2b??????????????????????????????/????
function fillSectionB2B(section, type, p, instanceIndex) {
  const upd = { type, fields: 0 };
  const S = section.settings || {};
  const blocks = section.blocks ? Object.values(section.blocks) : [];
  const set = (obj, key, val) => setTextSafe(obj, key, val, upd);
  const setRaw = (obj, key, val) => { if (obj && typeof obj[key] === 'string' && isFillable(obj[key])) obj[key] = val; };
  switch (type) {
    case 'about-counter':
      set(S, 'section_title', 'Factory at a Glance');
      set(S, 'section_description', 'MOQ 1000 pairs | OEM/ODM from your drawings | 30% deposit, balance before shipment');
      const counters = blocks.filter((b) => /counter/.test(b.type || ''));
      const cTitles = ['1000+ Pairs', '30% Deposit', '100% Inspected'];
      counters.forEach((b, i) => set(b.settings, 'title', cTitles[i % cTitles.length])); const cntNum = ['1000', '30', '100']; const cntSuf = ['+', '%', '%']; counters.forEach((b, i) => { setRaw(b.settings, 'number', cntNum[i % 3]); setRaw(b.settings, 'suffix', cntSuf[i % 3]); });
      break;
    case 'image-overlay-content-1':
      set(S, 'heading', 'OEM/ODM Manufacturing From Your Drawings');
      set(S, 'subheading', 'Factory Capabilities');
      set(S, 'description', '<p>Custom shoe development from technical drawings, with sampling, bulk production and export packing.</p>');
      set(S, 'button_text', 'Request a Quote');
      const f1 = ['Development from your drawings and specifications', 'Sample production and approval before bulk', 'Material, color and branding customization', 'Inspection at every production stage'];
      blocks.filter((b) => /feature/.test(b.type || '')).forEach((b, i) => set(b.settings, 'text', '<p class="check">' + f1[i % f1.length] + '</p>'));
      break;
    case 'icon-box':
      set(S, 'heading', 'Factory-Direct Sourcing');
      set(S, 'subheading', 'What We Offer');
      set(S, 'description', 'MOQ 1000 pairs, OEM/ODM development, quality control and global export support.');
      set(S, 'button_label', 'Contact Us');
      const ib = [['OEM Development', 'Produce your design from drawings, samples or a technical package.'], ['ODM Adaptation', 'Adapt factory styles with your colors, materials and branding.'], ['Quality Control', 'Incoming, in-process and final inspection before shipment.'], ['Sampling First', 'Sample approval locks the standard before bulk production.'], ['Export Packing', 'Packed for long-distance freight with complete documentation.'], ['Private Label', 'Custom logos, labels, boxes and carton markings for your brand.']];
      blocks.filter((b) => /iconbox|icon_box/.test(b.type || '')).forEach((b, i) => { set(b.settings, 'title', ib[i % ib.length][0]); set(b.settings, 'description', '<p>' + ib[i % ib.length][1] + '</p>'); });
      break;
    case 'image-overlay-content-2':
      set(S, 'heading', 'A Reliable Manufacturing Partner');
      set(S, 'subheading', 'Why Buy From Us');
      set(S, 'button_text', 'Request a Quote');
      const f2 = [['Clear MOQ', 'Standard MOQ of 1000 pairs per style, with color and size mix discussed at quotation.'], ['Simple Payment Terms', '30% deposit to start production; balance paid before shipment after inspection.'], ['Quality Inspection', 'Materials, in-process work and finished goods are checked against the approved sample.'], ['Export Packing', 'Packed for long-distance freight with carton markings and complete documentation.'], ['Private Label', 'Custom logos, labels, boxes and carton markings for your own brand.'], ['After-Sales Support', 'Production updates, inspection reports and responsive communication throughout the order.']];
      blocks.filter((b) => /feature/.test(b.type || '')).forEach((b, i) => { set(b.settings, 'title', f2[i % f2.length][0]); set(b.settings, 'text', f2[i % f2.length][1]); });
      break;
    case 'testimonials-2':
      set(S, 'heading', 'Why Buyers Keep Working With Us');
      set(S, 'subheading', 'Factory Standards');
      const t = [['Clear Quotations', 'Feasibility, pricing and timeline confirmed before you commit.'], ['Documented Process', 'Specifications, samples and inspection results recorded in writing.'], ['Deposit Terms', '30% deposit starts production; balance paid before shipment.'], ['Bulk Consistency', 'The approved sample is the standard for every batch.'], ['Export Support', 'Documentation and packing prepared for your destination market.'], ['Responsive Communication', 'Updates and reports shared at agreed checkpoints.']];
      blocks.filter((b) => /testimonial/.test(b.type || '')).forEach((b, i) => { set(b.settings, 'title', t[i % t.length][0]); set(b.settings, 'description', '<p>' + t[i % t.length][1] + '</p>'); set(b.settings, 'footer', ''); });
      break;
    case 'collapsible-tabs':
      set(S, 'heading', 'Frequently Asked Questions');
      set(S, 'subheading', 'Sourcing Questions Answered');
      const faq = [['What is the MOQ?', 'Our standard minimum order is 1000 pairs per style. Color and size mix are discussed during quotation.'], ['How does payment work?', 'Orders start with a 30% deposit. The balance is paid before shipment, after production and inspection are complete.'], ['Can we send our own drawings?', 'Yes. OEM development from your drawings is a core service. We review manufacturability, confirm materials and produce a sample first.'], ['Do you produce samples?', 'Yes. Custom projects begin with a sample for your approval, and bulk production starts only after approval.'], ['Can we use our own brand?', 'Yes. Private label programs include custom logos, labels, boxes and carton markings.']];
      blocks.filter((b) => /item|tab/.test(b.type || '')).forEach((b, i) => { set(b.settings, 'header', faq[i % faq.length][0]); set(b.settings, 'content', faq[i % faq.length][1]); });
      break;
    case 'scrolling-promotion':
      const msg = '<p style="font-weight:600;">MOQ 1000 Pairs | OEM/ODM from Your Drawings | 30% Deposit, Balance Before Shipment</p>';
      blocks.forEach((b, i) => set(b.settings, 'text', msg));
      break;
    case 'blog-posts':
      set(S, 'heading', 'Footwear Manufacturing Insights');
      set(S, 'subheading', 'Knowledge for footwear buyers and sourcing teams');
      if (S.button_link && !S.button_link.url_value) { S.button_link = { url_type: 4, url_value: '/blogs/footwear-manufacturing-insights', object_id: 147, object_title: 'Footwear Manufacturing Insights' }; }
      set(S, 'button_text', 'View All Articles');
      break;
    case 'video':
      set(S, 'video_title', 'Watch Our Factory in Action');
      break;
    case 'slider':
      const slides = [
        { sub: (p.brand ? p.brand + ' Footwear Factory' : 'Kevin Footwear Factory'), title: 'OEM/ODM Shoe Manufacturing From Your Drawings', desc: 'MOQ 1000 pairs. 30% deposit, balance before shipment. Custom development, sampling, quality control and export packing.' },
        { sub: 'Bulk Sourcing, Factory Direct', title: 'Sneakers, Leather Shoes, Boots & More', desc: 'Browse the factory catalog and build your private label program with consistent quality and transparent terms.' },
      ];
      blocks.filter((b) => /slide/.test(b.type || '')).forEach((b, i) => { if (slides[i]) { set(b.settings, 'subheading', slides[i].sub); set(b.settings, 'title', slides[i].title); set(b.settings, 'description', '<p>' + slides[i].desc + '</p>'); set(b.settings, 'button_text', i === 0 ? 'Request a Quote' : 'View Products'); } });
      break;
    default:
      break;
  }
  return upd;
}

function universalSweep(home, p, updated) {
  const cats = (p.categories && p.categories.length) ? p.categories : [p.short || p.name];
  const feats = (p.features && p.features.length) ? p.features : [p.short || p.name];
  const featDescs = (p.featureDescs && p.featureDescs.length) ? p.featureDescs : [p.desc];
  const reviews = (p.reviews && p.reviews.length) ? p.reviews : [];
  const reviewDescs = (p.reviewDescs && p.reviewDescs.length) ? p.reviewDescs : [];
  let ci = 0, fi = 0, fdi = 0, ri = 0, rdi = 0;
  const pick = (arr, i) => (arr.length ? arr[i % arr.length] : '');
  // 按字段名选择填充内容
  function valueForField(key) {
    const k = String(key).toLowerCase();
    // 精确匹配
    switch (key) {
      case 'heading': case 'title': return pick(cats, ci++) || p.short;
      case 'subheading': return p.tagline || '';
      case 'subtitle': case 'sub_title': case 'subtitle_text': return p.tagline || '';
      case 'description': return pick(featDescs, fdi++) || p.desc || '';
      case 'text': return pick(featDescs, fdi++) || p.desc || '';
      case 'label': return pick(cats, ci++) || p.brand;
      case 'button_label': case 'button_text': case 'button_text_1': case 'button_text_2':
      case 'button_text_3': case 'button_text_4': case 'submit_button': case 'footer_button':
      case 'left_btn_text': return 'Shop Now';
      case 'footer_text': return pick(cats, ci++) || p.short;
      case 'footer': case 'section_description': case 'image_text': case 'left_desc':
      case 'right_card_1_description': case 'right_card_2_title': case 'right_card_2_small_title':
        return pick(featDescs, fdi++) || p.desc || '';
      case 'title_text': case 'section_title': case 'header': case 'left_title':
      case 'right_card_1_title': case 'stat_title':
        return pick(cats, ci++) || p.short;
      case 'email_placeholder': return 'Your email address';
      case 'name': return pick(reviewDescs, rdi++) || p.brand;
      case 'message': return p.tagline || pick(feats, fi++) || '';
      case 'quote': case 'content': case 'review': return pick(reviews, ri++) || pick(featDescs, fdi++) || '';
      default: return null;
    }
  }
  // 语义正则兜底：任何含 title/desc/button/btn/subtitle/heading 语义的字段名
  function semanticValue(key) {
    const k = String(key).toLowerCase();
    if (/(^|_)(title|heading)(_|$)/.test(k) || k === 'title' || k.endsWith('_title')) return pick(cats, ci++) || p.short;
    if (k.includes('subtitle') || k.includes('sub_title')) return p.tagline || '';
    if (/(^|_)(desc|description)(_|$)/.test(k) || k.endsWith('_description') || k.endsWith('_desc')) return pick(featDescs, fdi++) || p.desc || '';
    if (k.includes('button') || k.includes('btn') || k.includes('submit')) return 'Shop Now';
    if (k === 'footer' || k === 'header' || k.includes('footer_text') || k.includes('image_text')) return pick(featDescs, fdi++) || p.desc || '';
    if (k.includes('email') && k.includes('placeholder')) return 'Your email address';
    return null;
  }
  const KEYS = ['heading', 'title', 'subheading', 'subtitle', 'sub_title', 'description', 'text', 'label',
    'button_label', 'button_text', 'button_text_1', 'button_text_2', 'button_text_3', 'button_text_4',
    'submit_button', 'footer_button', 'footer_text', 'footer', 'title_text', 'section_title', 'section_description',
    'header', 'image_text', 'email_placeholder', 'left_title', 'left_desc', 'left_btn_text',
    'right_card_1_title', 'right_card_1_description', 'right_card_2_small_title', 'right_card_2_title',
    'stat_title', 'stat_number', 'name', 'message', 'quote', 'content', 'review'];
  function sweepSettings(settings, sk) {
    if (!settings) return;
    for (const key of KEYS) {
      const node = settings[key];
      if (!node || typeof node !== 'object' || !('text' in node)) continue;
      if (FILLED_OBJS.has(node)) continue;              // 已被 per-type 填过
      const cur = (node.text || '').trim();
      if (!cur) continue;                                // 铁律：空值保持空
      if (!isFillable(cur)) continue;                   // v6.55: only fill same-family sample default text
      let val = valueForField(key);
      if (val == null) val = semanticValue(key);
      if (val == null || val === '') continue;
      // 🔑 铁律 B.7b：保留 HTML 标签结构
      node.text = preserveHtmlReplace(cur, val);
      if (node.lang_params && typeof node.lang_params === 'object' && Object.keys(node.lang_params).length > 0) node.lang_params = {};
      FILLED_OBJS.add(node);
      if (updated[sk]) updated[sk].fields++;
    }
  }
  for (const [sk, section] of Object.entries(home.sections || {})) {
    sweepSettings(section.settings, sk);
    for (const b of Object.values(section.blocks || {})) sweepSettings(b.settings, sk);
  }
}

// ════════════════════════════════════════════════════════════════
// 按 section type + 位置分配合适文案
// instanceIndex: 该类型在页面中第几次出现（1-based）
// ════════════════════════════════════════════════════════════════
function fillSection(section, type, p, count, instanceIndex = 1) {
  const upd = { type, fields: 0 };

  // --- Slider: hero banners ---
  if (type === 'slider') {
    const blocks = Object.values(section.blocks || {});
    const slides = [
      { title: p.short || p.name, sub: p.tagline, desc: p.tagline },
      { title: p.name, sub: p.tagline, desc: p.desc },
      { title: `${p.name} Collection`, sub: p.tagline, desc: `Discover our latest ${p.name.toLowerCase()} collection` },
    ];
    blocks.forEach((b, i) => {
      if (slides[i] && (!b.type || b.type === 'slider_item' || String(b.type).includes('slide'))) {
        setText(b.settings, 'title', slides[i].title, upd);
        setText(b.settings, 'subheading', slides[i].sub, upd);
        setText(b.settings, 'description', `<p>${slides[i].desc}</p>`, upd);
        b.settings.text_color = 'white';
      }
    });
  }

  // --- Collection-list: product categories ---
  if (type === 'collection-list') {
    if (section.settings?.heading) {
      setText(section.settings, 'heading', 'Shop by Category', upd);
    }
    Object.values(section.blocks || {}).forEach((b, i) => {
      if (p.categories[i]) setText(b.settings, 'title', p.categories[i], upd);
    });
  }

  // --- Featured-collection: best sellers (1st) / new arrivals (2nd) ---
  if (type === 'featured-collection') {
    setText(section.settings, 'heading', instanceIndex === 1 ? 'Best Sellers' : 'New Arrivals', upd);
  }

  // --- Featured-product-slider: product showcase ---
  if (type === 'featured-product-slider') {
    setText(section.settings, 'heading', `Featured ${p.name}`, upd);
    setText(section.settings, 'subheading', 'New In', upd);
  }

  // --- Image-with-text: product USP ---
  if (type === 'image-with-text') {
    setText(section.settings, 'heading', p.name, upd);
    setText(section.settings, 'title', p.name, upd);
    setText(section.settings, 'description', p.desc, upd);
    setText(section.settings, 'text', `<p>${p.desc}</p>`, upd);
  }

  // --- Image-with-text-2: brand story ---
  if (type === 'image-with-text-2') {
    setText(section.settings, 'title', `THE ${p.brand} SERIES`, upd);
    setText(section.settings, 'text', `Precision engineering. Premium design. Built for those who demand the best.`, upd);
  }

  // --- Icon-box: product features (1st) / reviews (2nd+) ---
  if (type === 'icon-box') {
    if (instanceIndex === 1) {
      setText(section.settings, 'heading', `Why Choose ${p.brand}`, upd);
      Object.values(section.blocks || {}).forEach((b, i) => {
        if (p.features[i]) setText(b.settings, 'title', p.features[i], upd);
        if (p.featureDescs[i]) setText(b.settings, 'description', p.featureDescs[i], upd);
      });
    } else if (instanceIndex === 2) {
      setText(section.settings, 'heading', 'What Our Customers Say', upd);
      Object.values(section.blocks || {}).forEach((b, i) => {
        if (p.reviews[i]) setText(b.settings, 'title', p.reviews[i], upd);
        if (p.reviewDescs[i]) setText(b.settings, 'description', p.reviewDescs[i], upd);
      });
    } else {
      setText(section.settings, 'heading', `More About ${p.brand}`, upd);
      Object.values(section.blocks || {}).forEach((b, i) => {
        if (p.features[i]) setText(b.settings, 'title', p.features[i], upd);
      });
    }
  }

  // --- Custom-content text blocks: hero (1st) / brand story (2nd) ---
  if (type === 'custom-content') {
    Object.values(section.blocks || {}).forEach((b) => {
      if (b.type === 'text') {
        if (instanceIndex === 1) {
          setText(b.settings, 'title', p.short, upd);
          setText(b.settings, 'subheading', p.tagline, upd);
        } else if (instanceIndex === 2) {
          setText(b.settings, 'title', `The ${p.brand} Difference`, upd);
          setText(b.settings, 'subheading', p.desc, upd);
        } else {
          setText(b.settings, 'title', `Discover ${p.brand}`, upd);
          setText(b.settings, 'subheading', p.tagline, upd);
        }
      }
    });
  }

  // --- Product-tabs: tab labels ---
  if (type === 'product-tabs') {
    setText(section.settings, 'heading', 'Our Collection', upd);
    Object.values(section.blocks || {}).forEach((b, i) => {
      const labels = [p.name, 'New Arrivals'];
      if (labels[i]) setText(b.settings, 'title', labels[i], upd);
    });
  }

  // --- Collection-tabs: find your ---
  if (type === 'collection-tabs') {
    setText(section.settings, 'heading', `Find Your ${p.name}`, upd);
  }

  // --- Testimonials: reviews ---
  if (type === 'testimonials') {
    setText(section.settings, 'heading', 'What Our Customers Say', upd);
    Object.values(section.blocks || {}).forEach((b, i) => {
      if (p.reviews[i]) setText(b.settings, 'title', p.reviews[i], upd);
      if (p.reviewDescs[i]) setText(b.settings, 'description', p.reviewDescs[i], upd);
    });
  }

  // --- Gallery: inspiration ---
  if (type === 'gallery') {
    setText(section.settings, 'heading', 'Explore the Collection', upd);
  }

  // --- Newsletter ---
  if (type === 'newsletter') {
    setText(section.settings, 'heading', `Join ${p.brand}`, upd);
    setText(section.settings, 'subheading', 'Get 10% off your first order', upd);
  }

  // --- Blog-posts ---
  if (type === 'blog-posts') {
    setText(section.settings, 'heading', `${p.name} Guide`, upd);
  }

  // --- Press ---
  if (type === 'press') {
    setText(section.settings, 'heading', 'As Seen In', upd);
  }

  // --- Generic: any section with heading ---
  if (upd.fields === 0 && section.settings?.heading?.text) {
    // has a heading but wasn't filled by any handler — keep original
  }

  return upd;
}

// ════════════════════════════════════════════════════════════════
// 工具函数
// ════════════════════════════════════════════════════════════════
function setText(obj, key, text, upd) {
  if (!obj || !obj[key] || typeof obj[key] !== 'object' || !('text' in obj[key])) return;
  const oldText = obj[key].text || '';
  
  // 🔑 铁律 B.7c：新文本含HTML → 直接替换（不保留旧HTML结构）
  // 旧文本含HTML + 新文本纯文本 → preserveHtmlReplace 保留结构
  let newText;
  if (/<[^>]+>/.test(text)) {
    // 新文本自带HTML → 直接覆盖（新旧HTML结构通常不同）
    newText = text;
  } else {
    // 新文本纯文本 → 保留旧HTML结构
    newText = preserveHtmlReplace(oldText, text);
  }
  
  if (obj[key].text !== newText) {
    obj[key].text = newText;
    // 清除旧翻译，避免 lang_params 与新 text 不匹配
    if (obj[key].lang_params && typeof obj[key].lang_params === 'object' && Object.keys(obj[key].lang_params).length > 0) {
      obj[key].lang_params = {};
    }
    upd.fields++;
  }
  FILLED_OBJS.add(obj[key]);
}

function countSlots(section, type) {
  // Count text fields that could be filled
  let c = 0;
  if (section.settings) {
    ['heading', 'subheading', 'description', 'title', 'text'].forEach(f => {
      if (section.settings[f] && typeof section.settings[f] === 'object' && 'text' in section.settings[f] && section.settings[f].text !== undefined) c++;
    });
  }
  if (section.blocks) {
    for (const b of Object.values(section.blocks)) {
      if (b.settings) {
        ['title', 'subheading', 'description', 'text', 'button_label', 'footer_text'].forEach(f => {
          if (b.settings[f] && typeof b.settings[f] === 'object' && 'text' in b.settings[f] && b.settings[f].text !== undefined) c++;
        });
      }
    }
  }
  return c;
}

function getUpdateSummary(home) {
  const updated = home[FILLED_MARK];
  if (!updated) return 'No update summary — run fillProductText() first';
  const lines = ['=== Section Update Summary ==='];
  let total = 0;
  for (const [sk, u] of Object.entries(updated)) {
    if (u.fields > 0) {
      lines.push(`  ✅ ${u.type} (${sk}): ${u.fields} fields`);
      total += u.fields;
    } else {
      lines.push(`  ⏭  ${u.type} (${sk}): no text fields`);
    }
  }
  lines.push(`\n  Total: ${total} fields updated`);
  return lines.join('\n');
}

// ════════════════════════════════════════════════════════════════
// 便捷入口：生成 product info 对象（根据店铺语言生成对应文案）
// ════════════════════════════════════════════════════════════════

/**
 * ???? header-group.json ????v6.46??
 *  - scrolling-promotion ? announcement ??? promos ????/???????????????????
 *  - topbar ? alert_message????????? 1 ???
 *  - header ? logo_text??????SHOP NAME/SHOPNAME??????????????????
 * ?????? headerGroup??? FILLED_MARK ????
 */
function fillHeaderText(headerGroup, product, promos) {
  if (!headerGroup || typeof headerGroup !== 'object') return headerGroup;
  const p = {
    name: '', short: '', tagline: '', desc: '', brand: '',
    features: [], featureDescs: [], categories: [],
    reviews: [], reviewDescs: [],
    ...(product || {})
  };
  const upd = { type: 'header-group', fields: 0 };
  let messages = Array.isArray(promos)
    ? promos.map((s) => String(s == null ? '' : s).trim()).filter(Boolean)
    : [];
  // ????????????? + ???????? 1 ?
  if (!messages.length) {
    const base = [(p.brand || '').trim(), (p.short || p.name || p.desc || '').trim()].filter(Boolean).join(': ');
    if (base) messages.push(base);
  }
  if (!messages.length) return headerGroup;

  for (const [sk, section] of Object.entries(headerGroup.sections || {})) {
    const type = String(section.type || '');
    // 1) scrolling-promotion??????????????????????????????
    if (type === 'scrolling-promotion') {
      const blocks = section.blocks || {};
      const annKeys = Object.keys(blocks).filter((k) => String(blocks[k].type || '') === 'announcement');
      annKeys.forEach((k, i) => {
        setTextSafe(blocks[k].settings, 'text', messages[i % messages.length], upd);
      });
      let n = annKeys.length;
      while (n < messages.length) {
        const id = 'announcement_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7) + '_' + (n + 1);
        blocks[id] = {
          name: { text: '??', lang_params: { en: 'Announcement', tw: '??' } },
          type: 'announcement',
          settings: {
            custom_svg: '',
            icon_size: 'large',
            text: { text: messages[n], lang_params: [] },
            text_size: 16,
            text_link: { url_type: '', url_value: '', object_id: '', object_title: '' }
          }
        };
        if (!Array.isArray(section.block_order)) section.block_order = [];
        section.block_order.push(id);
        upd.fields++;
        n++;
      }
      continue;
    }
    // 2) header?topbar alert_message + logo_text
    if (type === 'header') {
      for (const b of Object.values(section.blocks || {})) {
        if (String(b.type || '') === 'topbar' && b.settings && b.settings.alert_message && typeof b.settings.alert_message === 'object' && 'text' in b.settings.alert_message) {
          const cur = String(b.settings.alert_message.text || '').trim().toLowerCase();
          if (!cur || /welcome to our store|new collection|shop name|placeholder/i.test(cur)) {
            setTextSafe(b.settings, 'alert_message', messages[0], upd);
          }
        }
      }
      if (section.settings && p.brand) {
        const cur = String(section.settings.logo_text || '').trim();
        if (!cur || /^(shop\s*name|shopname)$/i.test(cur)) {
          if (section.settings.logo_text !== p.brand) {
            section.settings.logo_text = p.brand;
            upd.fields++;
          }
        }
      }
    }
  }
  headerGroup[FILLED_MARK] = upd;
  return headerGroup;
}

function buildProductInfo(userProduct, subTypes, features, langCode, brandOverride) {
  const input = String(userProduct || '').split(',')[0].trim();
  const code = langCode || 'en';

  // v6.9 铁律：模版文字不参与数据，禁止写死行业/品类文案与默认品牌。
  // 填充内容只能来自客户数据：用户提交的品牌（brandOverride）与用户 brief（input）。
  // 品牌未提供 -> 不使用品牌；无客户数据 -> 留空，由 AI 按建站内容填写。
  const brand = (brandOverride && String(brandOverride).trim()) ? String(brandOverride).trim().substring(0, 20) : '';

  // 分类词：仅从用户 brief 提取候选（示例参考），不写死任何行业词
  const LATIN_LANGS = new Set(['en','de','fr','es','it','pt','nl','pl','tr','id','vi']);
  const isLatin = LATIN_LANGS.has(code);
  const STOP = new Set(['the','and','for','with','your','you','new','hot','sale','best','free','buy','set','style','size','color','theme','shop','online','store','b2c','b2b','100','of','in','on','to']);
  const cats = input
    .replace(/[、,，;；/]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w && w.length >= 2 && !STOP.has(w.toLowerCase()))
    .filter((w) => (isLatin ? /^[A-Za-z][A-Za-z-]*$/.test(w) : true))
    .filter((w, idx, arr) => arr.indexOf(w) === idx)
    .slice(0, 3);

  return {
    name: '',                              // 不臆造标题，由 AI 按客户内容填写
    short: brand ? brand + ' Collection' : '',
    tagline: '',                           // 不臆造 slogan
    desc: input,                           // 客户自己的 brief 即真实内容
    features: [],                          // 不臆造卖点
    featureDescs: [],
    categories: subTypes && subTypes.length > 0 ? subTypes : cats,
    reviews: [],                           // 不臆造评价
    reviewDescs: [],
    brand,
  };
}

module.exports = { fillProductText, fillHeaderText, getUpdateSummary, buildProductInfo };
