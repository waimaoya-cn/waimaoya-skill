/**
 * collect-site-images.js — 网站视觉素材智能采集系统（智能建站第三种图片来源）
 *
 * 用途: 用户指定一个或多个网址, 自动分析网站结构, 筛选高价值图片,
 *       按用途分类输出素材库, 供智能建站模版装修直连使用(--local-images)。
 *
 * 输出结构 (temp/site-builder/collected/<domain>/):
 *   images/
 *     homepage/       首页 hero/大图
 *     hero-banner/    banner/hero/swiper/slider 大横幅
 *     carousel/       轮播图(完整 slide)
 *     section-banner/ 普通 section 配图
 *     custom_page/    company|factory|process|service|brand|other
 *     blog/           cover|content|other
 *     rejected/       过滤掉的图(保留供审计)
 *     pc/  mobile/    按设备分离(与上述分类并列的子层)
 *   pages.json           采集页面列表 + 类型 + 评分
 *   image_catalog.json   图片分类/尺寸/来源/删除原因
 *   task_status.json     断点续跑状态
 *   report.html          可读报告
 *
 * 用法:
 *   node scripts/builder/collect-site-images.js --sites="https://a.com,https://b.com"
 *        [--out-root=temp/site-builder/collected] [--max-pages=20] [--jobs=6]
 *        [--min-width=800] [--min-area=320000] [--qwen-filter] [--resume]
 *
 * 规则: 采集仅限用户明确提供的网址; 图片用于测试/占位, 上线前替换为自有或授权图片。
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const zlib = require('zlib');
const dns = require('dns').promises;
const { execFile: _execFile } = require('child_process');
const execFile = (cmd, args, opts, cb) => {
  if (typeof opts === 'function') { cb = opts; opts = {}; }
  return _execFile(cmd, args, Object.assign({ windowsHide: true }, opts || {}), cb);
};

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

// ═══════════════════════════════════════════════════════════
// 常量与配置
// ═══════════════════════════════════════════════════════════

const MAX_URLS_PER_SITE = 30;        // 每站最多处理 URL
const DEFAULT_TARGET_PAGES = 20;     // 推荐采集页面数
const MIN_IMAGE_WIDTH = 800;         // 图片最小宽度
const MIN_IMAGE_AREA = 800 * 400;    // 或最小面积
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const TARGET_MIN_IMAGES = 50;        // 每站目标最少有效图
const TARGET_MAX_IMAGES = 150;       // 每站目标最多有效图
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

// 页面评分表（首页/企业页高分；博客中分；商品/专辑页排除）
const PAGE_SCORES = [
  { pattern: /(^|\/)(home|index)?$/, score: 100, category: 'homepage' },
  { pattern: /about|company|profile|who-we-are|our-story/, score: 90, category: 'custom_page_company' },
  { pattern: /factory|production|manufactur|plant|workshop|facility/, score: 90, category: 'custom_page_factory' },
  { pattern: /process|manufacturing|manufacturer|technology|innovation|\br&d\b|research/, score: 80, category: 'custom_page_process' },
  { pattern: /service|solution|oem|odm|custom/, score: 70, category: 'custom_page_service' },
  { pattern: /brand|story|mission|values|vision/, score: 70, category: 'custom_page_brand' },
  { pattern: /certification|certificate|quality|compliance|iso|ce-/, score: 60, category: 'custom_page_other' },
  { pattern: /blog|news|article|journal|insights/, score: 50, category: 'blog' },
];

// 商品/专辑页特征（排除）
const EXCLUDE_PATTERNS = [
  /product|products|item|goods|sku/,
  /category|categories|collection|collections|catalog/,
  /cart|checkout|wishlist|account|login|signin|signup|register/,
  /track-my-order|order-status|order-tracking|customer_authentication|my-account|order-lookup/,
  /privacy|terms|policy|cookie|sitemap|search|tag|filter|compare/,
];

// 小资产/无价值图特征
const SMALL_ASSET_RE = /logo|icon|sprite|avatar|flag|badge|favicon|thumbnail|thumb|emoji|arrow|star|quote|pin|social|payment|paypal|visa|mastercard|loading|spinner|placeholder|qr|code|map|pin-icon/i;

// 轮播容器特征
const CAROUSEL_RE = /swiper|carousel|slider|slick|splide|owl-|glide/i;

// ═══════════════════════════════════════════════════════════
// v6.5 稳定性加固：崩溃兜底 / 心跳 / 内存门控 / 全局渲染并发闸
// ═══════════════════════════════════════════════════════════

const CRASH_LOG = require('../base/runtime-context').tempPath('site-builder', 'collect-crash.log');
const PROGRESS_FILE = require('../base/runtime-context').tempPath('site-builder', 'collect-progress.json');
let progressState = { pid: process.pid, startedAt: new Date().toISOString(), lastHeartbeat: '', phase: 'init', sitesTotal: 0, sitesDone: 0, sitesFailed: 0, currentSite: '', memoryMb: 0 };
let progressTimer = null;
function writeProgress(extra) {
  try {
    Object.assign(progressState, extra || {}, { lastHeartbeat: new Date().toISOString(), memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024) });
    fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true });
    fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progressState, null, 2), 'utf8');
  } catch (_) {}
}
function writeCrash(tag, err) {
  try {
    fs.mkdirSync(path.dirname(CRASH_LOG), { recursive: true });
    fs.appendFileSync(CRASH_LOG, '[' + new Date().toISOString() + '] ' + tag + ': ' + ((err && (err.stack || err.message)) || err) + '\n', 'utf8');
  } catch (_) {}
}
process.on('uncaughtException', (e) => {
  writeCrash('uncaughtException', e);
  writeProgress({ phase: 'crashed', lastError: String((e && e.message) || e).slice(0, 200) });
  console.error('UNCAUGHT_EXCEPTION:', e && e.stack ? e.stack : e);
  process.exit(2);
});
process.on('unhandledRejection', (e) => {
  writeCrash('unhandledRejection', e);
  writeProgress({ phase: 'crashed', lastError: String((e && e.message) || e).slice(0, 200) });
  console.error('UNHANDLED_REJECTION:', e && e.stack ? e.stack : e);
  process.exit(3);
});
['SIGTERM', 'SIGINT'].forEach((sig) => process.on(sig, () => {
  writeCrash('signal-' + sig, 'received');
  writeProgress({ phase: 'aborted-by-' + sig });
  console.error('RECEIVED ' + sig);
  process.exit(130);
}));

// 内存门控：rss 超限时等待再继续，避免并发叠加导致 OOM/被杀
let maxRssMb = 2200;
async function waitForMemory(extraMb) {
  const limit = maxRssMb * 1024 * 1024;
  const need = (extraMb || 0) * 1024 * 1024;
  const started = Date.now();
  while (true) {
    if (process.memoryUsage().rss + need < limit) break;
    if (Date.now() - started > 120000) break; // 最多等待 2 分钟，避免死锁
    await new Promise((r) => setTimeout(r, 2000));
  }
}

// 全局渲染并发闸：限制同时运行的 CDP Chrome 实例数（内存安全）
class Semaphore {
  constructor(n) { this.n = n; this.queue = []; this.active = 0; }
  async acquire() {
    if (this.active < this.n) { this.active++; return; }
    await new Promise((r) => this.queue.push(r));
    this.active++;
  }
  release() {
    this.active--;
    const next = this.queue.shift();
    if (next) next();
  }
}
let renderSem = null;

// ═══════════════════════════════════════════════════════════
// 基础工具
// ═══════════════════════════════════════════════════════════

function resolveChrome() { return require('../base/platform-tools').requireBrowser(); }

async function fetchHtmlFast(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal, redirect: 'follow',
      headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9' },
    });
    if (!r.ok) return '';
    // v5.1 安全加固：页面大小上限 8MB（content-length 预检 + 流式读取截断，防内存/超时）
    const MAX_PAGE_BYTES = 8 * 1024 * 1024;
    const cl = parseInt(r.headers.get('content-length') || '0', 10);
    if (cl > MAX_PAGE_BYTES) return '';
    const reader = r.body.getReader();
    const chunks = [];
    let received = 0;
    while (received < MAX_PAGE_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
    }
    try { await reader.cancel(); } catch {}
    return Buffer.concat(chunks).toString('utf8').slice(0, MAX_PAGE_BYTES);
  } catch { return ''; } finally { clearTimeout(t); }
}

function fetchDomChrome(url, chrome, timeoutMs) {
  return new Promise((resolve) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'collect-site-'));
    const userData = path.join(tmpDir, 'profile');
    const args = [
      '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
      '--disable-notifications', '--mute-audio', '--disable-extensions',
      '--blink-settings=imagesEnabled=false',
      '--user-data-dir=' + userData, '--virtual-time-budget=12000', '--dump-dom', url,
    ];
    const child = execFile(chrome, args, { encoding: 'utf8', timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024 }, (err, stdout) => {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
      if (stdout && stdout.length > 500) resolve(stdout);
      else resolve(err && err.stdout ? String(err.stdout) : '');
    });
    child.on('error', () => {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
      resolve('');
    });
  });
}


async function fetchRenderedImages(url, chrome, scrolls, timeoutMs) {
  if (typeof WebSocket === 'undefined') return { ok: false, error: '无 WebSocket（Node <22）' };
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'collect-render-'));
  const userData = path.join(tmpDir, 'profile');
  let child = null;
  let hardTimer = null;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    child = execFile(chrome, [
      '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
      '--disable-notifications', '--mute-audio', '--disable-extensions',
      '--blink-settings=imagesEnabled=true',
      '--user-data-dir=' + userData, '--remote-debugging-port=0',
    ], { encoding: 'utf8' });
    hardTimer = setTimeout(() => { try { if (child) child.kill(); } catch (_) {} }, timeoutMs + 15000);
    const portFile = path.join(userData, 'DevToolsActivePort');
    let port = null, wsPath = '';
    for (let i = 0; i < 60; i++) {
      if (fs.existsSync(portFile)) {
        const lines = fs.readFileSync(portFile, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length >= 2) { port = parseInt(lines[0], 10); wsPath = lines[1]; break; }
      }
      await sleep(300);
    }
    if (!port) return { ok: false, error: 'CDP 端口获取失败' };
    let wsUrl = 'ws://127.0.0.1:' + port + wsPath;
    try {
      const vr = await fetch('http://127.0.0.1:' + port + '/json/version', { signal: AbortSignal.timeout(5000) });
      const vj = await vr.json();
      if (vj.webSocketDebuggerUrl) wsUrl = vj.webSocketDebuggerUrl;
    } catch {}
    const images = [];
    const seenImg = new Set();
    let sessionId = '';
    const pending = new Map();
    let seq = 0;
    const ws = new (require('../base/platform-tools').getWebSocket())(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('WS error')); setTimeout(() => rej(new Error('WS timeout')), 8000); });
    ws.onmessage = (ev) => {
      let msg; try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.id && pending.has(msg.id)) { const pr = pending.get(msg.id); pending.delete(msg.id); msg.error ? pr.rej(new Error(msg.error.message)) : pr.res(msg.result); return; }
      if (msg.method === 'Network.requestWillBeSent' && msg.sessionId === sessionId) {
        const p = msg.params || {};
        const rq = p.request || {};
        const type = p.type || '';
        const u = rq.url || '';
        if (type === 'Image' || /\.(png|jpe?g|webp|avif|gif)(\?|$)/i.test(u)) {
          const key = u.split('?')[0];
          if (!seenImg.has(key)) { seenImg.add(key); images.push(u); }
        }
      }
    };
    ws.onclose = () => { for (const pr of pending.values()) pr.rej(new Error('CDP closed')); pending.clear(); };
    const send = (method, params, sid) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, ...(sid ? { sessionId: sid } : {}) })); });
    const t = await send('Target.createTarget', { url: 'about:blank' });
    const at = await send('Target.attachToTarget', { targetId: t.targetId, flatten: true });
    sessionId = at.sessionId;
    await send('Network.enable', {}, sessionId);
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    await send('Page.navigate', { url }, sessionId);
    await sleep(5000);
    for (let i = 0; i < scrolls; i++) {
      await send('Runtime.evaluate', { expression: 'window.scrollTo(0, document.body.scrollHeight)', returnByValue: true }, sessionId);
      await sleep(1200);
    }
    const domRes = await send('Runtime.evaluate', { expression: 'document.documentElement.outerHTML', returnByValue: true }, sessionId);
    const dom = (domRes && domRes.result && domRes.result.value) || '';
    try { ws.close(); } catch {}
    return { ok: true, dom, images };
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e).slice(0, 80) };
  } finally {
    if (hardTimer) clearTimeout(hardTimer);
    try { if (child) child.kill(); } catch {}
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  }
}

/** Network 实载图片分类（banner 优先，不判 product） */
function classifyNetworkImage(src, pageCategory) {
  const u = String(src || '').toLowerCase();
  if (/carousel|swiper/i.test(u)) return 'carousel';
  if (/banner|hero|slide|slider|subscribe|background|homepage|splash|cover/i.test(u)) return 'hero-banner';
  if (urlHintWidth(src) >= 1200) return 'hero-banner';
  if (pageCategory === 'blog') return /article|post/i.test(u) ? 'blog_content' : 'blog_cover';
  if (pageCategory === 'homepage') return 'homepage';
  if (String(pageCategory).startsWith('custom_page')) return mapCategoryDir(pageCategory);
  return 'section-banner';
}

async function fetchDom(url, chrome, timeoutMs) {
  const fast = await fetchHtmlFast(url, Math.min(timeoutMs, 20000));
  // fast HTML 若含图片信号（img/picture/srcset/data-src）直接使用；否则为 JS 渲染骨架，回退 Chrome 渲染
  if (fast && fast.length > 500 && /<img[^>]*>|<picture|srcset|data-src/i.test(fast)) return fast;
  return fetchDomChrome(url, chrome, timeoutMs);
}

function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickSrcset(srcset) {
  if (!srcset) return '';
  const parts = srcset.split(',').map(s => s.trim()).filter(Boolean);
  let best = '', bestW = 0;
  for (const p of parts) {
    const [u, size] = p.split(/\s+/);
    const w = parseInt(size) || 0;
    if (w > bestW) { bestW = w; best = u; }
  }
  return best || (parts[0] ? parts[0].split(/\s+/)[0] : '');
}

function urlHintWidth(src) {
  const m = src.match(/[?&](?:width|w|size)=(\d{3,5})/i);
  return m ? parseInt(m[1]) : 0;
}

function normalizeUrl(src, baseUrl) {
  if (!src) return null;
  let s = src.trim();
  if (!s) return null;
  if (s.startsWith('//')) s = 'https:' + s;
  if (!/^https?:\/\//i.test(s)) {
    try { s = new URL(s, baseUrl).href; } catch { return null; }
  }
  try {
    const u = new URL(s);
    if (!/^https?:$/.test(u.protocol)) return null;
    return u.href;
  } catch { return null; }
}

function sniffImageExt(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    fs.readSync(fd, buf, 0, 16, 0);
    fs.closeSync(fd);
    if (buf[0] === 0xFF && buf[1] === 0xD8) return 'jpg';
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) return 'png';
    if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return 'gif';
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
    if (buf.toString('ascii', 4, 8) === 'ftyp' && buf.toString('ascii', 8, 12) === 'avif') return 'avif';
    return '';
  } catch { return ''; }
}

function readImageSize(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(64);
    fs.readSync(fd, buf, 0, 64, 0);
    fs.closeSync(fd);
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), png: true };
    }
    if (buf[0] === 0xFF && buf[1] === 0xD8) {
      const readJpegDims = (b, limit) => {
        let i = 2;
        while (i < limit) {
          if (b[i] !== 0xFF) { i++; continue; }
          if (b[i + 1] === 0x00) { i += 2; continue; }
          if (b[i + 1] === 0xC0 || b[i + 1] === 0xC2) {
            return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
          }
          if (b[i + 1] === 0xD9 || b[i + 1] === 0xDA) break;
          const segLen = b.readUInt16BE(i + 2);
          if (segLen < 2) break;
          i += 2 + segLen;
        }
        return null;
      };
      let result = readJpegDims(buf, Math.min(buf.length - 9, 8192));
      if (!result) {
        const bigBuf = Buffer.alloc(8192);
        try {
          const bigFd = fs.openSync(filePath, 'r');
          fs.readSync(bigFd, bigBuf, 0, 8192, 0);
          fs.closeSync(bigFd);
          result = readJpegDims(bigBuf, 8192 - 9);
        } catch { return null; }
      }
      return result;
    }
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      if (buf.length < 30) return null;
      if (buf.toString('ascii', 12, 16) === 'VP8 ' && buf.length >= 30)
        return { width: buf.readUInt16LE(26) & 0x3FFF, height: buf.readUInt16LE(28) & 0x3FFF };
      if (buf.toString('ascii', 12, 16) === 'VP8L' && buf.length >= 25) {
        const b1 = buf[21], b2 = buf[22], b3 = buf[23], b4 = buf[24];
        return { width: 1 + ((b2 & 0x3F) << 8 | b1), height: 1 + ((b4 & 0x0F) << 10 | b3 << 2 | (b2 & 0xC0) >> 6) };
      }
      if (buf.toString('ascii', 12, 16) === 'VP8X' && buf.length >= 30)
        return { width: (buf[0x18] | (buf[0x19] << 8) | (buf[0x1A] << 16)) + 1, height: (buf[0x1B] | (buf[0x1C] << 8) | (buf[0x1D] << 16)) + 1 };
      return null;
    }
    if (buf.length >= 10) {
      const sig = buf.toString('ascii', 0, 6);
      if (sig === 'GIF89a' || sig === 'GIF87a')
        return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    return null;
  } catch { return null; }
}

async function download(url, outFile, referer, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal, redirect: 'follow',
      headers: {
        'User-Agent': UA, Referer: referer || '',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      },
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const ct = (r.headers.get('content-type') || '').toLowerCase();
    if (ct && !ct.includes('image')) throw new Error('not image: ' + ct);
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 1024) throw new Error('too small ' + buf.length + 'B');
    fs.writeFileSync(outFile, buf);
    return buf.length;
  } finally { clearTimeout(t); }
}

async function fetchWithRetry(url, outFile, referer, retries) {
  for (let i = 0; i <= retries; i++) {
    try { return await download(url, outFile, referer, 20000); }
    catch (e) { if (i === retries) throw e; await new Promise(r => setTimeout(r, 800 * (i + 1))); }
  }
}

async function runPool(tasks, jobs, fn) {
  const results = new Array(tasks.length).fill(null);
  let cursor = 0;
  const worker = async () => {
    while (cursor < tasks.length) {
      const i = cursor++;
      try { results[i] = await fn(tasks[i], i); } catch (e) { results[i] = { error: e.message }; }
    }
  };
  const pool = [];
  for (let i = 0; i < Math.min(jobs, tasks.length); i++) pool.push(worker());
  await Promise.all(pool);
  return results;
}

function safeSlug(s) {
  return String(s || 'item').replace(/[^\w\u4e00-\u9fa5-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'item';
}
// ═══════════════════════════════════════════════════════════
// 安全与评分辅助：SSRF 防护 + 字符串哈希（22.txt §15 / P9）
// ═══════════════════════════════════════════════════════════

function isPrivateIp(ip) {
  if (!ip) return false;
  const v4 = String(ip).match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const a = parseInt(v4[1], 10);
    const b = parseInt(v4[2], 10);
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 0) return true;
    return false;
  }
  const norm = String(ip).toLowerCase();
  return norm === '::1' || norm === '::' || /^f[cd]/.test(norm) || /^fe[89ab]/.test(norm);
}

/** SSRF 防护：拒绝内网 IP / localhost / 非 80/443 端口 */
async function isBlockedUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (!/^https?:$/.test(u.protocol)) return true;
    if (u.port && u.port !== '80' && u.port !== '443') return true;
    const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true;
    if (isPrivateIp(host)) return true;
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return false; // 公网 IP 字面量
    try {
      const addrs = await dns.lookup(host, { all: true });
      for (const a of addrs) if (isPrivateIp(a.address)) return true;
    } catch (_) { /* DNS 解析失败按主机名启发式放行（真实运行环境 DNS 可用） */ }
    return false;
  } catch { return true; }
}

function hashCode(s) {
  let h = 0;
  for (let i = 0; i < String(s || '').length; i++) h = (h * 31 + String(s).charCodeAt(i)) | 0;
  return Math.abs(h);
}


// ═══════════════════════════════════════════════════════════
// Step 1-2: 首页分析 + 链接筛选 + 页面评分
// ═══════════════════════════════════════════════════════════

function extractLinks(dom, siteUrl) {
  const out = [];
  const seen = new Set();
  const re = /<a[^>]*href=(?:"([^"]+)"|'([^']+)')[^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(dom)) !== null) {
    const href = (m[1] || m[2] || '').trim();
    const label = stripTags(m[3] || '').trim().slice(0, 80);
    const abs = normalizeUrl(href, siteUrl);
    if (!abs) continue;
    let u;
    try { u = new URL(abs); } catch { continue; }
    if (u.hostname !== new URL(siteUrl).hostname) continue; // 站外链接忽略
    if (/#|javascript:|mailto:|tel:/.test(abs)) continue;
    if (/\.(png|jpe?g|webp|gif|svg|pdf|zip|css|js)(\?|$)/i.test(u.pathname)) continue;
    const key = u.origin + u.pathname.replace(/\/+$/, '');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ url: key, label, path: u.pathname });
  }
  return out;
}

function scorePage(url, label) {
  const full = (url + ' ' + (label || '')).toLowerCase();
  for (const rule of PAGE_SCORES) {
    if (rule.pattern.test(full)) return { score: rule.score, category: rule.category };
  }
  return { score: 10, category: 'custom_page_other' };
}

function isExcluded(url, label) {
  const full = (url + ' ' + (label || '')).toLowerCase();
  return EXCLUDE_PATTERNS.some(re => re.test(full));
}

function selectPages(links, maxPages, siteUrl) {
  const scored = links
    .map(l => ({ ...l, ...scorePage(l.url, l.label) }))
    .filter(l => !isExcluded(l.url, l.label))
    .sort((a, b) => b.score - a.score);
  const seenPath = new Set();
  const picked = [];
  for (const p of scored) {
    if (picked.length >= maxPages) break;
    const key = p.path || p.url;
    if (seenPath.has(key)) continue;
    seenPath.add(key);
    picked.push(p);
  }
  // 确保首页在列表中
  const home = picked.find(p => p.category === 'homepage');
  if (!home) {
    const h = scored.find(p => p.path === '/' || p.path === '/index.html' || p.path === '');
    if (h) picked.unshift({ ...h, score: 100, category: 'homepage' });
    else picked.unshift({ url: siteUrl, label: 'Home', path: '/', score: 100, category: 'homepage' });
  }
  return picked;
}

// ═══════════════════════════════════════════════════════════
// Step 3-6: 页面分类 + 图片提取（含 context / PC-Mobile / 轮播）
// ═══════════════════════════════════════════════════════════

function mapCategoryDir(category) {
  return category.replace('custom_page_', 'custom_page/');
}

function extractImagesWithContext(dom, pageUrl, pageCategory) {
  const out = [];
  const seen = new Set();

  // 按容器切块，判断所在容器是否为轮播 / banner
  // v5.1：深度计数匹配容器（非贪婪正则遇嵌套 div 会截断漏图）
  function matchBlocks(html) {
    const out = [];
    const re = /<(section|div|li|article)([^>]*)>([\s\S]*?)<\/(section|div|li|article)>/gi;
    let m;
    while ((m = re.exec(html)) !== null) {
      const attrs = m[2] || '';
      const inner = m[3] || '';
      const clsM = attrs.match(/class="([^"]*)"/i);
      let depth = 0; let end = -1;
      const innerRe = /<(\/?)(section|div|li|article)\b/gi;
      let im;
      while ((im = innerRe.exec(inner)) !== null) {
        if (!im[1]) depth++;
        else { depth--; if (depth < 0) { end = im.index; break; } }
      }
      out.push({ cls: clsM ? clsM[1] : '', block: end >= 0 ? inner.slice(0, end) : inner });
    }
    return out;
  }
  for (const bm of matchBlocks(dom)) {
    const cls = bm.cls || '';
    const block = bm.block;
    const isCarousel = CAROUSEL_RE.test(cls);
    const isBannerZone = /banner|hero|slide|carousel|swiper|slider|intro|header|cover|feature/i.test(cls);
    const blockText = stripTags(block).slice(0, 300).toLowerCase();
    const hasCta = /(shop now|learn more|read more|buy now|get started|contact|view all|button|discover)/i.test(blockText);
    const hasProductSignal = /(\$\d|price|sku|add to cart|buy now|compare|in stock)/i.test(blockText);
    const hasHeading = /<h[12][^>]*>/.test(block);

    const imgRe = /<(?:img|source|picture)[^>]*>/gi;
    let im;
    while ((im = imgRe.exec(block)) !== null) {
      const tag = im[0];
      const lower = tag.toLowerCase();
      const attr = (name) => {
        const am = tag.match(new RegExp(name + '="([^"]+)"', 'i'));
        return am ? am[1] : '';
      };
      let src = attr('src') || attr('data-src') || attr('data-original') || attr('data-lazy-src') || '';
      const srcset = attr('srcset') || attr('data-srcset') || '';
      const media = attr('media') || '';
      if (srcset) src = src || pickSrcset(srcset);
      else if (attr('srcset')) src = pickSrcset(attr('srcset'));
      if (!src || src.startsWith('data:') || src.startsWith('blob:')) continue;
      const alt = attr('alt');
      const abs = normalizeUrl(src, pageUrl);
      if (!abs) continue;
      const key = abs.split('?')[0];
      if (seen.has(key)) continue;
      seen.add(key);

      // 设备识别：picture media / 文件名 / class
      let device = 'pc';
      if (/media="[^"]*(max-width|mobile|phone)[^"]*"/i.test(tag) || /mobile|mb-|mob_|wap/i.test(cls + ' ' + src)) device = 'mobile';
      if (/media="[^"]*min-width/i.test(tag)) device = 'pc';

      // 分类：轮播 → carousel；banner 区域 + 营销文字 → hero-banner；商品信号 → product(剔除)；其他 → 按页面类型
      let imgCategory;
      const imgOrdinal = out.length; // 页面内图片序号：首图视为封面候选
      const urlLower = abs.toLowerCase();
      const isBannerUrl = /banner|hero|slide|slider|subscribe|background|homepage|splash|cover/i.test(urlLower);
      const isCarouselUrl = /carousel|swiper/i.test(urlLower);
      const bigW = urlHintWidth(abs) >= 1200;
      const isProductCard = /product|card|item|grid|detail|gallery/i.test(cls);
      // v5.3：banner 优先（URL 特征/大图宽高比），产品图判定收紧为明确商品卡片
      if (isCarousel || isCarouselUrl) {
        imgCategory = 'carousel';
      } else if ((isBannerZone || isBannerUrl || bigW) && !(hasProductSignal && isProductCard && !isBannerZone)) {
        imgCategory = 'hero-banner';
      } else if (hasProductSignal && !isBannerZone && isProductCard) {
        imgCategory = 'product';
      } else if (pageCategory === 'homepage') {
        imgCategory = isBannerZone ? 'homepage' : 'section-banner';
      } else if (pageCategory === 'blog') {
        imgCategory = (isBannerZone || imgOrdinal === 0) ? 'blog_cover' : 'blog_content';
      } else {
        imgCategory = mapCategoryDir(pageCategory);
      }

      out.push({
        src: abs, alt: alt.slice(0, 120), hintW: urlHintWidth(abs), device,
        category: imgCategory, pageUrl, media: media.slice(0, 60),
      });
      if (out.length >= 120) break;
    }
    if (out.length >= 120) break;
  }

  // 兜底：未被容器包裹的 img
  if (out.length < 20) {
    const re = /<img[^>]*>/gi;
    let m;
    while ((m = re.exec(dom)) !== null && out.length < 30) {
      const tag = m[0];
      const attr = (name) => { const am = tag.match(new RegExp(name + '="([^"]+)"', 'i')); return am ? am[1] : ''; };
      let src = attr('src') || attr('data-src') || attr('data-original') || '';
      if (attr('srcset')) src = pickSrcset(attr('srcset'));
      if (!src || src.startsWith('data:')) continue;
      const abs = normalizeUrl(src, pageUrl);
      if (!abs) continue;
      const key = abs.split('?')[0];
      if (seen.has(key)) continue;
      seen.add(key);
      const category = pageCategory === 'homepage' ? 'section-banner'
        : pageCategory === 'blog' ? 'blog_content'
        : mapCategoryDir(pageCategory);
      out.push({ src: abs, alt: attr('alt').slice(0, 120), hintW: urlHintWidth(abs), device: 'pc', category, pageUrl, media: '' });
    }
  }
  return out;
}

// ═══════════════════════════════════════════════════════════
// 案例模式：每页 DOM 分析素材提取（供 Agent AI 结构化解读，不存原始大 HTML）
// ═══════════════════════════════════════════════════════════

function extractPageAnalysis(dom) {
  const title = ((dom.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').trim().slice(0, 160);
  const h1 = [...dom.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].slice(0, 3).map(m => stripTags(m[1]).slice(0, 100));
  const h2 = [...dom.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].slice(0, 8).map(m => stripTags(m[1]).slice(0, 100));
  const menus = [...dom.matchAll(/<nav[\s\S]*?<\/nav>/gi)].slice(0, 2).map(m => stripTags(m[0]).slice(0, 200));
  const ctas = [...new Set((dom.match(/shop now|learn more|read more|buy now|get started|contact us|view all|sign up|subscribe|free shipping/i) || []).map(s => s.toLowerCase()))].slice(0, 10);
  const sections = [...dom.matchAll(/<(?:section|header|footer|main|article)[^>]*>/gi)].slice(0, 30)
    .map(m => (m[0].match(/class="([^"]*)"/i) || [])[1] || '').filter(Boolean).slice(0, 20);
  const text = dom.toLowerCase();
  return {
    title, h1, h2, menus, ctas, sections,
    hasFooter: /<footer[\s\S]*?<\/footer>/i.test(dom),
    hasFAQ: /faq|accordion/i.test(text),
    hasReview: /review|testimonial/i.test(text),
    hasBlog: /blog|news|article/i.test(text),
    hasNewsletter: /newsletter|subscribe/i.test(text),
  };
}
// ═══════════════════════════════════════════════════════════
// 文字内容提取与分类（33.txt：深度采集 content/ 子文件夹，供 AI 归类与建站参考）
// ═══════════════════════════════════════════════════════════

const NOISE_CLASS_RE = /cookie|consent|gdpr|newsletter-popup|modal|login|signin|signup|register|advert|banner-ad|popup|overlay|announcement/i;

function cleanText(html) {
  return stripTags(html).replace(/\s{2,}/g, ' ').trim();
}

/** 每页结构化内容：标题/meta/标题层级/正文/CTA/FAQ/信任信号（脚本机械提取，AI 后续归类补全） */
function extractPageContent(dom, pageUrl, pageCategory) {
  let html = String(dom || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ');
  html = html.replace(/<(?:div|section|aside)[^>]*class="([^"]*)"[^>]*>[\s\S]*?<\/(?:div|section|aside)>/gi, (m, cls) => (NOISE_CLASS_RE.test(cls || '') ? ' ' : m));
  const title = ((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').trim().slice(0, 200);
  const metaTitle = ((html.match(/<meta[^>]*name=["']title["'][^>]*content=["']([^"']*)["']/i) || [])[1] || '').trim();
  const metaDesc = ((html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) || [])[1] || '').trim();
  const metaKeywords = ((html.match(/<meta[^>]*name=["']keywords["'][^>]*content=["']([^"']*)["']/i) || [])[1] || '').trim();
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].slice(0, 3).map((m) => cleanText(m[1]).slice(0, 200)).filter(Boolean);
  const h2 = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].slice(0, 12).map((m) => cleanText(m[1]).slice(0, 200)).filter(Boolean);
  const paragraphs = [...html.matchAll(/<(?:p|li|blockquote)[^>]*>([\s\S]*?)<\/(?:p|li|blockquote)>/gi)]
    .map((m) => cleanText(m[1]))
    .filter((t) => t.length >= 40 && !/^\s*(©|copyright|all rights reserved)/i.test(t))
    .slice(0, 80);
  const ctas = [...new Set((html.match(/shop now|learn more|read more|buy now|get started|contact us|view all|sign up|subscribe|free shipping|request a quote|get a quote|send inquiry/i) || []).map((s) => s.toLowerCase()))].slice(0, 12);
  const faqBlocks = [];
  const faqRe = /<(?:h[23])[^>]*>([\s\S]*?)<\/(?:h[23])>([\s\S]{0,600}?)(?=<(?:h[23])|<footer|$)/gi;
  let fm;
  while ((fm = faqRe.exec(html)) !== null) {
    const q = cleanText(fm[1]);
    const a = cleanText(fm[2]).slice(0, 400);
    if (q && a && a.length >= 30) faqBlocks.push({ q: q.slice(0, 200), a });
    if (faqBlocks.length >= 20) break;
  }
  const trustMatch = html.match(/(certification|certificate|award|partner|accreditation|\biso\b|\bce\b|rohs|quality control)[\s\S]{0,500}/i);
  const trustText = trustMatch ? cleanText(trustMatch[0]).slice(0, 600) : '';
  const reviewMatch = html.match(/(review|testimonial|rating|star)[\s\S]{0,400}/i);
  const reviewText = reviewMatch ? cleanText(reviewMatch[0]).slice(0, 500) : '';
  return {
    url: pageUrl, category: pageCategory, title: title || metaTitle,
    meta: { title: metaTitle || title, description: metaDesc, keywords: metaKeywords },
    h1, h2, paragraphs, ctas,
    faqBlocks: faqBlocks.slice(0, 12),
    trust: trustText, reviews: reviewText,
    textChars: paragraphs.reduce((s, p) => s + p.length, 0),
  };
}

/** 菜单 url_type 推断（语义见 docs/menu/url-select.md） */
function guessUrlType(pathname) {
  const p = String(pathname || '').toLowerCase();
  if (p === '/' || p === '/index.html' || p === '') return 1;
  if (/^\/collections\/.*\/all\/?$/.test(p)) return 10;
  if (p.startsWith('/collections/')) return 2;
  if (p.startsWith('/products/')) return 3;
  if (p.startsWith('/blogs/')) return 4;
  if (p.startsWith('/blog/')) return 5;
  if (p.startsWith('/pages/')) return 6;
  if (p.startsWith('/account/order-query')) return 7;
  if (p.startsWith('/contacts') || p.startsWith('/contact')) return 9;
  if (p === '/collections') return 12;
  if (p.startsWith('/review/all')) return 11;
  return 8;
}

/** 从首页 <nav> 提取扁平导航清单（层级与命名由 AI 归类） */
function buildMenuTree(dom, siteUrl) {
  const html = String(dom || '');
  let navHtml = '';
  const navs = [...html.matchAll(/<nav[\s\S]*?<\/nav>/gi)];
  if (navs.length) {
    navHtml = navs.map((n) => n[0]).join('\n');
  } else {
    // v5.1 兜底：无 <nav> 时取 header，或含菜单特征的 ul（Shopify 常见 header/ul.menu）
    const header = html.match(/<header[\s\S]*?<\/header>/i);
    if (header) navHtml = header[0];
    else {
      const ul = html.match(/<ul[^>]*class="[^"]*(menu|nav)[^"]*"[^>]*>[\s\S]*?<\/ul>/i);
      if (ul) navHtml = ul[0];
    }
  }
  if (!navHtml) return [];
  const links = [];
  for (const m of navHtml.matchAll(/<a[^>]*href=(?:"([^"]+)"|'([^']+)')[^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = (m[1] || m[2] || '').trim();
    if (!href || /#|javascript:|mailto:|tel:/.test(href)) continue;
    const label = cleanText(m[3] || '').slice(0, 80);
    if (!label) continue;
    const abs = normalizeUrl(href, siteUrl);
    if (!abs) continue;
    links.push({ label, url: abs, path: new URL(abs).pathname });
  }
  const seen = new Set();
  const out = [];
  for (const l of links) {
    const key = l.path.replace(/\/+$/, '') + '|' + l.label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name: l.label, url: l.url, path: l.path, url_type: guessUrlType(l.path) });
    if (out.length >= 40) break;
  }
  return out;
}

function buildStructure(pages, contents, menuItems) {
  return {
    siteUrl: (pages[0] && pages[0].url) ? pages[0].url.replace(/\/+$/, '') : '',
    pageCount: pages.length,
    pages: pages.map((p) => ({ url: p.url, category: p.category, title: p.title || '', textChars: p.textChars || 0 })),
    menu: menuItems.slice(0, 40),
    moduleCount: contents.filter((c) => c.ctas && c.ctas.length).length,
  };
}



function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((x) => Math.min(255, Math.max(0, Math.round(x))).toString(16).padStart(2, '0')).join('');
}
/** 配色提取（v5.4）：从内联 style 与 <style> 块统计 hex/rgb 频率，输出原始候选供 AI 归纳 color_scheme/visual_style */
function extractColorScheme(dom) {
  const counts = {};
  const add = (c) => {
    if (!c) return;
    let k = String(c).toLowerCase();
    if (k.startsWith('#')) {
      if (k.length === 4) k = '#' + k[1] + k[1] + k[2] + k[2] + k[3] + k[3];
      if (k.length !== 7) return;
      counts[k] = (counts[k] || 0) + 1;
    }
  };
  const scan = (txt) => {
    const hexRe = /#(?:[0-9a-f]{3}|[0-9a-f]{6})\b/gi;
    const rgbRe = /rgb\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/gi;
    for (const m of String(txt || '').matchAll(hexRe)) add(m[0]);
    for (const m of String(txt || '').matchAll(rgbRe)) add(rgbToHex(+m[1], +m[2], +m[3]));
  };
  for (const m of String(dom || '').matchAll(/style="([^"]+)"/gi)) scan(m[1]);
  for (const m of String(dom || '').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) scan(m[1]);
  const colors = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([hex, count]) => ({ hex, count }));
  return { colors, rawCount: colors.length, note: '脚本机械提取（内联样式+style 块频率）；color_scheme/visual_style 由 AI 归纳' };
}

// ═══════════════════════════════════════════════════════════
// 下载后处理：透明背景 / 大面积纯白 / logo
// ═══════════════════════════════════════════════════════════

function isSmallAsset(src, alt) {
  return SMALL_ASSET_RE.test((src + ' ' + alt).toLowerCase());
}

/** PNG 角像素采样：判断大面积透明/纯白（简化解码：只读 IDAT 解压后首扫描线） */
function analyzePngAlpha(filePath, width, height) {
  try {
    const buf = fs.readFileSync(filePath);
    if (buf.length < 33) return { transparent: false, white: false };
    const colorType = buf[25];
    if (colorType !== 6 && colorType !== 4) return { transparent: false, white: false }; // 无 alpha 通道
    // 提取 IDAT
    let idat = [];
    let offset = 8;
    let bitDepth = buf[24];
    while (offset + 8 <= buf.length) {
      const len = buf.readUInt32BE(offset);
      const type = buf.toString('ascii', offset + 4, offset + 8);
      if (type === 'IDAT') idat.push(buf.slice(offset + 8, offset + 8 + len));
      if (type === 'IEND') break;
      offset += 12 + len;
    }
    if (!idat.length) return { transparent: false, white: false };
    let raw;
    try { raw = zlib.inflateSync(Buffer.concat(idat)); } catch { return { transparent: false, white: false }; }
    const channels = colorType === 6 ? 4 : 2;
    const bytesPerPx = Math.ceil(bitDepth / 8) * channels;
    const stride = width * bytesPerPx;
    if (raw.length < stride + 1) return { transparent: false, white: false };
    // 解第一行（filter byte 在行首）
    const row = raw.slice(1, 1 + stride);
    let transparent = 0, white = 0, total = 0;
    const step = Math.max(1, Math.floor(width / 40));
    for (let x = 0; x < width; x += step) {
      const p = x * bytesPerPx;
      if (colorType === 6) {
        const a = row[p + 3];
        total++;
        if (a < 32) transparent++;
        if (row[p] > 245 && row[p + 1] > 245 && row[p + 2] > 245 && a > 200) white++;
      } else {
        const a = row[p + 1];
        total++;
        if (a < 32) transparent++;
      }
    }
    const tRatio = total ? transparent / total : 0;
    const wRatio = total ? white / total : 0;
    return { transparent: tRatio > 0.6, white: wRatio > 0.85 };
  } catch { return { transparent: false, white: false }; }
}

// ═══════════════════════════════════════════════════════════
// 主流程
// ═══════════════════════════════════════════════════════════

function getArg(args, name, def) {
  const a = args.find(x => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

async function main() {
  const args = process.argv.slice(2);
  const sitesArg = getArg(args, 'sites', '');
  const outRoot = path.resolve(getArg(args, 'out-root', require('../base/runtime-context').tempPath('site-builder', 'collected')));
  const maxPages = parseInt(getArg(args, 'max-pages', String(DEFAULT_TARGET_PAGES))) || DEFAULT_TARGET_PAGES;
  const jobs = parseInt(getArg(args, 'jobs', '6')) || 6;
  const minWidth = parseInt(getArg(args, 'min-width', String(MIN_IMAGE_WIDTH))) || MIN_IMAGE_WIDTH;
  const minArea = parseInt(getArg(args, 'min-area', String(MIN_IMAGE_AREA))) || MIN_IMAGE_AREA;
  const qwenFilter = args.includes('--qwen-filter');
  const resume = args.includes('--resume');
  const casesMode = args.includes('--cases');
  const topN = parseInt(getArg(args, 'top', ''), 10) || 0;
  const imagesEnabled = getArg(args, 'images', '1') !== '0';
  const force = args.includes('--force');
  const candidatesArg = getArg(args, 'candidates', '');
  const dlJobs = parseInt(getArg(args, 'dl-jobs', ''), 10) || jobs * 2;
  const renderEnabled = getArg(args, 'render', '1') !== '0';
  const maxTotalImages = parseInt(getArg(args, 'max-total-images', '500'), 10) || 0; // v6.12：全局图片总量上限（0=关闭）
  const scrolls = parseInt(getArg(args, 'scrolls', '3'), 10) || 3;
  maxRssMb = parseInt(getArg(args, 'max-rss-mb', '2200'), 10) || 2200;
  const renderConc = parseInt(getArg(args, 'render-concurrency', '4'), 10) || 4;
  renderSem = new Semaphore(renderConc);
  const sites = sitesArg.split(',').map(s => s.trim()).filter(s => /^https?:\/\//i.test(s));

  if (!sites.length) {
    console.log('用法: node scripts/builder/collect-site-images.js --sites="https://a.com,https://b.com"');
    console.log('  --out-root=temp/site-builder/collected  输出根目录 (默认)');
    console.log('  --max-pages=20   每站最多采集页面数 (上限 30)');
    console.log('  --jobs=6         并发数 (页面/下载共用)');
    console.log('  --min-width=800 / --min-area=320000   图片过滤阈值');
    console.log('  --qwen-filter    开启 AI 视觉过滤(默认关闭, 成本高)');
    console.log('  --resume         断点续跑(跳过已完成站点)');
    console.log('  --cases          案例采集模式: 追加 site-case.json 分析素材 + 汇总 case-library.json');
    console.log('  --top=N          只采集评分 Top N 站（读取 candidate-sites.json，缺省按顺序）');
    console.log('  --images=0|1     是否下载图片（默认 1；图片模式非 website_download 时用 0 只采文字）');
    console.log('  --force          忽略 30 天分析缓存，强制重新采集');
    console.log('  --candidates=    候选清单路径（默认 temp/site-builder/cases/candidate-sites.json）');
    console.log('  --dl-jobs=12     图片下载并发（默认 = jobs×2）');
    console.log('  --render=0|1     浏览器渲染采集（默认 1：CDP 加载+滚动+Network 收集实载图片，banner 优先）');
    console.log('  --scrolls=3      渲染滚动轮数（触发懒加载，默认 3）');
  console.log('  --max-rss-mb=2200     内存门控阈值(MB)，rss 超限时降速等待');
  console.log('  --render-concurrency=4 全局 CDP 渲染并发上限（内存安全）');
  console.log('  --max-total-images=500  全局图片总量上限（默认 500；homepage/hero-banner/carousel/blog_cover 全保留，其余按质量删减，删除进 rejected）');
    process.exit(1);
  }

  const chrome = process.env.CHROME_PATH || resolveChrome();
  fs.mkdirSync(outRoot, { recursive: true });
  console.log(`\n=== 网站视觉素材采集 ===`);
  console.log(`  站点: ${sites.length} 个 | 每站上限 ${Math.min(maxPages, MAX_URLS_PER_SITE)} 页 | 并发 ${jobs}`);
  console.log(`  输出: ${outRoot}\n`);

  // SSRF 防护：过滤内网/非法地址（P9）
  const safeSites = [];
  for (const s of sites) {
    if (await isBlockedUrl(s)) console.log('  ⛔ 阻止内网/非法地址: ' + s);
    else safeSites.push(s);
  }
  // --top：按 candidate-sites.json 评分取 Top N（缺省按传入顺序）
  let finalSites = safeSites;
  if (topN > 0 && safeSites.length > topN) {
    const candFile = candidatesArg || path.join(path.dirname(outRoot), 'cases', 'candidate-sites.json');
    const rank = new Map();
    if (fs.existsSync(candFile)) {
      try {
        const cj = JSON.parse(fs.readFileSync(candFile, 'utf8'));
        (cj.sites || []).forEach((c, i) => rank.set(String(c.url || '').replace(/\/+$/, ''), Number(c.score || c.qualityScore || 0) || (1000 - i)));
      } catch {}
    }
    finalSites = safeSites.map((s) => ({ s, score: rank.get(s.replace(/\/+$/, '')) || 0 })).sort((a, b) => b.score - a.score).slice(0, topN).map((x) => x.s);
    console.log('  Top N 筛选: ' + safeSites.length + ' -> ' + finalSites.length);
  }
  progressTimer = setInterval(() => writeProgress(), 30000);
  const siteTasks = finalSites.map(url => ({ url }));
  writeProgress({ phase: 'collecting', sitesTotal: siteTasks.length });
  const results = await runPool(siteTasks, jobs, async ({ url }) => {
    const domain = new URL(url).hostname.replace(/^www\./, '');
    writeProgress({ phase: 'collecting', currentSite: domain });
    const siteOut = path.join(outRoot, safeSlug(domain));
    const imagesRoot = path.join(siteOut, 'images');
    const statusFile = path.join(siteOut, 'task_status.json');

    // 30 天分析缓存：近期已完成直接跳过（--force 覆盖，11.txt 缓存机制）
    if (!force && fs.existsSync(statusFile)) {
      try {
        const st = JSON.parse(fs.readFileSync(statusFile, 'utf8'));
        if (st.status === 'success' && st.updatedAt) {
          const ageDays = (Date.now() - new Date(st.updatedAt).getTime()) / 86400000;
          if (ageDays < 30) {
            console.log('  🗂 ' + url + ' ' + Math.round(ageDays) + ' 天前已分析, 跳过 (--force 可覆盖)');
            return { url, ok: true, skipped: true, validImages: st.validImages || 0 };
          }
        }
      } catch {}
    }
    // 断点续跑：已完成直接跳过
    if (resume && fs.existsSync(statusFile)) {
      try {
        const st = JSON.parse(fs.readFileSync(statusFile, 'utf8'));
        if (st.status === 'success') {
          console.log(`  ⏭ ${url} 已完成 (${st.validImages} 张), 跳过 (--resume)`);
          return { url, ok: true, skipped: true, validImages: st.validImages || 0 };
        }
      } catch {}
    }

    fs.mkdirSync(imagesRoot, { recursive: true });
    const pages = [];
    const contents = [];
    const catalog = [];
    const errors = [];
    const writeStatus = (status, extra) => {
      fs.writeFileSync(statusFile, JSON.stringify({ domain, url, status, updatedAt: new Date().toISOString(), ...extra }, null, 2), 'utf8');
    };
    writeStatus('processing', { pagesDone: 0, validImages: 0 });

    try {
      // ── Step 1: 首页分析 ──
      console.log(`\n[${domain}] 首页分析...`);
      const homeDom = await fetchDom(url, chrome, 90000);
      if (!homeDom || homeDom.length < 500) {
        writeStatus('failed', { error: '首页 DOM 抓取失败' });
        return { url, ok: false, error: '首页 DOM 抓取失败(可能反爬/超时)' };
      }
      const title = ((homeDom.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').trim();

      // ── Step 2: 链接筛选 + 评分 ──
      const links = extractLinks(homeDom, url);
      const selected = selectPages(links, Math.min(maxPages, MAX_URLS_PER_SITE), url);
      if (!selected.some(p => p.category === 'homepage')) {
        selected.unshift({ url, label: 'Home', path: '/', score: 100, category: 'homepage' });
      }
      console.log(`  [${domain}] 页面 ${links.length} 个链接 → 筛选 ${selected.length} 个高价值页面`);

      // ── Step 3-6: 逐页分类 + 图片提取 ──
      const pageTasks = selected.map((p, i) => ({ page: p, i }));
      const pageResults = await runPool(pageTasks, Math.max(2, Math.floor(jobs / 2)), async ({ page }) => {
        try {
          let dom = '';
          let netImgs = [];
          if (renderEnabled) {
            await waitForMemory(150);
            await renderSem.acquire();
            try {
              const rr = await fetchRenderedImages(page.url, chrome, scrolls, 60000);
              if (rr.ok) { dom = rr.dom || ''; netImgs = rr.images || []; }
              else dom = await fetchDom(page.url, chrome, 60000);
            } finally { renderSem.release(); }
          } else {
            await waitForMemory(100);
            await renderSem.acquire();
            try { dom = await fetchDom(page.url, chrome, 60000); }
            finally { renderSem.release(); }
          }
          if (!dom || dom.length < 300) return { page, ok: false, error: 'DOM 失败' };
          let imgs = imagesEnabled ? extractImagesWithContext(dom, page.url, page.category) : [];
          if (imagesEnabled && netImgs.length) {
            // v5.3：Network 实载图片（渲染+滚动后）合并，banner 优先分类
            const seen = new Map(imgs.map((x) => [x.src.split('?')[0], x]));
            for (const ni of netImgs) {
              const key = ni.split('?')[0];
              if (seen.has(key)) continue;
              if (isSmallAsset(ni, '')) continue;
              seen.set(key, { src: ni, alt: '', hintW: urlHintWidth(ni), device: 'pc', category: classifyNetworkImage(ni, page.category), pageUrl: page.url, media: '' });
              if (seen.size >= 120) break;
            }
            imgs = [...seen.values()].slice(0, 120);
          }
          const analysis = casesMode ? extractPageAnalysis(dom) : null;
          const content = extractPageContent(dom, page.url, page.category);
          return { page, ok: true, domSize: dom.length, images: imgs, analysis, content, netCount: netImgs.length };
        } catch (e) {
          return { page, ok: false, error: e.message.slice(0, 80) };
        }
      });

      const analysisSites = [];
      for (const pr of pageResults) {
        const p = pr.page;
        if (!pr.ok) { errors.push(`${p.url}: ${pr.error}`); continue; }
        pages.push({ url: p.url, label: p.label, category: p.category, score: p.score, images: pr.images.length, title: (pr.content && pr.content.title) || '', textChars: (pr.content && pr.content.textChars) || 0 });
        if (pr.content) contents.push(pr.content);
        if (casesMode && pr.analysis) analysisSites.push({ url: p.url, category: p.category, ...pr.analysis });
        for (const img of pr.images) {
          catalog.push({ ...img, site: domain });
        }
      }
      writeStatus('processing', { pagesDone: pages.length, validImages: 0 });

      // ── Step 7-8: 过滤 + 下载 ──
      const dlCandidates = [];
      const seenDl = new Set();
      if (imagesEnabled) for (const img of catalog) {
        if (isSmallAsset(img.src, img.alt)) continue;           // URL 过滤
        if (img.category === 'product') continue;                // 商品图剔除
        const key = img.src.split('?')[0];
        if (seenDl.has(key)) continue;
        seenDl.add(key);
        dlCandidates.push(img);
      }
      console.log(`  [${domain}] 候选 ${dlCandidates.length} 张(过滤后), 开始下载...`);

      const dlTasks = dlCandidates.map((img, idx) => {
        const u = new URL(img.src);
        const ext = path.extname(u.pathname).toLowerCase();
        const safeExt = IMAGE_EXTS.has(ext) ? ext : '.jpg';
        const catDir = img.category === 'blog_content' ? 'blog_content' : img.category;
        const base = path.join(imagesRoot, catDir, img.device);
        fs.mkdirSync(base, { recursive: true });
        return { img, idx, outFile: path.join(base, `img${String(idx).padStart(3, '0')}${safeExt}`) };
      });

      const dlResults = await runPool(dlTasks, dlJobs, async ({ img, idx, outFile }) => {
        try {
          await waitForMemory(20);
          // v5.1 安全加固：图片下载 URL 同样过 SSRF 防护
          if (await isBlockedUrl(img.src)) return { idx, ok: false, error: 'SSRF 拦截' };
          const bytes = await fetchWithRetry(img.src, outFile, img.pageUrl, 1);
          // v6.5 修复：按真实格式改名，避免 CDN 返回 AVIF/WebP 却存成 .jpg/.png 导致后续上传扩展名不匹配
          const realExt = sniffImageExt(outFile);
          if (realExt && realExt !== path.extname(outFile).slice(1).toLowerCase()) {
            const newOut = outFile.replace(/\.[^.]+$/, '.' + realExt);
            try { if (fs.existsSync(newOut)) fs.unlinkSync(newOut); fs.renameSync(outFile, newOut); outFile = newOut; } catch (_) {}
          }
          const dims = readImageSize(outFile);
          return { idx, ok: true, bytes, width: dims?.width || 0, height: dims?.height || 0, outFile, png: !!dims?.png };
        } catch (e) {
          try { if (fs.existsSync(outFile)) fs.unlinkSync(outFile); } catch {}
          return { idx, ok: false, error: e.message.slice(0, 80) };
        }
      });

      // ── Step 9-10: 下载后过滤 + 分类 ──
      const okItems = [];
      for (const r of dlResults) {
        if (!r || !r.ok) continue;
        const img = dlTasks[r.idx].img;
        const dims = { width: r.width, height: r.height };
        let rejectReason = '';
        if (r.width && r.width < minWidth && r.width * r.height < minArea) rejectReason = `尺寸不足 ${r.width}x${r.height}`;
        else if (r.png) {
          const a = analyzePngAlpha(r.outFile, r.width, r.height);
          if (a.transparent) rejectReason = '大面积透明背景';
          else if (a.white) rejectReason = '大面积纯白背景';
        }
        if (!rejectReason && isSmallAsset(img.src, img.alt)) rejectReason = 'logo/icon 特征';
        if (rejectReason) {
          const rejDir = path.join(siteOut, 'rejected');
          fs.mkdirSync(rejDir, { recursive: true });
          try { fs.renameSync(r.outFile, path.join(rejDir, path.basename(r.outFile))); } catch {}
          catalog.push({ ...img, width: r.width, height: r.height, sizeKb: Math.round(r.bytes / 1024), status: 'rejected', rejectReason });
        } else {
          okItems.push({ ...img, outFile: r.outFile, width: r.width, height: r.height, sizeKb: Math.round(r.bytes / 1024) });
        }
      }

      // 数量控制：按优先级保留 50-150 张
      const priorityOrder = { 'homepage': 1, 'hero-banner': 1, 'carousel': 2, 'section-banner': 2, 'custom_page/factory': 3, 'custom_page/process': 3, 'custom_page/company': 3, 'custom_page/service': 4, 'custom_page/brand': 4, 'custom_page/other': 5, 'blog_content': 5, 'blog_cover': 4 };
      okItems.sort((a, b) => (priorityOrder[a.category] || 9) - (priorityOrder[b.category] || 9) || (b.width || 0) - (a.width || 0));
      const trimmed = okItems.length > TARGET_MAX_IMAGES ? okItems.slice(0, TARGET_MAX_IMAGES) : okItems;
      for (const item of okItems.slice(TARGET_MAX_IMAGES)) {
        try { fs.unlinkSync(item.outFile); } catch {}
      }

      // 写 pages.json / image_catalog.json
      fs.writeFileSync(path.join(siteOut, 'pages.json'), JSON.stringify({ site: url, domain, pages }, null, 2), 'utf8');
      // 🚨 文字内容分类输出（深度采集 content/ 子文件夹，33.txt 目录规范）
      const contentRoot = path.join(siteOut, 'content');
      const menuItems = buildMenuTree(homeDom, url);
      fs.mkdirSync(path.join(contentRoot, 'menu'), { recursive: true });
      fs.writeFileSync(path.join(contentRoot, 'menu', 'menu.json'), JSON.stringify({ site: url, domain, items: menuItems, note: '扁平导航清单，层级与命名由 AI 归类' }, null, 2), 'utf8');
      const homepage = contents.find((c) => c.category === 'homepage');
      if (homepage) {
        fs.mkdirSync(path.join(contentRoot, 'homepage'), { recursive: true });
        const heroMd = ['# Hero / 首页主视觉', '', '## 主标题', ...(homepage.h1.length ? homepage.h1 : ['']), '', '## 模块标题', ...(homepage.h2.slice(0, 5)), '', '## CTA', ...(homepage.ctas.map((c) => '- ' + c)), '', '## 核心文案', ...(homepage.paragraphs.slice(0, 12).map((p) => '- ' + p))].join('\n');
        fs.writeFileSync(path.join(contentRoot, 'homepage', 'hero.md'), heroMd, 'utf8');
        fs.writeFileSync(path.join(contentRoot, 'homepage', 'modules.md'), homepage.paragraphs.slice(12, 40).map((p) => '- ' + p).join('\n') || '（无更多模块文案）', 'utf8');
      }
      const pageContents = contents.filter((c) => c.category !== 'homepage' && c.category !== 'blog');
      fs.mkdirSync(path.join(contentRoot, 'pages'), { recursive: true });
      for (const c of pageContents) {
        const slug = safeSlug(new URL(c.url).pathname.replace(/^\/+/, '').replace(/\/+$/, '') || ('page-' + hashCode(c.url)));
        const md = ['# ' + (c.title || c.url), '', '## 标题层级', ...(c.h1.map((h) => '# ' + h)), ...(c.h2.map((h) => '## ' + h)), '', '## 正文', ...(c.paragraphs.map((p) => '- ' + p)), '', '## CTA', ...(c.ctas.map((x) => '- ' + x))].join('\n');
        fs.writeFileSync(path.join(contentRoot, 'pages', slug + '.md'), md, 'utf8');
      }
      const blogContents = contents.filter((c) => c.category === 'blog');
      fs.mkdirSync(path.join(contentRoot, 'blog'), { recursive: true });
      fs.writeFileSync(path.join(contentRoot, 'blog', 'article-list.json'), JSON.stringify({ site: url, domain, articles: blogContents.slice(0, 50).map((c) => ({ url: c.url, title: c.title, h1: c.h1[0] || '', summary: (c.paragraphs[0] || '').slice(0, 200), meta: c.meta })) }, null, 2), 'utf8');
      for (const c of blogContents.slice(0, 20)) {
        const slug = safeSlug(new URL(c.url).pathname.replace(/^\/+/, '').replace(/\/+$/, '') || ('article-' + hashCode(c.url)));
        fs.writeFileSync(path.join(contentRoot, 'blog', slug + '.md'), ['# ' + (c.title || c.h1[0] || slug), '', '## 正文', ...(c.paragraphs.map((p) => '- ' + p))].join('\n'), 'utf8');
      }
      const seoMeta = contents.map((c) => ({ url: c.url, category: c.category, ...c.meta })).filter((m) => m.title || m.description);
      fs.mkdirSync(path.join(contentRoot, 'seo'), { recursive: true });
      fs.writeFileSync(path.join(contentRoot, 'seo', 'meta.json'), JSON.stringify({ site: url, domain, pages: seoMeta }, null, 2), 'utf8');
      // v5.4 配色采集（55.txt）：脚本机械提取颜色频率，AI 归纳 color_scheme/visual_style
      try {
        fs.writeFileSync(path.join(contentRoot, 'seo', 'colors.json'), JSON.stringify({ site: url, domain, ...extractColorScheme(homeDom) }, null, 2), 'utf8');
      } catch {}
      // products：仅从菜单/首页推断商品分类（维持不采集商品页/分类页，P8）
      const productCats = [...new Set(menuItems.filter((m) => m.url_type === 2 || (m.path && m.path.includes('/collections/'))).map((m) => m.name).filter(Boolean))].slice(0, 30);
      fs.mkdirSync(path.join(contentRoot, 'products'), { recursive: true });
      fs.writeFileSync(path.join(contentRoot, 'products', 'categories.json'), JSON.stringify({ site: url, domain, categories: productCats, note: '仅从菜单/首页模块推断，未采集商品页' }, null, 2), 'utf8');
      // brand/trust/faq：脚本先放原始素材草稿，AI 后续语义归类补全
      const brandPages = contents.filter((c) => /about|company|profile|who-we-are|our-story|brand|mission|values|vision/.test(c.category + ' ' + (c.title || '') + ' ' + c.url));
      const trustPages = contents.filter((c) => /factory|production|manufactur|certif|quality|process|technology/.test(c.category + ' ' + (c.title || '') + ' ' + c.url));
      fs.mkdirSync(path.join(contentRoot, 'brand'), { recursive: true });
      fs.writeFileSync(path.join(contentRoot, 'brand', 'brand.md'), brandPages.map((c) => '# ' + (c.title || c.url) + '\n' + c.paragraphs.slice(0, 10).map((p) => '- ' + p).join('\n')).join('\n\n') || '（无品牌页素材，AI 可基于行业知识补充）', 'utf8');
      fs.mkdirSync(path.join(contentRoot, 'trust'), { recursive: true });
      const trustMd = trustPages.map((c) => '# ' + (c.title || c.url) + '\n' + c.paragraphs.slice(0, 10).map((p) => '- ' + p).join('\n')).join('\n\n') + '\n\n## 认证/实力信号\n' + contents.map((c) => c.trust || '').filter(Boolean).join('\n') + '\n\n## 评价信号\n' + contents.map((c) => c.reviews || '').filter(Boolean).join('\n');
      fs.writeFileSync(path.join(contentRoot, 'trust', 'trust.md'), trustMd.trim() || '（无信任素材）', 'utf8');
      fs.mkdirSync(path.join(contentRoot, 'faq'), { recursive: true });
      const faqMd = contents.flatMap((c) => c.faqBlocks.map((f) => '## ' + f.q + '\n' + f.a)).join('\n\n');
      fs.writeFileSync(path.join(contentRoot, 'faq', 'faq.md'), faqMd || '（无 FAQ 素材）', 'utf8');
      // structure.json + analysis.json（骨架，AI 后续补齐分析字段）
      fs.writeFileSync(path.join(siteOut, 'structure.json'), JSON.stringify(buildStructure(pages, contents, menuItems), null, 2), 'utf8');
      fs.writeFileSync(path.join(siteOut, 'analysis.json'), JSON.stringify({
        site: url, domain, generatedAt: new Date().toISOString(),
        industry: '', positioning: '', designStyle: '', coreFeatures: [],
        colorScheme: { primary: '', secondary: '', accent: '', background: '', text: '', button: '', note: 'AI 从 content/seo/colors.json 频率归纳；用户提供参考域名时以其配色为主(70%)' },
        visualStyle: '',
        qualityScore: { total: null, breakdown: { industryMatch: null, accessibility: null, contentVolume: null, designSignal: null, seoSignal: null, activity: null }, note: 'AI 基于采集证据按六维启发式评分（30/10/15/25/15/5）' },
        contentStats: { pages: pages.length, textChars: contents.reduce((s, c) => s + c.textChars, 0), faq: contents.reduce((s, c) => s + c.faqBlocks.length, 0), blogArticles: blogContents.length, productCategories: productCats.length },
        reusableSections: [], waimaoyaFit: { useExisting: [], needNew: [] }, sourceConfidence: 'medium',
      }, null, 2), 'utf8');
      console.log(`  📝 [${domain}] 文字内容: ${contents.length} 页 / 菜单 ${menuItems.length} 项 / 博客 ${blogContents.length} 篇 / FAQ ${contents.reduce((s, c) => s + c.faqBlocks.length, 0)} 条`);


      // 🚨 --cases 案例模式：输出每站分析素材（供 Agent AI 结构化解读）+ site-case.json 骨架
      if (casesMode) {
        const catCount = {};
        for (const i of trimmed) catCount[i.category] = (catCount[i.category] || 0) + 1;
        fs.writeFileSync(path.join(siteOut, 'analysis-src.json'), JSON.stringify({ site: url, domain, pages: analysisSites }, null, 2), 'utf8');
        fs.writeFileSync(path.join(siteOut, 'site-case.json'), JSON.stringify({
          siteName: title || domain,
          url,
          domain,
          industry: '',
          positioning: '',
          designStyle: '',
          coreFeatures: [],
          pageStructure: {
            home: pages.find(p => p.category === 'homepage') ? { url: pages.find(p => p.category === 'homepage').url, sections: analysisSites.filter(a => a.category === 'homepage').map(a => a.sections).flat().slice(0, 20) } : {},
            marketing: pages.filter(p => /service|solution|brand|company|process|factory/.test(p.category)).map(p => p.url),
            blog: pages.filter(p => p.category === 'blog').map(p => p.url),
          },
          reusableSections: analysisSites.flatMap(a => a.sections).filter(Boolean).slice(0, 30),
          waimaoyaFit: { useExisting: [], needNew: [] },
          recommendedPageStructure: [],
          imageCategories: catCount,
          imageTotal: trimmed.length,
          sourceConfidence: 'medium',
        }, null, 2), 'utf8');
      }
      fs.writeFileSync(path.join(siteOut, 'image_catalog.json'), JSON.stringify({
        site: url, domain, generatedAt: new Date().toISOString(),
        images: trimmed.map(i => ({
          path: i.outFile, relPath: path.relative(siteOut, i.outFile), category: i.category,
          device: i.device, width: i.width, height: i.height, format: path.extname(i.outFile).replace('.', ''),
          sizeKb: i.sizeKb, source: i.src, pageUrl: i.pageUrl,
        })),
        rejected: catalog.filter(c => c.status === 'rejected'),
      }, null, 2), 'utf8');

      // 生成 report.html
      const rows = trimmed.map(i => `<tr><td>${i.category}</td><td>${i.device}</td><td>${i.width}x${i.height}</td><td>${i.sizeKb}KB</td><td><a href="${encodeURI(i.src)}" target="_blank">${path.basename(i.src).slice(0, 40)}</a></td></tr>`).join('');
      const rejRows = catalog.filter(c => c.status === 'rejected').map(c => `<tr><td>${c.rejectReason}</td><td>${c.src.slice(0, 80)}</td></tr>`).join('');
      fs.writeFileSync(path.join(siteOut, 'error.log'), errors.length ? errors.join('\n') : 'no errors', 'utf8');
      fs.writeFileSync(path.join(siteOut, 'report.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${domain} - 图片采集报告</title><style>body{font-family:sans-serif;margin:2rem}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px 10px;text-align:left}</style></head><body><h1>${domain} 图片采集报告</h1><p>采集 ${pages.length} 页 | 有效图 ${trimmed.length} 张 | 拒绝 ${catalog.filter(c=>c.status==='rejected').length} 张 | 错误 ${errors.length} 条</p><h2>有效图片 (${trimmed.length})</h2><table><tr><th>分类</th><th>设备</th><th>尺寸</th><th>大小</th><th>来源</th></tr>${rows}</table><h2>拒绝原因 (${catalog.filter(c=>c.status==='rejected').length})</h2><table><tr><th>原因</th><th>来源</th></tr>${rejRows}</table><h2>错误日志</h2><pre>${errors.map(e=>escapeHtml(e)).join('\\n')}</pre></body></html>`, 'utf8');

      writeStatus('success', { pagesDone: pages.length, validImages: trimmed.length, rejected: catalog.filter(c => c.status === 'rejected').length, errors: errors.length });
      console.log(`  ✅ [${domain}] 完成: ${pages.length} 页, 有效 ${trimmed.length} 张, 拒绝 ${catalog.filter(c=>c.status==='rejected').length}, 错误 ${errors.length}`);
      return { url, ok: true, pages: pages.length, validImages: trimmed.length };
    } catch (e) {
      writeStatus('failed', { error: e.message.slice(0, 200) });
      return { url, ok: false, error: e.message.slice(0, 120) };
    }
  });

  if (progressTimer) clearInterval(progressTimer);
  writeProgress({ phase: 'done', sitesDone: results.filter(r => r && r.ok).length, sitesFailed: results.filter(r => r && !r.ok).length, currentSite: '' });
  const okSites = results.filter(r => r && r.ok);
  const failSites = results.filter(r => r && !r.ok);
  console.log(`\n=== 采集完成 ===`);
  console.log(`  成功: ${okSites.length} | 失败: ${failSites.length}`);
  for (const f of failSites) console.log(`  ❌ ${f.url}: ${f.error || ''}`);
  const totalImages = okSites.reduce((s, r) => s + (r.validImages || 0), 0);
  console.log(`  有效图片总计: ${totalImages} 张`);

  // v6.12：全局图片总量控制（--max-total-images 默认 500；重点分类全保，其余按质量删减进 rejected）
  if (maxTotalImages > 0) {
    const reduceStats = reduceTotalImages(outRoot, maxTotalImages);
    if (reduceStats && reduceStats.removed > 0) {
      console.log(`  🧹 全局图片缩减: ${reduceStats.before} -> ${reduceStats.after} 张 (删除 ${reduceStats.removed})`);
      for (const [cat, n] of Object.entries(reduceStats.removedByCategory || {})) if (n) console.log('     - ' + cat + ': 删 ' + n);
      console.log(`  缩减后有效图片总计: ${reduceStats.after} 张`);
    }
  }
  console.log(`  输出目录: ${outRoot}`);

  // 🚨 --cases 案例模式：汇总 case-library.json（机械汇总，AI 后续补充行业设计模式归纳）
  if (casesMode && okSites.length) {
    const cases = [];
    const catTotal = {};
    for (const r of okSites) {
      try {
        const siteCase = JSON.parse(fs.readFileSync(path.join(outRoot, safeSlug(new URL(r.url).hostname.replace(/^www\./, '')), 'site-case.json'), 'utf8'));
        cases.push(siteCase);
        for (const [c, n] of Object.entries(siteCase.imageCategories || {})) catTotal[c] = (catTotal[c] || 0) + n;
      } catch {}
    }
    const lib = {
      generatedAt: new Date().toISOString(),
      industry: '',
      siteCount: cases.length,
      cases,
      designPatterns: { colors: [], layouts: [], moduleFreq: catTotal },
      sourceConfidence: cases.length >= 5 ? 'high' : cases.length >= 2 ? 'medium' : 'low',
    };
    const libFile = path.join(path.dirname(outRoot), 'cases', 'case-library.json');
    fs.mkdirSync(path.dirname(libFile), { recursive: true });
    fs.writeFileSync(libFile, JSON.stringify(lib, null, 2), 'utf8');
    console.log(`  📚 案例库: ${libFile} (${cases.length} 站)`);
    console.log('  → Agent 后续按 site-case.json 分析素材补齐 industry/designStyle/waimaoyaFit 分析字段');
  }

  console.log(`\n后续步骤:`);
  console.log(`  1) 装修直连: node scripts/theme/decorate-images.js <theme_id> --confirm --local-images="${outRoot}"`);
  console.log(`  2) 或智能建站: theme-new.js --local-images="${outRoot}"`);
  console.log('  🚨 采集仅限用户指定网址; 图片为测试/占位用途, 上线前必须替换为自有或授权图片');
}

// v6.12：全局图片总量缩减（homepage/hero-banner/carousel/blog_cover 全保留，其余按质量删减；删除移入 rejected 并同步 image_catalog）
const KEEP_CATEGORIES = new Set(['homepage', 'hero-banner', 'carousel', 'blog_cover']);
function fileQuality(filePath) {
  try {
    const dims = readImageSize(filePath);
    if (dims && dims.width && dims.height) return dims.width * dims.height;
    return fs.statSync(filePath).size || 0;
  } catch (_) { return 0; }
}
function reduceTotalImages(outRoot, maxTotal) {
  const stats = { before: 0, after: 0, removed: 0, removedByCategory: {} };
  if (!outRoot || !fs.existsSync(outRoot) || maxTotal <= 0) return stats;
  const sites = [];
  const all = [];
  for (const sd of fs.readdirSync(outRoot, { withFileTypes: true })) {
    if (!sd.isDirectory()) continue;
    const imagesRoot = path.join(outRoot, sd.name, 'images');
    if (!fs.existsSync(imagesRoot)) continue;
    const files = [];
    const walk = (dir, rel) => {
      let entries = [];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const e of entries) {
        const fp = path.join(dir, e.name);
        if (e.isDirectory()) { if (e.name === 'rejected') continue; walk(fp, path.join(rel, e.name)); continue; }
        if (!e.isFile()) continue;
        if (!/\.(png|jpe?g|webp|gif|avif)$/i.test(e.name)) continue;
        const cat = String(rel.split(path.sep)[0] || 'other');
        files.push({ file: fp, relPath: path.join('images', rel, e.name), cat });
      }
    };
    walk(imagesRoot, '');
    sites.push({ name: sd.name, root: path.join(outRoot, sd.name), files });
    all.push(...files);
  }
  stats.before = all.length;
  if (all.length <= maxTotal) { stats.after = all.length; return stats; }
  const removable = all.filter((f) => !KEEP_CATEGORIES.has(f.cat));
  const needRemove = all.length - maxTotal;
  removable.sort((a, b) => fileQuality(a.file) - fileQuality(b.file)); // 低质量优先删
  const toRemove = removable.slice(0, Math.max(0, Math.min(needRemove, removable.length)));
  const removedRel = new Set(toRemove.map((f) => f.relPath));
  for (const f of toRemove) {
    const site = sites.find((x) => f.file.startsWith(x.root + path.sep));
    if (!site) continue;
    const rejDir = path.join(site.root, 'rejected');
    fs.mkdirSync(rejDir, { recursive: true });
    try { fs.renameSync(f.file, path.join(rejDir, path.basename(f.file))); stats.removed++; stats.removedByCategory[f.cat] = (stats.removedByCategory[f.cat] || 0) + 1; } catch (_) {}
  }
  // 同步 image_catalog.json（images 过滤 + rejected 追加）
  for (const site of sites) {
    const catFile = path.join(site.root, 'image_catalog.json');
    if (!fs.existsSync(catFile)) continue;
    try {
      const cat = JSON.parse(fs.readFileSync(catFile, 'utf8'));
      cat.images = (cat.images || []).filter((img) => !removedRel.has(String(img.relPath || '')));
      for (const f of toRemove) {
        if (f.file.startsWith(site.root + path.sep)) {
          (cat.rejected = cat.rejected || []).push({ relPath: 'rejected/' + path.basename(f.file), category: f.cat, reason: 'global-reduce v6.12 (total>' + maxTotal + ')' });
        }
      }
      fs.writeFileSync(catFile, JSON.stringify(cat, null, 2), 'utf8');
    } catch (_) {}
  }
  stats.after = all.length - stats.removed;
  return stats;
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

module.exports = { reduceTotalImages };

if (require.main === module) {
  main().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
}
