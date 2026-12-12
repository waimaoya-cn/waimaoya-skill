/* eslint-disable */
/**
 * 模版装修后浏览器实测检查（rules #87，v6.14；v6.30 提速）
 *
 * 在真实浏览器（无头 Chrome + CDP）中打开预览地址（每次随机 key），断言：
 *   ① 一级菜单全部单行（同一 top），header 容器高度 ≤120px、无横向溢出；
 *   ② 首页第一个可见 section 为 hero 类区块（slider/custom-content/image-banner/hero/image-with-text）；
 *   ③ hero 无"背景大图 + 方块图"双图叠加：非 slider 类 hero 可见大图 ≤1；slider 类按当前激活页统计；
 *   ④ hero 文字对比：本地 CDP 成对截图自动测量标题行框背景像素，普通文字 ≥4.5:1、大字 ≥3:1；未知/低对比仍阻断；
 *   ⑤ 渲染 DOM 无模板默认文案/非拉丁字符残留。
 *
 * v6.30：与 qa-rendered-visual.js 共用 render-check-expr.js（口径一致）；CDP 每步 20s 超时；
 * 固定 9s 等待改为 waitFor 就绪（≤12s）；预览 URL 走 preview-url.js（随机 key）。
 *
 * 用法:
 *   node scripts/theme/check-rendered-layout.js <theme_id>
 *   node scripts/theme/check-rendered-layout.js <theme_id> --base-url=http://shop.com
 *   node scripts/theme/check-rendered-layout.js <theme_id> --widths=1440,1280
 *
 * 退出码: 0=通过 | 1=参数错误 | 2=存在问题（未通过）
 */
'use strict';
const { execFile: _execFile, spawnSync } = require('child_process');
const execFile = (cmd, args, opts, cb) => {
  if (typeof opts === 'function') { cb = opts; opts = {}; }
  return _execFile(cmd, args, Object.assign({ windowsHide: true }, opts || {}), cb);
};
const fs = require('fs');
const os = require('os');
const path = require('path');
const { buildCheckExpr, evalChecks } = require('./render-check-expr');
const { navigatePreview, resolvePreviewBase, assertBrowserPreview, redactPreviewEvidence } = require('./preview-url');
const { captureHeroContrast } = require('./hero-contrast');

const PROFILE_PREFIX = 'check-layout-';

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function resolveChrome() { return require('../base/platform-tools').requireBrowser(); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms, label) => Promise.race([p, sleep(ms).then(() => { throw new Error(label + ' timeout'); })]);

/** 清理本 skill 遗留的无头 profile 目录（只删自己的前缀目录，不碰用户 Chrome） */
function sweepStaleProfiles() { /* Cleanup only the profile created by this invocation, in finally. */ }

async function launchChrome(chrome) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), PROFILE_PREFIX));
  const userData = path.join(tmpDir, 'profile');
  const child = execFile(chrome, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
    '--disable-notifications', '--mute-audio', '--disable-extensions',
    '--disable-features=HttpsUpgrades',
    '--user-data-dir=' + userData, '--remote-debugging-port=0',
  ]);
  let port = null;
  for (let i = 0; i < 80; i++) {
    const pf = path.join(userData, 'DevToolsActivePort');
    if (fs.existsSync(pf)) {
      try {
        const ls = fs.readFileSync(pf, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (ls.length >= 1) { port = parseInt(ls[0], 10); break; }
      } catch (_) {}
    }
    await sleep(250);
  }
  if (!port) { try { child.kill(); } catch (_) {} try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {} return null; }
  let wsUrl = '';
  for (let i = 0; i < 30; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      const page = (list || []).find((t) => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (_) {}
    await sleep(300);
  }
  return { child, tmpDir, wsUrl };
}

/** 等待页面就绪：document complete 且桌面 header 出现（上限 12s） */
async function waitForReady(send, capMs) {
  const expr = `(() => { const d = document; return d.readyState === 'complete' && !!(d.querySelector('[data-screen="f-header__desktop"]') || d.querySelector('.f-header__desktop') || d.querySelector('.f-header')); })()`;
  const t0 = Date.now();
  while (Date.now() - t0 < capMs) {
    try {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
      if (r.result && r.result.value === true) return true;
    } catch (_) {}
    await sleep(400);
  }
  return false;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/theme/check-rendered-layout.js <theme_id> [--base-url=] [--widths=1440,1280]');
    process.exit(1);
  }
  // 后台与商城允许不同域名；缺省目标必须来自当前店铺签发 API。
  const base = await resolvePreviewBase(getArg(args, 'base-url', ''));
  const widths = (getArg(args, 'widths', '1440,1280,768,390') || '1440,1280,768,390').split(',').map((s) => parseInt(s, 10)).filter(Boolean);
  const chrome = resolveChrome();
  sweepStaleProfiles();
  const env = await launchChrome(chrome);
  if (!env) { console.error('Chrome 启动失败'); process.exit(2); }
  const { child, tmpDir, wsUrl } = env;
  const results = [];
  try {
    const ws = new (require('../base/platform-tools').getWebSocket())(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('WS error')); });
    let seq = 0; const pending = new Map();
    ws.onmessage = (ev) => {
      try {
        const m = JSON.parse(ev.data);
        if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
      } catch (_) {}
    };
    const send = (method, params = {}) => withTimeout(new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); }), 20000, method);
    await send('Page.enable');
    await send('Runtime.enable');
    for (const w of widths) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 1100 });
      const pageUrl = await navigatePreview(send, themeId, base, '');
      const ready = await waitForReady(send, 12000);
      if (!ready) throw new Error('Page readiness timeout');
      await send('Emulation.setTouchEmulationEnabled', { enabled: w < 1100 });
      await send('Runtime.evaluate', {expression: "(async()=>{ await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,4000))]);const until=Date.now()+9000;for(let y=0;y<document.body.scrollHeight&&Date.now()<until;y+=Math.max(300,innerHeight*0.8)){scrollTo(0,y);await new Promise(r=>setTimeout(r,100));}scrollTo(0,0);await new Promise(r=>setTimeout(r,500));return true;})()",awaitPromise:true,returnByValue:true});
      const r = await send('Runtime.evaluate', { expression: buildCheckExpr(), returnByValue: true });
      const data = (r.result && r.result.value) || {};
      if (r.exceptionDetails) data._evalError = String(r.exceptionDetails.text || '') + ' ' + String((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || '').slice(0, 200);
      if (data._evalError) data._evalProblem = true;
      await captureHeroContrast(send, data, { themeId, viewport: w, outputDir: require('../base/runtime-context').tempPath('site-builder', 'qa', String(themeId)) });
      const problems = evalChecks(data);
      if (!ready) problems.unshift('页面未就绪（12s 内未出现桌面 header）');
      await assertBrowserPreview(send, pageUrl);
      results.push({ viewport: w, data: redactPreviewEvidence(data), problems: redactPreviewEvidence(problems) });
    }
    ws.close();
  } catch (e) {
    console.error('检查执行失败: ' + redactPreviewEvidence(e.message));
    results.push({ error: redactPreviewEvidence(e.message) });
  } finally {
    try {
      if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { timeout: 10000, windowsHide: true });
      else child.kill();
    } catch (_) {}
    await sleep(1500);
    for (let i = 0; i < 3; i++) {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); break; } catch (_) {}
      await sleep(600);
    }
  }
  const allProblems = results.flatMap((r) => (r.problems || []).map((p) => '[' + r.viewport + 'px] ' + p));
  for (const r of results) if (r.error) allProblems.push('Browser session failed: ' + r.error);
  if (results.filter(r=>r.viewport).length !== widths.length || widths.length === 0) allProblems.push('Incomplete viewport checks');
  const summary = { themeId, base, viewports: widths, results: results.map((r) => ({ viewport: r.viewport, problems: r.problems || [], header: r.data && r.data.header, hero: r.data && r.data.hero, sectionGaps: r.data && r.data.sectionGaps, textResidue: r.data && r.data.textResidue, evalError: r.data && r.data._evalError })), ok: allProblems.length === 0 };
  console.log(JSON.stringify(redactPreviewEvidence(summary), null, 1));
  process.exit(summary.ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + redactPreviewEvidence(e.message)); process.exit(1); });
