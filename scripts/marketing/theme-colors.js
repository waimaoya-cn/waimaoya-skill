/* eslint-disable */
/**
 * 营销插件配色自动生成：读取「模版装修主体配置」并按规则计算配色
 *
 * 适用插件：弹窗公告（popup）/ 满减活动（rebate）/ 限时促销（seckill）
 * 逻辑：创建时用户未指定具体颜色 → 先读取主题 settings_data.json 的 color_schemes
 *       （默认方案 default_color_scheme）→ 按本脚本规则计算颜色 → 填入各插件颜色字段。
 *
 * 用法：
 *   node scripts/marketing/theme-colors.js                 # 自动取当前启用模板（is_default=1）
 *   node scripts/marketing/theme-colors.js --theme-id=1067 # 指定模板
 *   node scripts/marketing/theme-colors.js --scheme=dark   # 指定配色方案（默认取 default_color_scheme）
 *
 * 输出 JSON：
 *   {
 *     themeId, schemeName,
 *     colors:   { primary, onPrimary, bg, surface, text, subtext, heading, sale, regularPrice, border, overlay },
 *     derived:  { primaryDark, primaryLight, primaryFade85, primaryFade90, onPrimaryText, isDarkBg },
 *     popup:    { global_bg_color, button_background, button_text, ... }   // diy_style 映射
 *     rebate:   { banner_text_color_value, global_banner_color_value, product_detail_color_value }
 *     seckill:  { banner_text_color_value, sale_bar_color_value, product_detail_color_value, product_detail_sale_bar_color_value }
 *   }
 */
const api = require('../base/api-client');

function hexToRgb(hex) {
  let h = String(hex || '').trim().replace(/^#/, '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return { r: 255, g: 255, b: 255 };
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}
function rgbToHex({ r, g, b }) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function mix(hex1, hex2, ratio2) {
  const a = hexToRgb(hex1);
  const b = hexToRgb(hex2);
  const r = a.r + (b.r - a.r) * ratio2;
  const g = a.g + (b.g - a.g) * ratio2;
  const bl = a.b + (b.b - a.b) * ratio2;
  return rgbToHex({ r, g, b: bl });
}
function lighten(hex, pct) { return mix(hex, '#ffffff', pct / 100); }
function darken(hex, pct) { return mix(hex, '#000000', pct / 100); }
function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function contrastText(hex) {
  return luminance(hex) > 0.55 ? '#222222' : '#ffffff';
}

function buildColors(settings) {
  const primary = settings.button || '#e1927f';
  const bg = settings.background || '#ffffff';
  const surface = settings.background_secondary || '#F5F5F5';
  const text = settings.text || '#222222';
  const subtext = settings.subtext || '#666666';
  const heading = settings.heading_text || text;
  const sale = settings.price_sale || '#e84e4e';
  const regularPrice = settings.price_regular || text;
  const border = settings.border || '#eeeeee';
  const isDarkBg = luminance(bg) < 0.35;
  const onPrimary = settings.button_label || contrastText(primary);
  const overlay = isDarkBg ? rgba('#000000', 0.75) : rgba('#000000', 0.6);
  const primaryDark = darken(primary, 15);
  const primaryLight = lighten(primary, 15);
  const primaryFade85 = mix(primary, '#ffffff', 0.85);
  const primaryFade90 = mix(primary, '#ffffff', 0.9);
  const onPrimaryText = contrastText(primary);
  const mainText = isDarkBg ? '#ffffff' : text;
  const subText = isDarkBg ? '#c9c9c9' : subtext;
  const priceColor = isDarkBg ? lighten(sale, 10) : sale;
  const regularPriceColor = isDarkBg ? '#ffffff' : regularPrice;
  const borderColor = isDarkBg ? lighten(border, 20) : border;

  const bannerText = {
    timeType: 2,
    text_color: onPrimaryText,
    countdown_background_color: primaryFade90,
    countdown_text_color: primaryDark,
    underpainting_color1: primaryDark,
    underpainting_color2: primaryLight,
  };
  const globalBanner = {
    text_color: onPrimaryText,
    underpainting_color1: primaryDark,
    underpainting_color2: primaryLight,
  };
  const saleBar = {
    color_type: 2,
    sale_bar_background: primaryFade90,
    sale_bar_color_1: primaryDark,
    sale_bar_color_2: primaryLight,
    sale_bar_text_color: mainText,
    left_top_tag_background1: primaryDark,
    left_top_tag_background2: primaryLight,
    left_top_tag_color: onPrimaryText,
  };
  const detailSaleBar = {
    color_type: 2,
    sale_bar_background: primaryFade90,
    sale_bar_color_1: primaryDark,
    sale_bar_color_2: primaryLight,
  };

  return {
    colors: {
      primary, onPrimary, bg, surface, text: mainText, subtext: subText,
      heading: isDarkBg ? '#ffffff' : heading, sale: priceColor,
      regularPrice: regularPriceColor, border: borderColor, overlay,
    },
    derived: {
      primaryDark, primaryLight, primaryFade85, primaryFade90,
      onPrimaryText, isDarkBg,
    },
    popup: {
      // diy_style 全局样式（各类型在此基础上扩展）
      global_bg_color: overlay,
      button_background: primary,
      button_text: onPrimary,
      text_color: mainText,
      border_color: borderColor,
    },
    rebate: {
      banner_text_color_value: bannerText,
      global_banner_color_value: globalBanner,
      product_detail_color_value: bannerText,
    },
    seckill: {
      banner_text_color_value: bannerText,
      sale_bar_color_value: saleBar,
      product_detail_color_value: bannerText,
      product_detail_sale_bar_color_value: detailSaleBar,
    },
  };
}

async function main() {
  const args = process.argv.slice(2);
  const getArg = (name) => {
    const a = args.find((x) => x.startsWith('--' + name + '='));
    return a ? a.split('=')[1] : null;
  };
  const themeIdArg = getArg('theme-id');
  const schemeArg = getArg('scheme');

  let themeId = themeIdArg;
  let schemeName = schemeArg;
  if (!themeId) {
    const r = await api.request('GET', '/api/skill/theme/get-shop-theme-list');
    if (r.code !== 200) throw new Error('获取店铺模板列表失败: ' + (r.message || r.code));
    const def = (r.data || []).find((t) => String(t.is_default) === '1');
    if (!def) throw new Error('未找到默认模板（is_default=1），请用 --theme-id 指定');
    themeId = def.id;
  }

  const fc = await api.request('POST', '/api/skill/theme-liquid/get-file-content', {
    theme_id: String(themeId),
    dir_name: 'config',
    file_name: 'settings_data.json',
  });
  if (fc.code !== 200) throw new Error('读取 settings_data.json 失败: ' + (fc.message || fc.code));
  const raw = fc.data && fc.data.file_content && fc.data.file_content.content;
  if (!raw) throw new Error('settings_data.json 内容为空');
  let parsed;
  try { parsed = JSON.parse(raw); } catch (_) { throw new Error('settings_data.json 解析失败'); }
  const current = parsed.current || {};
  const schemes = current.color_schemes || {};
  schemeName = schemeName || current.default_color_scheme || 'default';
  const scheme = schemes[schemeName];
  if (!scheme || !scheme.settings) throw new Error('配色方案不存在: ' + schemeName + '，可用: ' + Object.keys(schemes).join(', '));

  const result = { themeId: Number(themeId), schemeName, ...buildColors(scheme.settings) };
  console.log(JSON.stringify(result, null, 2));
}

main().catch((e) => {
  console.error('ERROR: ' + e.message);
  process.exit(1);
});
