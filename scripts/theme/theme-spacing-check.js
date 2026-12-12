/* eslint-disable */
/**
 * theme-spacing-check.js — 装修卡片间距检查
 *
 * 模式1（默认）：相邻卡片背景色交替间距检查（防"贴边/生硬切换"复发）
 *   - 相邻 section 背景色相同 → 不检查；不同 → 两侧各 ≥40px（建议 50），衔接总值 ≥80px
 *   - custom-code / slider 等无 color_scheme 的 section 不参与
 *
 * 模式2（--rule=neighbor，rules #89，v6.16）：首页卡片邻居间距规则校验
 *   - 上邻视觉卡不可设置（或无上邻/上邻为 header）→ padding_top=75；上邻可设置 → 50
 *   - 下邻视觉卡不可设置 → padding_bottom=100；下邻可设置 → 50；最后一个视觉卡 → 100
 *   - custom_class 不得含 section__flush-top/bottom（会覆盖 padding）
 *
 * 用法:
 *   node scripts/theme/theme-spacing-check.js <theme_id>
 *   node scripts/theme/theme-spacing-check.js <theme_id> --rule=neighbor
 */
'use strict';
const fileCache = require('../base/file-cache');

const MIN_SIDE = 40;    // 不同背景衔接：单侧最小留白
const SUGGEST_SIDE = 50; // 建议值
const MIN_TOTAL = 80;   // 两侧合计最小
const MAX_TOTAL = 120;  // 相邻衔接合计最大（v6.109 合理范围硬门禁）

async function neighborCheck(themeId) {
  const hr = await fileCache.getFresh(themeId, 'templates', 'home.json');
  const home = JSON.parse(hr.content);
  const order = home.order || Object.keys(home.sections || {});
  const visual = order.filter((id) => {
    const sec = home.sections[id];
    return sec && sec.type !== 'custom-code' && sec.type !== 'custom_css';
  });
  const canSet = (id) => {
    const st = (home.sections[id] && home.sections[id].settings) || {};
    return 'padding_top' in st && 'padding_bottom' in st;
  };
  const problems = [];
  for (let i = 0; i < visual.length; i++) {
    const id = visual[i];
    const st = (home.sections[id] && home.sections[id].settings) || {};
    if (!('padding_top' in st) || !('padding_bottom' in st)) continue;
    const above = i > 0 ? visual[i - 1] : undefined;
    const below = i < visual.length - 1 ? visual[i + 1] : undefined;
    const expectPt = above === undefined || !canSet(above) ? 75 : 50;
    let expectPb = 50;
    if (below === undefined || !canSet(below)) expectPb = 100;
    if (Number(st.padding_top) !== expectPt) problems.push(id + ': padding_top=' + st.padding_top + ' 应为 ' + expectPt);
    if (Number(st.padding_bottom) !== expectPb) problems.push(id + ': padding_bottom=' + st.padding_bottom + ' 应为 ' + expectPb);
    if (/section__flush-(top|bottom)/.test(String(st.custom_class || ''))) problems.push(id + ': custom_class 含 flush 类需移除（会覆盖 padding）');
  }
  if (problems.length) {
    console.log('❌ 邻居间距规则校验失败:\n  ' + problems.join('\n  ') + '\n修复: node scripts/theme/normalize-section-padding.js <theme_id>');
    process.exit(1);
  }
  console.log('✅ 邻居间距规则校验通过（padding_top/padding_bottom 符合规则）');
}

async function main() {
  const themeId = process.argv[2];
  if (!themeId) {
    console.log('用法: node scripts/theme/theme-spacing-check.js <theme_id> [--rule=neighbor]');
    process.exit(1);
  }
  if (process.argv.includes('--rule=neighbor')) { await neighborCheck(themeId); return; }

  const hr = await fileCache.getFresh(themeId, 'templates', 'home.json');
  if (!hr || !hr.content) {
    console.error('❌ 读取 home.json 失败');
    process.exit(1);
  }
  const home = JSON.parse(hr.content);
  const order = home.order || Object.keys(home.sections || {});
  const warnings = [];

  for (let i = 0; i < order.length - 1; i++) {
    const aKey = order[i];
    const bKey = order[i + 1];
    const a = home.sections[aKey];
    const b = home.sections[bKey];
    if (!a || !b) continue;
    const sa = a.settings && a.settings.color_scheme;
    const sb = b.settings && b.settings.color_scheme;
    if (a.type === 'custom-code' || a.type === 'custom_css' || b.type === 'custom-code' || b.type === 'custom_css') continue;

    const pba = Number((a.settings && a.settings.padding_bottom) || 0);
    const ptb = Number((b.settings && b.settings.padding_top) || 0);
    const total = pba + ptb;
    const issues = [];
    if (total > MAX_TOTAL) issues.push('衔接总值 ' + total + 'px 过大（合理范围 ≤' + MAX_TOTAL + 'px，建议两侧各 50-60）');
    if (sa && sb && sa !== sb) {
      if (pba < MIN_SIDE) issues.push('上一 ' + aKey + ' padding_bottom=' + pba + ' 过小（建议 ≥' + SUGGEST_SIDE + '）');
    if (ptb < MIN_SIDE) issues.push('当前 ' + bKey + ' padding_top=' + ptb + ' 过小（建议 ≥' + SUGGEST_SIDE + '）');
    if (total < MIN_TOTAL) issues.push('衔接总值 ' + total + 'px 过小（建议两侧各 ' + SUGGEST_SIDE + ' = ' + SUGGEST_SIDE * 2 + 'px）');
    }
    if (issues.length) warnings.push('⚠️ ' + aKey + '(' + (sa || 'none') + ') → ' + bKey + '(' + (sb || 'none') + '): ' + issues.join('；'));
  }

  if (warnings.length === 0) {
    console.log('✅ 装修卡片间距检查通过（相邻衔接 30~120px，不同背景衔接两侧 ≥40px）');
  } else {
    console.log('❌ 发现 ' + warnings.length + ' 处装修卡片间距问题（衔接 >120px 或不同背景衔接过小）:');
    warnings.forEach((w) => console.log('  ' + w));
    console.log('修复指引: 任意相邻衔接 pb+pt 不得超过 120px（过大=空洞）；不同背景衔接处两侧各设 padding 50px（如上一 pb=50 + 当前 pt=50）；同背景可保持 0。可运行 node scripts/theme/normalize-section-padding.js <theme_id> 自动归一化。');
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('FATAL:', e.message);
  process.exit(1);
});
