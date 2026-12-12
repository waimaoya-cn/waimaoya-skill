/* eslint-disable */
/**
 * check-image-source.js — 图片源硬门禁（rules #113，v6.66）
 *
 * 用法：
 *   node scripts/builder/check-image-source.js --phase=plan    # 计划期：AI 未配置且无本地图时禁止 image_mode=skip
 *   node scripts/builder/check-image-source.js --phase=ready   # 素材期：进入框架/装修前，采集图/AI图/本地图至少其一可用
 *
 * 三源检测：
 *   - AI 生图：宿主模型原生能力，或已选择 Provider 并配置 apiKey/key
 *   - 本地图：plan.md 记录 image_mode=local（建站时用户提供本地文件夹）
 *   - 采集图：temp/site-builder/collected 下各站 image_catalog.json 有效图 >0（或 images/ 下有图片文件）
 *
 * 退出码：0=通过 | 1=参数错误 | 2=存在阻断问题
 */
'use strict';
const fs = require('fs');
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function aiConfigured() {
  try {
    const { checkConfigReady } = require(path.join(SKILL_ROOT, 'scripts', 'image-gen', 'image-client'));
    return !!checkConfigReady().ok;
  } catch (_) { return false; }
}

function planText() {
  try { return fs.readFileSync(require('../base/runtime-context').tempPath('site-builder', 'plan.md'), 'utf8'); } catch (_) { return ''; }
}

function localAvailable() {
  const p = planText();
  return /image_mode\s*=\s*local/i.test(p) || /--local-images\s*=/i.test(p);
}

function userConfirmedNoImage() {
  const p = planText();
  return /无图建站.*(用户|确认)/i.test(p) || /image_mode\s*=\s*skip\s*([（(]\s*用户)/i.test(p);
}

function planImageMode() {
  const m = planText().match(/image_mode\s*=\s*(\w+)/i);
  return m ? m[1].toLowerCase() : '';
}

function collectedAvailable() {
  const root = require('../base/runtime-context').tempPath('site-builder', 'collected');
  if (!fs.existsSync(root)) return false;
  const dirs = fs.readdirSync(root).filter((d) => fs.statSync(path.join(root, d)).isDirectory());
  let count = 0;
  for (const d of dirs) {
    const cat = path.join(root, d, 'image_catalog.json');
    if (fs.existsSync(cat)) {
      try {
        const c = JSON.parse(fs.readFileSync(cat, 'utf8'));
        const arr = Array.isArray(c) ? c : (c.images || c.catalog || []);
        count += arr.filter((x) => x && (x.src || x.url || x.path)).length;
      } catch (_) {}
    }
    if (!count) {
      const imgDir = path.join(root, d, 'images');
      if (fs.existsSync(imgDir)) {
        count += fs.readdirSync(imgDir).filter((f) => /\.(jpg|jpeg|png|webp|gif)$/i.test(f)).length;
      }
    }
  }
  return count > 0;
}

function main() {
  const args = process.argv.slice(2);
  const phase = getArg(args, 'phase', '');
  if (!['plan', 'ready'].includes(phase)) {
    console.error('用法: node scripts/builder/check-image-source.js --phase=plan|ready');
    process.exit(1);
  }
  const ai = aiConfigured();
  const local = localAvailable();
  const collected = collectedAvailable();
  const mode = planImageMode();
  const problems = [];
  if (phase === 'plan') {
    if (!ai && !local && mode === 'skip' && !userConfirmedNoImage()) {
      problems.push('采集计划 image_mode=skip 被禁止（rules #113）：AI 生图未配置且无本地文件夹时，必须使用 website_download（研究链 Top-N 参考站采集图），或用户显式确认无图建站并在 plan.md 记录');
    }
  } else if (phase === 'ready') {
    if (!ai && !local && !collected) {
      problems.push('图片源缺失（rules #113）：无 AI 生图配置、无本地图、无采集图，禁止进入框架/装修；请先执行 website_download 采集参考站图片，或用户显式确认无图建站');
    }
  }
  const out = { phase, ai, local, collected, imageMode: mode, ok: problems.length === 0, problems };
  console.log(JSON.stringify(out, null, 2));
  process.exitCode = problems.length ? 2 : 0;
}

main();
