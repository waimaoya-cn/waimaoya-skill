/**
 * theme-plan.js — 模版装修确认计划（实体状态）
 *
 * 作用：让"两段式确认"从 AI 自觉升级为可校验的状态：
 *   - 第 1 段收集后写入 temp/_theme_plan.json（决策 + 画像 + Top 匹配）
 *   - 第 2 段用户确认后 set confirmed=true
 *   - 增量修改：用户追加指令 → set <key>=<value>，不重跑确认
 *   - 中断恢复：get 读取计划恢复现场（配合 workflow.md G.40）
 *
 * 用法:
 *   node scripts/theme/theme-plan.js init <theme_id> --product="..." [--mode=default|loose|strict] [--template=xxx] [--translate=none|smart|force] [--local-images=<dir>] [--colors=xxx] [--brand=xxx] [--album=reuse|create]
 *   node scripts/theme/theme-plan.js get
 *   node scripts/theme/theme-plan.js set <key>=<value> [<key>=<value> ...]
 *   node scripts/theme/theme-plan.js clear
 */

const fs = require('fs');
const path = require('path');
const { ensureTempDir } = require('../base/exec-helper');
const { tempPath, atomicWriteFile } = require('../base/runtime-context');

const PLAN_FILE = tempPath('theme', '_theme_plan.json');

function load() {
  if (!fs.existsSync(PLAN_FILE)) return null;
  try { return JSON.parse(fs.readFileSync(PLAN_FILE, 'utf8')); } catch (_) { return null; }
}
function save(plan) {
  ensureTempDir();
  plan.updated_at = new Date().toISOString();
  const json = JSON.stringify(plan, null, 2);
  // 🚨 编码校验：含替换符(\ufffd)或典型 GBK 乱码特征 → 拒绝写入并提示（Windows PowerShell 参数中文易损坏）
  if (/\ufffd/.test(json) || /锟斤拷|烫烫烫|屯屯屯|拷锟|乱码/i.test(json)) {
    console.error('🛑 检测到编码损坏（含中文的 Windows 参数常被 GBK 误解码）。请改用 UTF-8 文件方式传入：');
    console.error('   node -e "require(\'<skill-root>/scripts/theme/theme-plan.js\').savePlan(JSON.parse(fs.readFileSync(\'body.json\',\'utf8\')))"');
    process.exit(1);
  }
  atomicWriteFile(PLAN_FILE, json, 'utf8');
  // round-trip 校验：回读确认无损
  try {
    const back = JSON.parse(fs.readFileSync(PLAN_FILE, 'utf8'));
    if (back.product !== plan.product) {
      console.warn('⚠️ 计划回读与写入不一致（product 编码可能异常），请核对 temp/_theme_plan.json');
    }
  } catch (_) {}
}

function parseArgs(args) {
  const out = {};
  for (const a of args) {
    if (!a.startsWith('--')) continue;
    const eq = a.indexOf('=');
    const k = eq === -1 ? a.slice(2) : a.slice(2, eq);
    const v = eq === -1 ? true : a.slice(eq + 1);
    out[k] = v;
  }
  return out;
}

const args = process.argv.slice(2);
const cmd = args[0];

if (cmd === 'init') {
  const themeId = args[1];
  const opts = parseArgs(args.slice(2));
  if (!themeId) { console.log('用法: theme-plan.js init <theme_id> --product="..." [options]'); process.exit(1); }
  if (!opts.product) { console.log('缺少 --product（必填）'); process.exit(1); }
  const plan = {
    theme_id: String(themeId),
    product: opts.product,
    mode: opts.mode || 'default',
    template: opts.template || '',
    translate: opts.translate || 'none',
    local_images: opts['local-images'] || '',
    colors: opts.colors || '',
    brand: opts.brand || '',
    album: opts.album || 'reuse',
    top5: opts.top5 ? String(opts.top5).split(',').filter(Boolean) : [],
    confirmed: false,
    created_at: new Date().toISOString(),
  };
  save(plan);
  console.log(JSON.stringify({ success: true, plan }, null, 2));
} else if (cmd === 'get') {
  const plan = load();
  if (!plan) { console.log(JSON.stringify({ success: false, message: '暂无计划文件（temp/_theme_plan.json）' })); process.exit(1); }
  console.log(JSON.stringify(plan, null, 2));
} else if (cmd === 'set') {
  const plan = load();
  if (!plan) { console.log(JSON.stringify({ success: false, message: '先运行 init 创建计划' })); process.exit(1); }
  for (const kv of args.slice(1)) {
    const eq = kv.indexOf('=');
    if (eq === -1) continue;
    const k = kv.slice(0, eq);
    const v = kv.slice(eq + 1);
    if (v === 'true') plan[k] = true;
    else if (v === 'false') plan[k] = false;
    else plan[k] = v;
  }
  save(plan);
  console.log(JSON.stringify({ success: true, confirmed: !!plan.confirmed, plan }, null, 2));
} else if (cmd === 'clear') {
  if (fs.existsSync(PLAN_FILE)) { fs.unlinkSync(PLAN_FILE); console.log('计划已清除'); }
  else console.log('无计划文件');
} else {
  console.log('用法: theme-plan.js init|get|set|clear');
  process.exit(1);
}
