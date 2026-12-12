/* eslint-disable */
/**
 * 首页装修卡片间距规范化（rules #89，v6.16）
 *
 * 规则（仅对存在 padding_top/padding_bottom 配置的卡片生效）：
 *   1) 上邻视觉卡不可设置（或无上邻/上邻为 header）-> padding_top = 75
 *   2) 下邻视觉卡不可设置 -> padding_bottom = 100
 *   3) 上邻视觉卡可设置 -> padding_top = 50
 *   4) 下邻视觉卡可设置 -> padding_bottom = 50
 *   5) 页面最后一个视觉卡 -> padding_bottom = 100
 *   同时移除被规范化卡片的 section__flush-top/section__flush-bottom（防 CSS 覆盖）。
 *
 * 用法：
 *   node scripts/theme/normalize-section-padding.js <theme_id> [--dry-run]
 *
 * 退出码：0=成功 | 1=参数错误 | 2=写入/回读失败
 */
'use strict';
const path = require('path');
const tf = require('./theme-file');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function computeProposal(home) {
  const order = home.order || Object.keys(home.sections || {});
  const visual = order.filter((id) => {
    const s = home.sections[id];
    return s && s.type !== 'custom-code' && s.type !== 'custom_css';
  });
  const canSet = (id) => {
    const st = (home.sections[id] && home.sections[id].settings) || {};
    return 'padding_top' in st && 'padding_bottom' in st;
  };
  const proposal = [];
  for (let i = 0; i < visual.length; i++) {
    const id = visual[i];
    const st = (home.sections[id] && home.sections[id].settings) || {};
    if (!('padding_top' in st) || !('padding_bottom' in st)) continue;
    const above = i > 0 ? visual[i - 1] : undefined;
    const below = i < visual.length - 1 ? visual[i + 1] : undefined;
    const pt = above === undefined || !canSet(above) ? 75 : 50;
    let pb = 50;
    if (below === undefined || !canSet(below)) pb = 100;
    proposal.push({ id, pt, pb, oldPt: st.padding_top, oldPb: st.padding_bottom, flush: /section__flush-(top|bottom)/.test(String(st.custom_class || '')) });
  }
  return proposal;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/theme/normalize-section-padding.js <theme_id> [--dry-run]');
    process.exit(1);
  }
  const dryRun = getArg(args, 'dry-run', '0') === '1' || args.includes('--dry-run');
  const home = JSON.parse(await tf.read(Number(themeId), 'templates', 'home.json'));
  const proposal = computeProposal(home);
  console.log(JSON.stringify({ themeId, dryRun, proposal }, null, 2));
  if (dryRun) process.exit(0);

  for (const p of proposal) {
    const st = home.sections[p.id].settings;
    st.padding_top = p.pt;
    st.padding_bottom = p.pb;
    if (st.custom_class) {
      st.custom_class = String(st.custom_class)
        .replace(/section__flush-top\s*/g, '')
        .replace(/section__flush-bottom\s*/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    }
  }
  await tf.write(Number(themeId), 'templates', 'home.json', JSON.stringify(home));
  const chk = JSON.parse(await tf.read(Number(themeId), 'templates', 'home.json'));
  const ok = proposal.every((p) => {
    const st = chk.sections[p.id].settings;
    return Number(st.padding_top) === p.pt && Number(st.padding_bottom) === p.pb && !/section__flush-(top|bottom)/.test(String(st.custom_class || ''));
  });
  console.log(JSON.stringify({ applied: proposal.length, verified: ok }));
  process.exit(ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
