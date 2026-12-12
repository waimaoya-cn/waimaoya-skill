const { restoreRuntimeValues, RUNTIME_VALUES } = require('../base/runtime-protocol');
﻿/**
 * ree-interaction.js - Replica interaction/animation + contrast QA (CDP, QA layer 4)
 *
 * Usage:
 *   node scripts/theme/ree-interaction.js <theme_id> [--source-url=<url>] [--chrome=<path>] [--wait=<ms>]
 *
 * Checks (workflow-ree Step 9 "interaction layer + contrast numeric assertions"):
 *   1. header collapse/restore on scroll (sticky header behavior)
 *   2. carousel: swiper initialized + autoplay switching (two transform samples)
 *   3. scroll-reveal: opacity/transform change before vs after scroll
 *   4. contrast numeric assertions: visible text foreground/background WCAG ratio (default <4.5 -> issue)
 *   5. horizontal overflow: body.scrollWidth vs innerWidth
 *   6. per-section geometry (for per-block screenshot planning)
 *
 * Output: JSON report (stdout). Exit 0 = finished (issues included), 1 = run failure.
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const runtime = require('../base/runtime-context');
const { navigatePreview, redactPreviewUrl, assertPreviewState, ensurePreviewReady } = require('./preview-url');

function resolveChrome() { return require('../base/platform-tools').requireBrowser(); }

function parseArgs(args = process.argv.slice(2)) {
  const themeId = args.find((a) => !a.startsWith('--'));
  const get = (k, def) => {
    const a = args.find((x) => x.startsWith(k + '='));
    return a ? a.split('=').slice(1).join('=') : def;
  };
  return {
    themeId,
    sourceUrl: get('--source-url', ''),
    chrome: get('--chrome', ''),
    waitMs: Number(get('--wait', '12000')),
  };
}

async function main() {
  const options = parseArgs();
  const { themeId, waitMs } = options;
  if (!themeId) {
    console.log('Usage: node scripts/theme/ree-interaction.js <theme_id> [--source-url=<url>] [--chrome=<path>] [--wait=<ms>]');
    process.exit(1);
  }

  if (!/^[1-9]\d*$/.test(themeId) || !Number.isInteger(waitMs) || waitMs < 0 || waitMs > 30000) throw new Error('模版 ID 或等待时间无效。');
  const chrome = options.chrome || resolveChrome();
  // --source-url 仅保留兼容；对照源站不能成为当前店铺的验收目标，也不能接收凭证。
  // 先验证接口再启动浏览器，避免服务端未支持时还占用浏览器资源。
  await ensurePreviewReady();
  const userData = fs.mkdtempSync(path.join(runtime.ensurePrivateDir(runtime.tempPath('theme-browser')), 'ree-int-'));
  const port = 9400 + Math.floor(Math.random() * 500);
  const marker = 'about:blank#waimaoya-interaction-' + require('crypto').randomBytes(12).toString('hex');
  const chromeProc = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars',
    '--remote-debugging-port=' + port, '--user-data-dir=' + userData,
    '--remote-debugging-address=127.0.0.1', '--window-size=1440,900', marker,
  ], { stdio: 'ignore', windowsHide: true });

  let ws;
  let msgId = 0;
  const pending = new Map();
  let spawnError;
  chromeProc.on('error', () => { spawnError = true; });
  const send = (method, params) => new Promise((resolve, reject) => {
    const id = ++msgId;
    // 每个 CDP 请求都有时限；断开或无回复时不能无限占用测试进程。
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('浏览器请求超时。')); }, 15000);
    pending.set(id, { resolve, reject, timer });
    try { ws.send(JSON.stringify({ id, method, params: params || {} })); }
    catch (_) { clearTimeout(timer); pending.delete(id); reject(new Error('浏览器连接已断开。')); }
  });

  try {
    let targets = null;
    for (let i = 0; i < 40; i++) {
      if (spawnError || chromeProc.exitCode !== null) throw new Error('浏览器启动失败。');
      try {
        const r = await fetch('http://127.0.0.1:' + port + '/json/list', { signal: AbortSignal.timeout(1000) });
        targets = await r.json();
        if (targets && targets.some(target => target.type === 'page' && target.url === marker)) break;
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!targets || !targets.length) throw new Error('chrome devtools not ready');
    // 仅连接本轮标识页，避免调试端口被占用时误操作其他浏览器。
    const page = targets.find((t) => t.type === 'page' && t.url === marker);
    if (!page || !page.webSocketDebuggerUrl) throw new Error('浏览器页面不可用。');
    ws = new (require('../base/platform-tools').getWebSocket())(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      const timer = setTimeout(() => rej(new Error('浏览器连接超时。')), 10000);
      ws.onopen = () => { clearTimeout(timer); res(); };
      ws.onerror = () => { clearTimeout(timer); rej(new Error('浏览器连接失败。')); };
    });
    const rejectPending = () => {
      for (const item of pending.values()) { clearTimeout(item.timer); item.reject(new Error('浏览器连接已断开。')); }
      pending.clear();
    };
    ws.onclose = rejectPending;
    ws.onerror = rejectPending;
    ws.onmessage = (ev) => {
      let m;
      try { m = JSON.parse(ev.data); } catch (_) { rejectPending(); return; }
      if (m.id && pending.has(m.id)) {
        const { resolve, reject, timer } = pending.get(m.id);
        clearTimeout(timer);
        pending.delete(m.id);
        if (m.error) reject(new Error(m.error.message));
        else resolve(m.result);
      }
    };

    await send('Page.enable');
    await send('Runtime.enable');
    // 唯一目标由签发 API 生成；同次导航必须为 active 且 key 一致，过期只续领一次。
    const url = await navigatePreview(send, themeId, null, '/');
    await new Promise((r) => setTimeout(r, waitMs));

    const evaluate = async (expression) => {
      const res = await send('Runtime.evaluate', { expression, returnByValue: true });
      if (res.exceptionDetails) {
        throw new Error('页面脚本执行失败。');
      }
      return res.result.value;
    };

    const report = { theme_id: themeId, page: redactPreviewUrl(url), preview_status: 'active',
      evidence_scope: 'supplemental_interaction_checks', sampled_at: new Date().toISOString(), checks: {} };
    const guarded = async (name, fn) => {
      try {
        report.checks[name] = await fn();
      } catch (e) {
        report.checks[name] = { error: '该项检查未完成，请重新检查浏览器状态。' };
      }
    };

    // ---- general scan: overflow + section geometry + carousel initial state ----
    await guarded('scan', () => evaluate(`(() => {
      const sections = [...document.querySelectorAll('section')]
        .filter((s) => s.getBoundingClientRect().height > 40)
        .slice(0, 40)
        .map((s) => {
          const r = s.getBoundingClientRect();
          const h = s.querySelector('h2,h3');
          return {
            top: Math.round(r.top + scrollY), height: Math.round(r.height),
            cls: (s.className || '').toString().slice(0, 100),
            h2: h ? h.textContent.trim().slice(0, 60) : '',
          };
        });
      const swipers = [...document.querySelectorAll('.swiper')].length;
      const swiperInit = [...document.querySelectorAll('.swiper-initialized')].length;
      const wrappers = [...document.querySelectorAll('.swiper-wrapper')];
      const w0 = wrappers.length ? getComputedStyle(wrappers[0]).transform : null;
      return {
        overflowX: document.body.scrollWidth > window.innerWidth,
        bodyScrollWidth: document.body.scrollWidth,
        innerWidth: window.innerWidth,
        sections,
        swiperCount: swipers,
        swiperInitialized: swiperInit,
        firstWrapperTransform0: w0,
        activeIndex0: (() => { const a = document.querySelector('.swiper-slide-active'); const all = [...document.querySelectorAll('.swiper-slide')]; return a ? all.indexOf(a) : -1; })(),
        revealBefore: (() => {
          const els = [...document.querySelectorAll('[class*="f-scroll-trigger"], [class*="animate--"], [data-cascade]')]
            .filter((e) => e.getClientRects().length > 0);
          return {
            total: els.length,
            hidden: els.filter((e) => {
              const s = getComputedStyle(e);
              return parseFloat(s.opacity) < 0.6 || s.transform !== 'none';
            }).length,
          };
        })(),
      };
    })()`));

    // ---- header collapse/restore on scroll ----
    const headerCheck = async () => {
      const pick = await evaluate(`(() => {
        const cands = [document.querySelector('header'), document.querySelector('.f-header'), document.querySelector('[class*="f-header"]')].filter(Boolean);
        const el = cands.sort((a, b) => b.getBoundingClientRect().height - a.getBoundingClientRect().height)[0];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: r.top, height: r.height, cls: (el.className || '').toString().slice(0, 80) };
      })()`);
      if (!pick) return { found: false };
      const sel = '.f-header';
      await evaluate('window.scrollTo(0, 600)');
      await new Promise((r) => setTimeout(r, 800));
      const afterDown = await evaluate(`(() => {
        const el = document.querySelector('${sel}') || document.querySelector('header');
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return { top: Math.round(r.top), height: Math.round(r.height), transform: s.transform, position: s.position };
      })()`);
      await evaluate('window.scrollTo(0, 0)');
      await new Promise((r) => setTimeout(r, 800));
      const afterUp = await evaluate(`(() => {
        const el = document.querySelector('${sel}') || document.querySelector('header');
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return { top: Math.round(r.top), height: Math.round(r.height), transform: s.transform };
      })()`);
      const collapsed = afterDown && (afterDown.top < pick.top - 20 || afterDown.height < pick.height - 20 || /matrix\(1, 0, 0, 1, 0, -/.test(afterDown.transform));
      const restored = afterUp && afterUp.top >= pick.top - 5 && afterUp.height >= pick.height - 5;
      return { found: true, atTop: pick, afterScrollDown: afterDown, afterScrollUp: afterUp, collapsed, restored };
    };
    await guarded('header', headerCheck);

    // ---- carousel autoplay: sample transform again after 7s ----
    await new Promise((r) => setTimeout(r, 7000));
    await guarded('carousel', async () => {
      const autoplay = await evaluate(`(() => {
      const wrappers = [...document.querySelectorAll('.swiper-wrapper')];
      if (!wrappers.length) return { swiper: false };
      const sw = document.querySelector('.swiper');
      return {
        swiper: true,
        count: wrappers.length,
        firstTransform1: getComputedStyle(wrappers[0]).transform,
        activeSlides: document.querySelectorAll('.swiper-slide-active').length,
        activeIndex1: (() => { const a = document.querySelector('.swiper-slide-active'); const all = [...document.querySelectorAll('.swiper-slide')]; return a ? all.indexOf(a) : -1; })(),
        draggableHint: sw ? getComputedStyle(sw).touchAction : null,
      };
    })()`);
      return {
        initialized: report.checks.scan && report.checks.scan.swiperInitialized,
        autoplay: autoplay,
        autoplayChanged: !!(autoplay.swiper && (autoplay.firstTransform1 !== report.checks.scan.firstWrapperTransform0 || (typeof autoplay.activeIndex1 === 'number' && autoplay.activeIndex1 >= 0 && autoplay.activeIndex1 !== report.checks.scan.activeIndex0))),
      };
    });

    // ---- scroll-reveal: re-check after scrolling to bottom ----
    await evaluate('window.scrollTo(0, document.body.scrollHeight)');
    await new Promise((r) => setTimeout(r, 1500));
    await guarded('reveal', () => evaluate(`(() => {
      const els = [...document.querySelectorAll('[class*="f-scroll-trigger"], [class*="animate--"], [data-cascade]')]
        .filter((e) => e.getClientRects().length > 0);
      const hidden = els.filter((e) => {
        const s = getComputedStyle(e);
        return parseFloat(s.opacity) < 0.6 || s.transform !== 'none';
      }).length;
      return { total: els.length, hidden };
    })()`));

    // ---- contrast numeric assertion (WCAG >= 4.5, rough scan of visible text) ----
    await guarded('contrast', () => evaluate(`(() => {
      const toRgb = (c) => {
        const m = c.match(/rgba?\(([^)]+)\)/);
        if (!m) return null;
        const p = m[1].split(/[,\s/]+/).map(Number);
        return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
      };
      const lum = (c) => {
        const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
      };
      const ratio = (a, b) => {
        const l1 = lum(a), l2 = lum(b);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };
      const blend = (fg, bg) => {
        const a = fg.a;
        return { r: Math.round(fg.r * a + bg.r * (1 - a)), g: Math.round(fg.g * a + bg.g * (1 - a)), b: Math.round(fg.b * a + bg.b * (1 - a)), a: 1 };
      };
      const bgOf = (el) => {
        let n = el;
        while (n && n !== document.documentElement) {
          const cs = getComputedStyle(n);
          const c = toRgb(cs.backgroundColor);
          const onImage = cs.backgroundImage !== 'none';
          if (c && c.a > 0.6) return { color: c, onImage };
          if (onImage && c && c.a > 0) return { color: blend(c, { r: 255, g: 255, b: 255, a: 1 }), onImage: true };
          n = n.parentElement;
        }
        return { color: { r: 255, g: 255, b: 255, a: 1 }, onImage: false };
      };
      const issues = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      let total = 0;
      let invisible = 0;
      while ((node = walker.nextNode()) && issues.length < 30) {
        const t = (node.textContent || '').trim();
        if (t.length < 2) continue;
        const el = node.parentElement;
        if (!el || el.getClientRects().length === 0) continue;
        if (/^(script|style|template|noscript)$/i.test(el.tagName)) continue;
        // skip hidden-by-design regions (menus/dropdowns/newsletter feedback) to avoid false positives
        if (el.closest('header, footer, nav, [class*="dropdown"], [class*="menu"], [class*="popup"], [class*="modal"], [class*="toast"], [class*="notice"]')) continue;
        const s = getComputedStyle(el);
        if (parseFloat(s.fontSize) < 8) continue;
        // effective opacity along ancestor chain (stuck scroll-reveal wrappers hide descendants)
        let ancOp = parseFloat(s.opacity);
        let anc = el.parentElement;
        const swSlide = el.closest('.swiper-slide');
        let inSwiper = swSlide ? !swSlide.classList.contains('swiper-slide-active') : false;
        if (el.closest('[class*="notification"], [class*="toast"], [class*="popup"]')) inSwiper = true;
        while (anc && anc !== document.body && ancOp >= 0.5) {
          if (anc.classList && anc.classList.contains('swiper-slide') && !anc.classList.contains('swiper-slide-active')) inSwiper = true;
          ancOp *= parseFloat(getComputedStyle(anc).opacity);
          anc = anc.parentElement;
        }
        if (ancOp < 0.5) {
          // invisible content: likely stuck scroll-reveal or swiper inactive slide - flag instead of skipping
          if (!inSwiper) { invisible++; issues.push({ kind: 'invisible', opacity: Math.round(ancOp * 1000) / 1000, text: t.slice(0, 50), cls: (el.className || '').toString().slice(0, 80), parent: (el.parentElement.className || '').toString().slice(0, 80) }); }
          continue;
        }
        const fgRaw = toRgb(s.color);
        if (!fgRaw || fgRaw.a < 0.1) continue;
        const bg = bgOf(el);
        const fg = fgRaw.a < 1 ? blend(fgRaw, bg.color) : fgRaw;
        const r = ratio(fg, bg.color);
        total++;
        if (r < 4.5) {
          issues.push({
            kind: 'contrast',
            ratio: Math.round(r * 100) / 100,
            fg: s.color,
            bg: getComputedStyle(el).backgroundColor,
            onImage: bg.onImage,
            size: s.fontSize, weight: s.fontWeight,
            text: t.slice(0, 50),
            cls: (el.className || '').toString().slice(0, 80),
          });
        }
      }
      return { scanned: total, invisible, issueCount: issues.length, issues };
    })()`));

    report.pass = {
      headerCollapse: !!(report.checks.header && !report.checks.header.error && report.checks.header.found && report.checks.header.collapsed && report.checks.header.restored),
      carouselAutoplay: !!(report.checks.carousel && !report.checks.carousel.error && report.checks.carousel.autoplayChanged),
      noOverflow: !!(report.checks.scan && !report.checks.scan.error && report.checks.scan.overflowX === false),
      contrastOk: !!(report.checks.contrast && !report.checks.contrast.error && report.checks.contrast.issueCount === 0 && report.checks.contrast.invisible === 0),
    };
    // 动效等待过程中若页面自行跳转，不能把别的页面结果写成当前模版通过。
    const state = await evaluate(restoreRuntimeValues(`({href:location.href,status:document.querySelector('meta[name="__RENDER_PREVIEW_STATUS_META__"]')?.content,nonce:document.querySelector('meta[name="__RENDER_PREVIEW_KEY_META__"]')?.content})`));
    if (state.href !== url) throw new Error('检查过程中页面已跳转，请重新生成目标页面地址。');
    assertPreviewState(state.status, state.nonce, url);
    console.log(JSON.stringify(report, null, 2));
  } finally {
    for (const item of pending.values()) { clearTimeout(item.timer); item.reject(new Error('浏览器检查已结束。')); }
    pending.clear();
    try { if (ws) ws.close(); } catch (_) {}
    try { chromeProc.kill(); } catch (_) {}
    try { fs.rmSync(userData, { recursive: true, force: true }); } catch (_) {}
  }
}

module.exports = { main, parseArgs };
if (require.main === module) main().catch(() => {
  console.error('交互 QA 未完成：请检查当前店铺预览接口与浏览器；未修改商城缓存配置。');
  process.exitCode = 1;
});
