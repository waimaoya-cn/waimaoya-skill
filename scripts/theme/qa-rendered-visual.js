/* eslint-disable */
/**
 * 装修后浏览器访问 + 截图 + 视觉排查看板（智能建站阶段 5 正式步骤，rules #87，v6.14.1；v6.30 提速；v6.30.2 视觉硬门禁恢复；v6.43 并发提速）
 *
 * v6.30 优化（保留）：
 *   - 布局表达式与 check-rendered-layout.js 共享 render-check-expr.js（口径一致）
 *   - waitFor 页面就绪（≤12s）；CDP 每步 20s 硬超时，杜绝无限挂起
 *   - 预览 URL 统一走 preview-url.js；每次使用新 key，在 CDN 保留 query 时避开旧缓存，并核对实际响应。
 *   - 截图降采样后送视觉；qa-report.json 在布局+截图完成后即写盘，视觉结果随后补写
 *
 * v6.30.2 视觉硬门禁恢复（用户反馈：v6.30 把视觉检验弱化为"失败/超时自动跳过、仅建议不阻断"
 * 导致布局通过但视觉效果差）：
 *   - 视觉检验为硬门禁：视觉工具不可用 / 视觉模型调用失败 / 超时 → 记 failed 并 exit 2（不再静默跳过）
 *   - 视觉模型报告的 critical 问题（严重乱码/遮挡/错位/样式错误等）→ overall=fail（不再仅 advisory）
 *   - --vision=0 不再允许跳过视觉（显式传入也会被拒绝并提示，必须 --vision=1/auto 执行）
 *   - 视觉 120s 硬上限保留（提速），但超时 = 失败而非跳过
 *   - 修复 analyzeVisionMd 关键词乱码（UTF-8 中文关键词），确保视觉问题能被真实识别
 *
 * v6.43 并发提速（质量门禁不变）：
 *   - 双视口（1440/390）改为并发执行：各自独立 Chrome 会话（profile 隔离），布局检查+截图并行
 *   - 懒加载滚动改为「完整下滑一遍(120ms/步) → 底部 hold 600ms → 图片就绪轮询(上限 8s) → 反向一遍(80ms/步) → 顶部 400ms」
 *   - 截图改 JPEG q88（视觉 QA 无需无损），文件名 qa-<width>.jpg
 *   - 视觉保持单次 --together 多图调用 + 120s 硬上限；报告结构/退出码不变；无新增 CLI 参数
 *
 * 用法:
 *   node scripts/theme/qa-rendered-visual.js <theme_id>
 *   node scripts/theme/qa-rendered-visual.js <theme_id> --base-url=http://shop.com
 *   node scripts/theme/qa-rendered-visual.js <theme_id> --vision=1|auto
 *   node scripts/theme/qa-rendered-visual.js <theme_id> --out=temp/site-builder/qa
 *
 * 退出码: 0=通过 | 1=参数错误 | 2=存在问题（布局门禁/截图/视觉未通过）
 */
'use strict';
require('../base/legacy-compat').importLegacyEnvironment();

const { spawnSync, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const api = require('../base/api-client');
const tf = require('./theme-file');
const { buildCheckExpr, evalChecks } = require('./render-check-expr');
const { navigatePreview, resolvePreviewBase, assertBrowserPreview, redactPreviewEvidence } = require('./preview-url');
const { captureHeroContrast } = require('./hero-contrast');
const sampleRefs = require('./sample-refs');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
// Host/skill discovery supplies a compatible visual adapter through these variables.
// No visual Skill is hard-coded: absent an adapter, visual review remains unverified.
function resolveVisionAdapter() {
  const command = String(process.env.WAI_MAO_YA_VISION_COMMAND || '').trim();
  if (!command) return null;
  let args = [];
  try { args = JSON.parse(process.env.WAI_MAO_YA_VISION_ARGS || '[]'); } catch (_) { return null; }
  return Array.isArray(args) ? { command, args: args.map(String) } : null;
}
const VISION_ADAPTER = resolveVisionAdapter();
const WIDTHS = [1440, 768, 390];
const { buildExperienceExpr, evaluateExperience } = require('./experience-check');
const PYTHON_CANDIDATES = [
  process.env.PYTHON_BIN || process.env.PYTHON,
  'python3',
  'python',
  'py',
].filter(Boolean);

// Optional screenshot preprocessing uses a compatible Python/Pillow interpreter.
function pyVersionOK(out) {
  const m = String(out || '').trim().match(/^(\d+)\.(\d+)/);
  if (!m) return false;
  const major = parseInt(m[1], 10);
  const minor = parseInt(m[2], 10);
  return major > 3 || (major === 3 && minor >= 10);
}

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function resolveChrome() { return require('../base/platform-tools').requireBrowser(); }

function resolvePython() {
  for (const cand of PYTHON_CANDIDATES) {
    try {
      const r = spawnSync(cand, ['-c', 'import sys; print(sys.version.split()[0])'], { timeout: 8000, encoding: 'utf8', windowsHide: true });
      if (r.status === 0 && r.stdout && pyVersionOK(r.stdout)) return cand;
    } catch (_) {}
  }
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms, label) => Promise.race([p, sleep(ms).then(() => { throw new Error(label + ' timeout'); })]);

/** 清理本 skill 遗留的无头 profile 目录（只删自己的前缀目录，不碰用户 Chrome） */
function sweepStaleProfiles() { /* Cleanup only the profile created by this invocation, in finally. */ }

async function launchChrome(chrome) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-shot-'));
  const userData = path.join(tmpDir, 'profile');
  const child = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
    '--disable-notifications', '--mute-audio', '--disable-extensions',
    '--disable-features=HttpsUpgrades',
    '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    '--user-data-dir=' + userData, '--remote-debugging-port=0',
  ], { stdio: 'ignore', windowsHide: true });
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

/** 等待页面就绪：document complete 且桌面 header 出现（上限 12s，轮询 250ms） */
async function waitForReady(send, capMs) {
  const expr = `(() => { const d = document; return d.readyState === 'complete' && !!(d.querySelector('[data-screen="f-header__desktop"]') || d.querySelector('.f-header__desktop') || d.querySelector('.f-header')) && (!!d.querySelector('.swiper-slide-active') || !d.querySelector('.swiper-container')); })()`;
  const t0 = Date.now();
  while (Date.now() - t0 < capMs) {
    try {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
      if (r.result && r.result.value === true) return true;
    } catch (_) {}
    await sleep(250);
  }
  return false;
}

function findSeeOutput(stdout) {
  const m = String(stdout || '').match(/output_path=(\S+)/g) || [];
  return m.map((x) => x.split('=').slice(1).join('=')).filter((p) => fs.existsSync(p));
}

/** v6.30.2：修复关键词乱码，使用 UTF-8 中文关键词，确保视觉问题可被真实识别 */
function analyzeVisionMd(md) {
  if (!md) return { text: '', critical: [] };
  const body = String(md).replace(/^---[\s\S]*?---/, '').trim();
  const markers = ['严重', '完全不可见', '完全无法', '乱码', '缺失', '重复', '错位', '不可读', '遮挡', '样式错误', '视觉问题', '明显难看', '空白页', '无内容'];
  const critical = [];
  for (const k of markers) {
    let idx = body.indexOf(k);
    while (idx >= 0) {
      const pre = body.slice(Math.max(0, idx - 3), idx);
      const negated = /(无|没有|不存在|正常|正确)/.test(pre);
      if (!negated) { critical.push(k); break; }
      idx = body.indexOf(k, idx + k.length);
    }
  }
  return { text: body.slice(0, 2000), critical };
}

/** 截图降采样（最大宽 1024，JPEG q82），PIL 不可用则回退原图 */
/** v6.108：解析 UI 美观评分 JSON（视觉模型按 8 维度打分） */
function parseUiScore(md) {
  if (typeof md != 'string') return null;
  // 先剥离 frontmatter（其中 task 行可能含花括号描述，会干扰对象提取）
  const body = String(md).replace(/^---[\s\S]*?---\s*/, '');
  let jsonText = '';
  // 优先取 json 代码块
  const fence = body.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence && fence[1]) {
    jsonText = fence[1].trim();
  } else {
    const objMatch = body.match(/\{[\s\S]*\}/);
    if (objMatch) jsonText = objMatch[0];
  }
  if (!jsonText) return null;
  let j = null;
  try { j = JSON.parse(jsonText); } catch (_) { return null; }
  if (j == null) return null;
  if (typeof j != 'object') return null;
  const s = (j.scores && typeof j.scores == 'object') ? j.scores : {};
  const dims = [['first_impression', 20], ['layout', 20], ['color', 15], ['typography', 15], ['image', 15], ['component', 10], ['detail', 5], ['mobile', 5]];
  const scores = {};
  let total = 0;
  let valid = true;
  for (const item of dims) {
    const k = item[0], max = item[1];
    const v = Number(s[k]);
    if (isNaN(v)) { valid = false; break; }
    if (v < 0) { valid = false; break; }
    const capped = Math.min(v, max);
    scores[k] = Math.round(capped);
    total = total + capped;
  }
  if (valid == false) return null;
  const score = Math.min(100, Math.round((total / 105) * 100));
  let grade = 'D';
  if (score >= 95) grade = 'S';
  else if (score >= 85) grade = 'A';
  else if (score >= 75) grade = 'B';
  else if (score >= 60) grade = 'C';
  const issues = [];
  if (Array.isArray(j.issues)) {
    for (const it of j.issues) {
      const problem = String((it && it.problem) || '');
      if (problem.length > 0) {
        issues.push({ level: String((it && it.level) || 'low').toLowerCase(), problem: problem, suggestion: String((it && it.suggestion) || '') });
      }
    }
  }
  return { ui_beauty_score: score, grade: grade, scores: scores, issues: issues };
}

/** v6.110：PC/手机双视口评分门禁——双端均 ≥85 才 ok；返回聚合结果与修复提示 */
function evalUiGate(vision) {
  const hints = [];
  if (vision && vision.skipped) return { ok: false, hints: ['ui-score: 视觉审查已跳过：能力不可用'], uiBeauty: null, minScore: null, objectiveExit: null };
  if (!vision || vision.failed) {
    hints.push('ui-score: 视觉检验失败，无法评分');
    return { ok: false, hints, uiBeauty: null, minScore: -1, objectiveExit: null };
  }
  const d = (vision.desktop && vision.desktop.uiBeauty) || null;
  const m = (vision.mobile && vision.mobile.uiBeauty) || null;
  if (!d) {
    hints.push('ui-score[PC]: 视觉未返回有效评分 JSON，请检查视觉模型输出');
    return { ok: false, hints, uiBeauty: null, minScore: -1, objectiveExit: null };
  }
  if (!m) {
    hints.push('ui-score[手机]: 视觉未返回有效评分 JSON，请检查视觉模型输出');
    return { ok: false, hints, uiBeauty: { desktop: d, mobile: null, ui_beauty_score: d.ui_beauty_score, grade: d.grade }, minScore: -1, objectiveExit: null };
  }
  const ds = d.ui_beauty_score;
  const ms = m.ui_beauty_score;
  const ts = vision.tablet?.uiBeauty?.ui_beauty_score;
  if (!Number.isFinite(ts)) return { ok:false, hints:['Tablet visual review missing'], uiBeauty:null, minScore:-1, objectiveExit:null };
  const min = Math.min(ds, ms, ts);
  const grade = min >= 95 ? 'S' : min >= 85 ? 'A' : min >= 75 ? 'B' : min >= 60 ? 'C' : 'D';
  const uiBeauty = { desktop: d, tablet: vision.tablet.uiBeauty, mobile: m, ui_beauty_score: min, grade };
  const ok = ds >= 85 && ms >= 85 && ts >= 85;
  hints.push('ui-score[tablet]: ' + ts);
  hints.push('ui-score[PC]: ' + ds + ' (' + d.grade + ')' + (ds >= 85 ? ' 通过' : ' 未达标'));
  hints.push('ui-score[手机]: ' + ms + ' (' + m.grade + ')' + (ms >= 85 ? ' 通过' : ' 未达标'));
  if (!ok) {
    if (min >= 70) hints.push('ui-score ' + min + ' (' + grade + ')：70-84 需按 issues 局部优化（间距/颜色/图片）后重新评分');
    else hints.push('ui-score ' + min + ' (' + grade + ')：低于 70 需找原因→修复→重新评分（必要时按 issues 重生成）；若客观原因无法提升，记录 objectiveExit 并交用户决策');
  } else if (min > 95) {
    hints.push('ui-score: ' + min + ' (S) 通过，优秀模板库候选');
  } else {
    hints.push('ui-score: ' + min + ' (' + grade + ') 通过');
  }
  const pushIssues = (label, ui) => {
    if (!ui) return;
    (ui.issues || []).forEach((x) => hints.push('ui-issue[' + label + '][' + x.level + ']: ' + x.problem + ' => ' + x.suggestion));
  };
  pushIssues('PC', d);
  pushIssues('手机', m);
  return { ok, hints, uiBeauty, minScore: min, objectiveExit: null };
}

function downscaleScreenshots(screenshots) {
  const py = resolvePython();
  if (!py) return screenshots;
  const script = `
import sys
from PIL import Image
out = []
for f in sys.argv[1:]:
    try:
        im = Image.open(f).convert('RGB')
        if im.width > 1024:
            h = round(im.height * 1024 / im.width)
            im = im.resize((1024, h), Image.LANCZOS)
        o = f.rsplit('.', 1)[0] + '-v.jpg'
        im.save(o, 'JPEG', quality=82)
        out.append(o)
    except Exception as e:
        out.append('ERR:' + str(e)[:80])
print('\\n'.join(out))
`;
  try {
    const r = spawnSync(py, ['-c', script, ...screenshots], { timeout: 30000, encoding: 'utf8', windowsHide: true });
    if (r.status === 0) {
      const lines = String(r.stdout || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const ok = lines.filter((l) => !l.startsWith('ERR:') && fs.existsSync(l));
      if (ok.length) return ok;
    }
  } catch (_) {}
  return screenshots;
}

/**
 * v6.30.2：视觉检验 = 硬门禁。
 *  - 工具不可用 / 调用失败 / 超时 → { failed: true }（调用方 exit 2）
 *  - --vision=0 不再允许跳过视觉（显式传入也会失败并提示）
 */
function runVision(screenshots, outDir, visionMode, viewport) {
  if (visionMode === '0' || visionMode === 'skip') return Promise.resolve({ available: false, skipped: true, failed: false, findings: [], critical: [], reason: '视觉审查已跳过：调用策略要求跳过' });
  if (!VISION_ADAPTER) return Promise.resolve({ available: false, skipped: true, failed: false, findings: [], critical: [], reason: '视觉审查已跳过：未发现可用的宿主能力或视觉 Skill 适配器' });
  const files = downscaleScreenshots(screenshots);
    const vpLabel = viewport === 'mobile' ? 'MOBILE (390px)' : viewport === 'tablet' ? 'TABLET (768px)' : 'DESKTOP (1440px)';
    const task = 'Review these ' + vpLabel + ' screenshots of an e-commerce storefront homepage and collection pages. Images must be loaded after bounded readiness and scrolling; report persistent blanks. Check real content, navigation depth, typography, underlines, contacts, spacing, keyboard/touch affordances; sizes depend on device and theme. Evaluate UI beauty and output STRICT JSON ONLY: { "ui_beauty_score": 0-100, "grade": "S|A|B|C|D", "scores": { "first_impression": 0-20, "layout": 0-20, "color": 0-15, "typography": 0-15, "image": 0-15, "component": 0-10, "detail": 0-5, "mobile": 0-5 }, "issues": [ { "level": "high|medium|low", "problem": "...", "suggestion": "..." } ] }. Dimensions: first_impression=brand feel, visual attraction, completeness; layout=content width 1200-1440, section spacing 80-120px, info hierarchy, page rhythm; color=color count, harmony, CTA prominence; typography=font consistency, size hierarchy (H1 48-64, H2 32-40, H3 22-28, body 16-18), readability; image=quality, industry fit, arrangement; component=card design, button style; detail=shadow, radius, border, icon, hover; mobile=no horizontal scroll, comfortable spacing, title wrap, button size. Grades: 95+ S, 85-94 A, 75-84 B, 60-74 C, below 60 D. Judge honestly; generic product photos still count as normal e-commerce. Output ONLY the JSON object.';
  return new Promise((resolve) => {
    let cp;
    try {
      // --together：多张截图一次多模态请求，减少调用次数（提速）
      cp = spawn(VISION_ADAPTER.command, [...VISION_ADAPTER.args, ...files, '--task', task, '--together'], { detached: true, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) {
      resolve({ available: false, skipped: true, failed: true, findings: [], critical: [], reason: 'vision spawn failed: ' + String(e.message || e) });
      return;
    }
    let stdout = '';
    cp.stdout.on('data', (d) => { stdout += d; });
    const timer = setTimeout(() => {
      try { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(cp.pid), '/T', '/F'], { timeout: 10000, windowsHide: true }); else cp.kill(); } catch (_) {}
      resolve({ available: false, skipped: true, failed: true, findings: [], critical: [], reason: 'vision timeout (>120s) —— 视觉为硬门禁，超时即失败，请检查视觉模型后重跑（v6.30.2）' });
    }, 120000);
    cp.on('error', (e) => {
      clearTimeout(timer);
      resolve({ available: false, skipped: true, failed: true, findings: [], critical: [], reason: 'vision error: ' + String(e.message || e) });
    });
    cp.on('close', () => {
      clearTimeout(timer);
      const outs = findSeeOutput(stdout);
      const findings = [];
      const critical = [];
      let uiBeauty = null;
      for (const f of outs) {
        let md = '';
        try { md = fs.readFileSync(f, 'utf8'); } catch (_) {}
        const a = analyzeVisionMd(md);
        findings.push({ file: path.basename(f), text: a.text });
        critical.push(...a.critical.map((k) => path.basename(f) + ': ' + k));
        const ui = parseUiScore(md);
        if (ui && uiBeauty == null) uiBeauty = ui;
      }
      resolve({ available: true, skipped: false, failed: false, findings, critical: [...new Set(critical)], uiBeauty, raw: stdout.slice(0, 300) });
    });
  });
}

/**
 * v6.43：单视口流程（独立 Chrome 会话）——由 main 并发调用两个视口
 */
/** v6.49: hover each top-level menu item with children and assert a dropdown/mega panel appears with visible child links (desktop only) */
async function runMenuHoverCheck(send) {
  const problems = [];
  let list = [];
  try {
    const items = await send('Runtime.evaluate', {
      expression: `(() => {
        const lis = Array.from(document.querySelectorAll('.f-header__desktop .f-menu__item--has-submenu, .f-header__desktop .f-menu__item--parent')).filter((li) => li.matches('.f-menu__item--has-submenu') || li.querySelector(':scope > .f-mega-menu, :scope > .f-sub-menu, :scope > ul, :scope > [class*="dropdown"], :scope > [class*="submenu"]'));
        return [...new Set(lis)].map((li) => { const a = li.querySelector('a.f-menu__link--main') || li.querySelector('a'); const r = a ? a.getBoundingClientRect() : null; return { text: a ? (a.textContent || '').trim() : (li.textContent || '').trim().slice(0, 24), x: r ? Math.round(r.x + r.width / 2) : 0, y: r ? Math.round(r.y + r.height / 2) : 0, w: r ? Math.round(r.width) : 0 }; }).filter((i) => i.w > 20);
      })()`,
      returnByValue: true,
    });
    list = (items.result && items.result.value) || [];
  } catch (_) { return ['menu-hover: failed to locate submenu items']; }
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 10, y: 10 });
  await sleep(150);
  for (const it of list) {
    if (!it.x || !it.y) continue;
    try {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: it.x, y: it.y });
      await sleep(1500);
      const r = await send('Runtime.evaluate', {
        expression: `(() => {
          const mm = Array.from(document.querySelectorAll('.f-mega-menu, [class*="dropdown"], [class*="submenu"]')).filter((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 60 && r.height > 20 && cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0 && r.top >= 40; });
          const panel = mm[0];
          if (!panel) return { ok: false, reason: 'no visible dropdown panel' };
          const pr = panel.getBoundingClientRect();
          const links = Array.from(panel.querySelectorAll('a')).filter((a) => { const r = a.getBoundingClientRect(); return r.height > 10 && r.width > 10; });
          const visible = links.filter((a) => { const r = a.getBoundingClientRect(); return r.top >= pr.top - 2 && r.bottom <= pr.bottom + 2 && r.top >= 0 && r.bottom <= window.innerHeight; });
          return { ok: visible.length > 0, links: links.length, visible: visible.length, panelH: Math.round(pr.height) };
        })()`,
        returnByValue: true,
      });
      const v = r.result && r.result.value;
      if (!v || !v.ok) problems.push('menu-hover: ' + it.text + ' dropdown not shown (' + ((v && v.reason) || 'no visible child links') + ')');
    } catch (e) {
      problems.push('menu-hover: ' + it.text + ' check failed: ' + String(e.message || e));
    }
  }
  return problems;
}

async function runViewport(width, themeId, base, liveMode, outDir) {
  const chrome = resolveChrome();
  const env = await launchChrome(chrome);
  const result = { viewport: width, problems: [], data: {}, shotFile: null, sessionError: null };
  if (!env) { result.sessionError = 'Chrome 启动失败'; return result; }
  const { child, tmpDir, wsUrl } = env;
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
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 1100 });
    // 移动视口同步移动 UA（v6.30.3 修复：避免移动端拿到桌面 UA 导致页面布局错乱）
    if (width < 700) {
      await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36' });
    }
    const pageUrl = await navigatePreview(send, themeId, base, '', liveMode ? { live: true } : {});
    if (!await waitForReady(send, 12000)) throw Error('Page readiness timeout');
    await send('Emulation.setTouchEmulationEnabled', { enabled: width < 1100 });

    // v6.43：懒加载滚动 = 完整下滑一遍(120ms/步) → 底部 hold 600ms → 图片就绪轮询(上限 8s) → 反向一遍(80ms/步) → 顶部 400ms
    try {
      await send('Runtime.evaluate', {
        expression: `(async () => {
          const step = Math.max(300, Math.floor(window.innerHeight * 0.8));
          const max = document.body.scrollHeight;
          for (let y = 0; y < max; y += step) { window.scrollTo(0, y); await new Promise((res) => setTimeout(res, 120)); }
          window.scrollTo(0, document.body.scrollHeight);
          await new Promise((res) => setTimeout(res, 600));
          const t0 = Date.now();
          while (Date.now() - t0 < 8000) {
            const pendingImgs = Array.from(document.images || []).filter((i) => !(i.complete && i.naturalWidth > 0));
            if (pendingImgs.length === 0) break;
            window.scrollTo(0, document.body.scrollHeight);
            await new Promise((res) => setTimeout(res, 300));
          }
          for (let y = document.body.scrollHeight; y >= 0; y -= step) { window.scrollTo(0, y); await new Promise((res) => setTimeout(res, 80)); }
          window.scrollTo(0, 0);
          await new Promise((res) => setTimeout(res, 400));
          return true;
        })()`,
        awaitPromise: true,
        returnByValue: true,
      });
    } catch (_) {}

    let identity = null;
    try { identity = await sampleRefs.resolveIdentity(themeId, api); } catch (_) {}
    const r = await send('Runtime.evaluate', { expression: buildCheckExpr(identity), returnByValue: true });
    const data = (r.result && r.result.value) || {};
    if (r.exceptionDetails) data._evalError = String(r.exceptionDetails.text || '') + ' ' + String((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || '').slice(0, 200);
    await captureHeroContrast(send, data, { themeId, viewport: width, outputDir: outDir });
    result.problems = evalChecks(data);
    result.data = redactPreviewEvidence(data);
    // v6.43：JPEG q88 全页截图（视觉 QA 无需无损，减小写盘/传输）
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88, captureBeyondViewport: true });
    const file = path.join(outDir, 'qa-' + width + '.jpg');
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    await assertBrowserPreview(send, pageUrl);
    result.shotFile = file;
    if (width >= 1280) {
      const hp = await runMenuHoverCheck(send);
      result.problems.push(...hp);
    }
    ws.close();
  } catch (e) {
    result.sessionError = String(e.message || e);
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
  return result;
}

/** v6.47: collection page banner + grid check expression */
function collectionCheckExpr() {
  return `(() => {
    const q = (sel) => document.querySelector(sel);
    const qa = (sel) => Array.from(document.querySelectorAll(sel));
    const headerEl = q('[data-screen="f-header__desktop"]') || q('.f-header__desktop') || q('.f-header');
    let header = { menuCount: 0, menuRows: 0, innerHeight: 0 };
    if (headerEl) {
      const inner = headerEl.querySelector('.f-header__inner') || headerEl;
      const links = qa('a.f-menu__link--main', headerEl).filter((a) => { const r = a.getBoundingClientRect(); const t = (a.textContent || '').trim(); return r.width > 20 && r.height > 12 && r.height < 90 && t.length > 0; });
      const tops = [...new Set(links.map((i) => Math.round(i.getBoundingClientRect().top)))];
      header = { menuCount: links.length, menuRows: tops.length, innerHeight: Math.round(inner.getBoundingClientRect().height) };
    }
    const banner = q('.f-collection-page-header');
    let bannerInfo = { found: false, bgImage: '', height: 0, bgColor: '' };
    if (banner) {
      const st = getComputedStyle(banner);
      const bgVar = (st.getPropertyValue('--bg-image') || '').trim() || (banner.style && (banner.style.getPropertyValue('--bg-image') || '').trim()) || '';
      bannerInfo = { found: true, bgImage: bgVar, height: Math.round(banner.getBoundingClientRect().height), bgColor: st.backgroundColor || '' };
    }
    const cards = qa('.f-product-card').length;
    return { header, banner: bannerInfo, gridCount: cards, viewport: window.innerWidth };
  })()`;
}
function evalCollectionChecks(data) {
  const problems = [];
  const h = data.header || {};
  if (h.menuCount > 0 && h.menuRows > 1) problems.push('header: top menu wraps to ' + h.menuRows + ' rows');
  if (h.innerHeight > 120) problems.push('header: height ' + h.innerHeight + 'px > 120px');
  const b = data.banner || {};
  if (!b.found) problems.push('banner: .f-collection-page-header not found');
  else if (!b.bgImage || b.bgImage === 'none') problems.push('banner: no --bg-image (black block risk)');
  else if (b.height < 100) problems.push('banner: height too small ' + b.height + 'px');
  if ((data.gridCount || 0) === 0) problems.push('grid: product grid empty');
  return problems;
}
async function runCollectionViewport(width, themeId, base, outDir, handle) {
  const chrome = resolveChrome();
  const env = await launchChrome(chrome);
  const result = { viewport: width, handle, problems: [], data: {}, shotFile: null, sessionError: null };
  if (!env) { result.sessionError = 'Chrome launch failed'; return result; }
  const { child, tmpDir, wsUrl } = env;
  try {
    const ws = new (require('../base/platform-tools').getWebSocket())(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('WS error')); });
    let seq = 0; const pending = new Map();
    ws.onmessage = (ev) => { try { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } } catch (_) {} };
    const send = (method, params = {}) => withTimeout(new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); }), 20000, method);
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 1100 });
    if (width < 700) await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 10; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36' });
    const pageUrl = await navigatePreview(send, themeId, base, '/collections/' + handle);
    if (!await waitForReady(send, 12000)) throw Error('Page readiness timeout');
    await send('Emulation.setTouchEmulationEnabled', { enabled: width < 1100 });
    try {
      await send('Runtime.evaluate', {
        expression: `(async () => { const step = Math.max(300, Math.floor(window.innerHeight * 0.8)); const max = document.body.scrollHeight; for (let y = 0; y < max; y += step) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); } window.scrollTo(0, document.body.scrollHeight); await new Promise((r) => setTimeout(r, 500)); window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300)); return true; })()`,
        awaitPromise: true, returnByValue: true,
      });
    } catch (_) {}
    const r = await send('Runtime.evaluate', { expression: collectionCheckExpr(), returnByValue: true });
    const data = (r.result && r.result.value) || {};
    if (r.exceptionDetails) data._evalError = String(r.exceptionDetails.text || '') + ' ' + String((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || '').slice(0, 200);
    result.problems = evalCollectionChecks(data);
    if (data._evalError) result.problems.push(data._evalError);
    const detail = await send('Runtime.evaluate', { expression: buildExperienceExpr(), returnByValue: true });
    data.experience = detail.result?.value;
    result.problems.push(...evaluateExperience(data.experience).problems);
    result.data = redactPreviewEvidence(data);
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88, captureBeyondViewport: true });
    const file = path.join(outDir, 'coll-' + handle + '-' + width + '.jpg');
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    await assertBrowserPreview(send, pageUrl);
    result.shotFile = file;
    ws.close();
  } catch (e) { result.sessionError = String(e.message || e); }
  finally {
    try { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { timeout: 10000, windowsHide: true }); else child.kill(); } catch (_) {}
    await sleep(1200);
    for (let i = 0; i < 3; i++) { try { fs.rmSync(tmpDir, { recursive: true, force: true }); break; } catch (_) {} await sleep(500); }
  }
  return result;
}

function resolvePilPython() {
  const cands = [process.env.PYTHON_BIN, 'python', 'python3'].filter(Boolean);
  for (const c of cands) {
    try {
      const probe = spawnSync(c, ['-c', 'import sys; from PIL import Image; print(sys.version_info[0])'], { timeout: 8000, encoding: 'utf8', windowsHide: true });
      if (probe.status === 0 && probe.stdout && parseInt(probe.stdout.trim(), 10) >= 3) return c;
    } catch (_) {}
  }
  return null;
}

/** v6.51: when header transparent_on_top is on, homepage first-screen bg luminance must match transparent_text_color (dark bg -> white text, light bg -> dark text) */
async function runTransparentHeaderCheck(themeId, outDir) {
  const problems = [];
  try {
    const hg = JSON.parse(await tf.read(Number(themeId), 'sections', 'header-group.json'));
    const sec = hg.sections && hg.sections[Object.keys(hg.sections || {})[0]];
    const st = (sec && sec.settings) || {};
    if (!st.transparent_on_top) return { ok: true, skipped: 'transparent_on_top=false' };
    const color = st.transparent_text_color || '';
    const shot = path.join(outDir, 'qa-1440.jpg');
    if (!fs.existsSync(shot)) return { ok: false, problems: ['transparent-header: qa-1440.jpg missing'] };
    const py = resolvePilPython();
    if (!py) return { ok: false, problems: ['transparent-header: python unavailable (no python with PIL)'] };
    const code = [
      'import sys, re',
      'from PIL import Image',
      'shot = sys.argv[1]; color = sys.argv[2]',
      "im = Image.open(shot).convert('RGB')",
      'w, h = im.size',
      'band = im.crop((0, 120, w, min(760, h)))',
      'px = list(band.getdata())',
      'bg = sum((r*299+g*587+b*114)//1000 for r,g,b in px)/max(1,len(px))',
      'def lum(c):',
      "    c = c.strip()",
      "    m = re.search(r'rgba?\\(\\s*(\\d+)[^,]*(?:,\\s*(\\d+))?[^,]*(?:,\\s*(\\d+))?', c)",
      '    if m:',
      '        vals = [int(m.group(1))] + [int(x) for x in m.groups()[1:] if x]',
      '        r,g,b = (vals+[0,0])[:3]',
      '        return (r*299+g*587+b*114)//1000',
      "    m2 = re.match(r'#([0-9a-fA-F]{6})', c)",
      '    if m2:',
      '        n = int(m2.group(1),16); return ( ((n>>16)&255)*299 + ((n>>8)&255)*587 + (n&255)*114 )//1000',
      '    return -1',
      "tl = lum(color)",
      "print('BG=%.1f TXT=%d' % (bg, tl))",
    ].join('\n');
    const r = spawnSync(py, ['-c', code, shot, color], { timeout: 30000, encoding: 'utf8', windowsHide: true });
    const out = String(r.stdout || '');
    const m = out.match(/BG=([\d.]+) TXT=(-?\d+)/);
    if (!m) return { ok: false, problems: ['transparent-header: sample failed ' + out.slice(0, 120)] };
    const bg = parseFloat(m[1]);
    const tl = parseInt(m[2], 10);
    if (tl < 0) return { ok: false, problems: ['transparent-header: cannot parse transparent_text_color=' + color] };
    const darkBg = bg < 128;
    const textIsWhite = tl > 200;
    const textIsDark = tl < 100;
    if (!((darkBg && textIsWhite) || (!darkBg && textIsDark))) {
      return { ok: false, problems: ['transparent-header: bg lum ' + bg.toFixed(0) + ' (' + (darkBg ? 'dark' : 'light') + ') but text color lum ' + tl + ' (' + color + ') mismatch'] };
    }
    return { ok: true, detail: 'bg=' + bg.toFixed(0) + ' textLum=' + tl };
  } catch (e) {
    return { ok: false, problems: ['transparent-header: ' + String(e.message || e)] };
  }
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !a.startsWith('--')) || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/theme/qa-rendered-visual.js <theme_id> [--base-url=] [--vision=1|auto] [--out=]');
    process.exit(1);
  }
  // 不由后台 URL 推断前台，兼容后台与商城分域名的部署。
  const base = await resolvePreviewBase(getArg(args, 'base-url', ''));
  const visionMode = getArg(args, 'vision', 'auto');
  const liveMode = args.includes('--live');
  const outRoot = getArg(args, 'out', require('../base/runtime-context').tempPath('site-builder', 'qa'));
  const outDir = path.join(outRoot, String(themeId));
  fs.mkdirSync(outDir, { recursive: true });

  const report = { themeId, base, generatedAt: new Date().toISOString(), layout: null, screenshots: [], vision: null, overall: 'pending', fixHints: [] };
  const t0 = Date.now();

  // ─── v6.43：双视口并发（各自独立 Chrome 会话，profile 隔离；截图文件名按宽度区分）───
  sweepStaleProfiles();
  const viewportResults = await Promise.all(WIDTHS.map((w) => runViewport(w, themeId, base, liveMode, outDir)));
  const screenshots = [];
  const allProblems = [];
  for (const r of viewportResults) {
    if (r.shotFile) screenshots.push(r.shotFile);
    if (r.sessionError) allProblems.push('[' + r.viewport + 'px] session: ' + r.sessionError);
    for (const p of r.problems || []) allProblems.push('[' + r.viewport + 'px] ' + p);
  }

  report.layout = {
    ok: allProblems.length === 0 && screenshots.length === WIDTHS.length,
    problems: allProblems,
    results: viewportResults.map((r) => ({ viewport: r.viewport, problems: r.problems || [], experience: r.data?.experience, header: r.data && r.data.header, hero: r.data && r.data.hero, sectionGaps: r.data && r.data.sectionGaps, textResidue: r.data && r.data.textResidue })),
  };
  report.screenshots = screenshots;
  report.fixHints.push(...allProblems);
  if (screenshots.length !== WIDTHS.length) report.fixHints.push('screenshots: 未生成完整截图（' + screenshots.length + '/' + WIDTHS.length + '）');
  report.overall = report.layout.ok ? 'ok' : 'fail';
  // 布局+截图完成即写盘
  fs.writeFileSync(path.join(outDir, 'qa-report.json'), JSON.stringify(redactPreviewEvidence(report), null, 2), 'utf8');
  const layoutMs = Date.now() - t0;

  // v6.47: collection page visual QA (one page per category template)
  let collectionShots = [];
  const collectionReport = { pages: [], problems: [], screenshots: [] };
  try {
    const catsFile = require('../base/runtime-context').tempPath('site-builder', 'categories.json');
    const catFile = fs.existsSync(catsFile) ? JSON.parse(fs.readFileSync(catsFile, 'utf8')) : null;
    const collR = await api.request('GET', '/api/skill/product-collection/list?pageNum=1&pageSize=100');
    const collList = (collR.data && (collR.data.list || collR.data.records)) || [];
    const handleById = new Map(collList.map((c) => [Number(c.id), c.handle]));
    const pages = [];
    const seenTpl = new Set();
    if (catFile && Array.isArray(catFile.categories)) {
      for (const cat of catFile.categories) {
        const tpl = cat.template_type === 'collection' ? 'collection' : String(cat.template_type || '').replace(/^collection\.?/, '');
        if (seenTpl.has(tpl)) continue;
        seenTpl.add(tpl);
        const cid = (cat.collectionIds || [])[0];
        const handle = cid ? handleById.get(Number(cid)) : '';
        if (handle) pages.push({ tpl, handle });
      }
    }
    for (const p of pages) {
      const results = await Promise.all(WIDTHS.map((w) => runCollectionViewport(w, themeId, base, outDir, p.handle)));
      const pProbs = [];
      const pShots = [];
      for (const r of results) {
        if (r.shotFile) pShots.push(r.shotFile);
        if (r.sessionError) pProbs.push('[' + r.viewport + 'px] session: ' + r.sessionError);
        for (const pr of r.problems || []) pProbs.push('[' + r.viewport + 'px] ' + pr);
      }
      collectionReport.pages.push({ template: p.tpl, handle: p.handle, problems: pProbs, shots: pShots });
      collectionReport.problems.push(...pProbs.map((x) => p.handle + ': ' + x));
      collectionReport.screenshots.push(...pShots);
    }
  } catch (e) {
    collectionReport.problems.push('collection-qa-error: ' + String(e.message || e));
  }
  collectionShots = collectionReport.screenshots;
  report.collections = { ok: collectionReport.problems.length === 0 && collectionReport.screenshots.length > 0, pages: collectionReport.pages, problems: collectionReport.problems };
  if (!report.collections.ok) {
    report.fixHints.push(...collectionReport.problems.map((x) => 'collection-qa: ' + x));
    if (report.overall === 'ok') report.overall = 'fail';
  }

  // v6.51: transparent header text color vs homepage first-screen bg
  const thCheck = await runTransparentHeaderCheck(themeId, outDir);
  report.transparentHeader = thCheck;
  if (!thCheck.ok) {
    report.fixHints.push(...(thCheck.problems || []).map((x) => 'transparent-header: ' + x));
    if (report.overall === 'ok') report.overall = 'fail';
  }

  // ─── 视觉排查看板（v6.110：PC/手机双视口独立评分硬门禁；失败/超时/critical 均阻断）───
  const desktopShots = [...screenshots.filter((f) => f.includes('-1440')), ...collectionShots.filter((f) => f.includes('-1440'))];
  const mobileShots = [...screenshots.filter((f) => f.includes('-390')), ...collectionShots.filter((f) => f.includes('-390'))];
  const tabletShots = [...screenshots.filter(f => f.includes('-768')), ...collectionShots.filter(f => f.includes('-768'))];
  const [visionDesktop, visionMobile, visionTablet] = await Promise.all([
    runVision(desktopShots.length ? desktopShots : screenshots, outDir, visionMode, 'desktop'),
    runVision(mobileShots, outDir, visionMode, 'mobile'),
    runVision(tabletShots, outDir, visionMode, 'tablet'),
  ]);
  const vision = {
    available: !!(visionDesktop.available && visionMobile.available && visionTablet.available),
    skipped: !!(visionDesktop.skipped || visionMobile.skipped || visionTablet.skipped),
    failed: !!(visionDesktop.failed || visionMobile.failed || visionTablet.failed),
    failedReason: (visionDesktop.failed && visionDesktop.reason) || (visionMobile.failed && visionMobile.reason) || '',
    desktop: visionDesktop,
    mobile: visionMobile,
    tablet: visionTablet,
    findings: [...(visionDesktop.findings || []), ...(visionMobile.findings || []), ...(visionTablet.findings || [])],
    critical: [...new Set([...(visionDesktop.critical || []), ...(visionMobile.critical || []), ...(visionTablet.critical || [])])],
    uiBeauty: null,
    viewports: { tablet: visionTablet.uiBeauty || null, desktop: visionDesktop.uiBeauty || null, mobile: visionMobile.uiBeauty || null },
    objectiveExit: null,
  };
  report.vision = vision;
  if (vision.skipped) {
    report.fixHints.push('vision-skipped: ' + (vision.failedReason || '能力不可用'));
  } else if (vision.failed) {
    report.fixHints.push('vision-failed: ' + (vision.failedReason || '视觉检验失败'));
    report.overall = 'fail';
  } else if (vision.critical && vision.critical.length) {
    report.fixHints.push('vision-critical: ' + vision.critical.join(' | '));
    report.overall = 'fail';
  } else if (vision.findings && vision.findings.length) {
    report.fixHints.push('vision-note: 视觉模型已检查，无 critical 问题（详见 findings）');
  }
  // v6.110：PC/手机双视口 UI 美观评分硬门禁（最终总检查）
  //  - 双端各自评分，取较低者为验收分；双端均 ≥85 才通过
  //  - 不达标 → 找原因→修复→重新评分（AI 驱动循环 ≤10 轮，修复不受中间 parity 铁律约束）
  //  - 客观原因无法提升 → 记录 objectiveExit（reason/evidence/userDecisionRequired）交用户决策，不得静默交付
  const gate = evalUiGate(vision);
  report.vision.uiBeauty = gate.uiBeauty;
  report.fixHints.push(...gate.hints);
  if (!gate.ok) {
    report.overall = 'fail';
    if (gate.objectiveExit) report.vision.objectiveExit = gate.objectiveExit;
  } else if (gate.minScore > 95) {
    report.uiLibraryCandidate = true;
  }
  report.generatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(outDir, 'qa-report.json'), JSON.stringify(redactPreviewEvidence(report), null, 2), 'utf8');

  console.log(JSON.stringify({
    themeId,
    layoutOk: report.layout.ok,
    layoutProblems: report.layout.problems.length,
    screenshots: screenshots.length,
    visionAvailable: vision.available,
    visionFailed: !!vision.failed,
    visionCritical: (vision.critical || []).length,
    uiBeautyScore: (report.vision && report.vision.uiBeauty && report.vision.uiBeauty.ui_beauty_score) || null,
    uiBeautyPC: (report.vision && report.vision.desktop && report.vision.desktop.uiBeauty && report.vision.desktop.uiBeauty.ui_beauty_score) || null,
    uiBeautyMobile: (report.vision && report.vision.mobile && report.vision.mobile.uiBeauty && report.vision.mobile.uiBeauty.ui_beauty_score) || null,
    overall: report.overall,
    elapsedMs: Date.now() - t0,
    outDir,
    collectionPages: (report.collections && report.collections.pages || []).length,
    collectionProblems: (report.collections && report.collections.problems || []).length,
    transparentHeaderOk: !!(report.transparentHeader && report.transparentHeader.ok),
  }, null, 2));
  process.exit(report.overall === 'ok' ? 0 : 2);
}

if (require.main === module) {
  main().catch((e) => { console.error('FATAL: ' + redactPreviewEvidence(e.message)); process.exit(1); });
}

module.exports = { parseUiScore, evalUiGate };
