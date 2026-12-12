#!/usr/bin/env node
/**
 * GEO 同行调研采集器（v10 · 10 分钟框架）
 *
 * 教训沉淀（v7.6 / rules R11 / R12，2026-08 实测校准）：
 *  - curl 常被 Cloudflare/Shopify 按 TLS 指纹拦截（429）；Node fetch 短突发后也会转 429；
 *  - .NET（PowerShell Invoke-WebRequest）指纹通过率最高 → **Windows 默认 .NET 直连单通道**，
 *    Node fetch 仅作 .NET 不可用（无 pwsh）时的兜底；每个 URL 只发一次请求，不再双通道串行。
 *  - 规模（v10 用户铁律）：全店 4–8 个高质量同行站；每站 ≤10 页；**硬上限 10 分钟**。
 *  - 单站串行、请求间隔 ≥2.5s、每站每轮 ≤10 页、连续失败退避、429 停站；
 *  - 同 URL 已有 STATUS 200 内容时禁止用失败结果覆盖；
 *  - products.json?limit=250 一次拉取商品清单（.NET 单通道 + UTF-8 BOM 剥离），生成商品 URL 列表分批抓。
 *
 * 用法：
 *   node geo-research.js <siteKey> [--max=N] [--pause=ms] [--only=url1,url2] [--sites=<json>] [--max-time=ms]
 *   siteKey 见下方 SITES 或 --sites 文件（键为站点名）。
 *   默认 max-time=600000（10 分钟硬上限，超时立即停止并落盘已采数据）。
 */
'use strict';
require('../base/legacy-compat').importLegacyEnvironment();

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const runtime = require('../base/runtime-context');
const RESEARCH_ROOT = runtime.tempPath('geo-workflow', 'research');
const TRANSPORT_TEMP_ROOT = runtime.tempPath('geo-workflow', 'transport');

function safeSiteDirName(value) {
  const name = String(value || 'site')
    .replace(/^[a-z]+:\/\//i, '')
    .replace(/[\\/]+/g, '_')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 120);
  return name || 'site';
}

/**
 * 采集目录必须锚定在 skill/temp 内。
 * 外部 sites.json 的 dir 只作为站点目录名使用，不能改变输出根目录。
 */
function resolveResearchDir(site, key) {
  const configured = site && site.dir ? path.basename(String(site.dir).replace(/[\\/]+$/, '')) : '';
  let label = configured || (site && site.key) || key;
  if (!label && site && site.base) {
    try { label = new URL(site.base).hostname.replace(/^www\./, ''); } catch (_) { /* use fallback */ }
  }
  return path.join(RESEARCH_ROOT, safeSiteDirName(label));
}

function normalizeSite(site, key) {
  const normalized = Object.assign({}, site, { key: (site && site.key) || key });
  normalized.dir = resolveResearchDir(normalized, key);
  return normalized;
}

const UA = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0'
];

const ENT = {
  '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&apos;': "'",
  '&lt;': '<', '&gt;': '>', '&ndash;': '-', '&mdash;': '-', '&hellip;': '...',
  '&eacute;': 'e', '&egrave;': 'e', '&agrave;': 'a', '&auml;': 'a', '&ouml;': 'o',
  '&uuml;': 'u', '&ccedil;': 'c', '&rsquo;': "'", '&lsquo;': "'", '&ldquo;': '"',
  '&rdquo;': '"', '&bull;': '-', '&middot;': '·', '&times;': 'x', '&copy;': '(c)',
  '&reg;': '(r)', '&trade;': '(tm)', '&pound;': 'GBP', '&euro;': 'EUR', '&yen;': 'JPY'
};

function cleanText(html) {
  let t = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<template[\s\S]*?<\/template>/gi, ' ')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<br[^>]*>/gi, '\n')
    .replace(/<\/(p|div|li|ul|ol|h1|h2|h3|h4|h5|h6|section|article|tr|table)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  for (const [k, v] of Object.entries(ENT)) t = t.split(k).join(v);
  t = t.replace(/\s+/g, ' ').trim();
  return t.slice(0, 80000);
}

const words = t => (t ? t.split(/\s+/).filter(Boolean).length : 0);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function shouldUsePowerShellTransport(platform = process.platform) {
  return platform === 'win32';
}

/** .NET（PowerShell Invoke-WebRequest）抓取：仅 Windows 首选；参数通过环境变量传递。 */
function psFetch(url) {
  return new Promise(resolve => {
    if (!shouldUsePowerShellTransport()) return resolve({ status: 0, url, body: '' });
    fs.mkdirSync(TRANSPORT_TEMP_ROOT, { recursive: true });
    const dir = fs.mkdtempSync(path.join(TRANSPORT_TEMP_ROOT, 'fetch-'));
    const st = path.join(dir, 'status.txt');
    const bd = path.join(dir, 'body.txt');
    const script = "$ProgressPreference='SilentlyContinue'; try { $r = Invoke-WebRequest -Uri $env:WAI_MAO_YA_FETCH_URL -UseBasicParsing -MaximumRedirection 5 -TimeoutSec 15; $r.StatusCode | Set-Content -LiteralPath $env:WAI_MAO_YA_FETCH_STATUS; [System.IO.File]::WriteAllText($env:WAI_MAO_YA_FETCH_BODY, $r.Content, [System.Text.Encoding]::UTF8) } catch { Set-Content -LiteralPath $env:WAI_MAO_YA_FETCH_STATUS -Value 'ERR' }";
    const env = { ...process.env, WAI_MAO_YA_FETCH_URL: String(url), WAI_MAO_YA_FETCH_STATUS: st, WAI_MAO_YA_FETCH_BODY: bd };
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], {
      env, maxBuffer: 64 * 1024 * 1024, timeout: 30000, windowsHide: true
    }, () => {
      let status = 'ERR';
      try { status = fs.readFileSync(st, 'utf8').trim(); } catch (e) { /* ignore */ }
      let body = '';
      try { body = fs.readFileSync(bd, 'utf8'); } catch (e) { /* ignore */ }
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* ignore */ }
      if (status === 'ERR') return resolve({ status: 0, url, body: '' });
      return resolve({ status: parseInt(status, 10) || 0, url, body });
    });
  });
}

/**
 * v10 单通道策略：Windows 首选 .NET（通过率最高），Node fetch 仅作 .NET 不可用兜底。
 * 每个 URL 正常情况下只发一次请求；.NET 返回的 4xx/5xx 直接按失败处理，不再重试切通道。
 */
async function fetchUrl(url) {
  const ps = await psFetch(url);
  if (ps.status !== 0) return ps;
  try {
    const r = await fetch(url, {
      headers: { 'User-Agent': UA[0], 'Accept': 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9' },
      redirect: 'follow', signal: AbortSignal.timeout(15000)
    });
    return { status: r.status, url: r.url, body: r.status === 200 ? await r.text() : '' };
  } catch (e) {
    return { status: 0, url, body: '' };
  }
}

/** 保存：同 URL 已有 STATUS 200 内容时禁止用失败结果覆盖；host 与站点配置不符拒绝落盘（防串站污染，rules R13） */
function save(outDir, url, text, status, siteKey, allowedHost) {
  try {
    const urlHost = String(new URL(url).hostname).replace(/^www\./, '').toLowerCase();
    const baseHost = String(new URL(allowedHost).hostname).replace(/^www\./, '').toLowerCase();
    if (urlHost && baseHost && urlHost !== baseHost) { console.log('  [ISOLATION] 拒绝写入跨站 URL: ' + url + '（站点 ' + siteKey + ' 期望 ' + baseHost + '）'); return null; }
  } catch (e) { console.log('  [ISOLATION] URL 解析失败，拒绝写入: ' + url); return null; }
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(outDir).filter(f => f.endsWith('.txt')).sort();
  const w = words(text);
  const head = `URL: ${url}\nSITE: ${siteKey}\nSTATUS: ${status}\nWORDS: ${w}\n\n`;
  for (const f of files) {
    const c = fs.readFileSync(path.join(outDir, f), 'utf8');
    if (c.startsWith('URL: ' + url + '\n')) {
      const oldOk = /^STATUS: 200/m.test(c);
      if (!oldOk || status === 200) fs.writeFileSync(path.join(outDir, f), head + (text || ''));
      return f;
    }
  }
  const slug = (url.split('/').filter(Boolean).pop() || 'page').replace(/[^a-zA-Z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 55) || 'page';
  const fn = String(files.length + 1).padStart(2, '0') + '-' + slug + '.txt';
  fs.writeFileSync(path.join(outDir, fn), head + (text || ''));
  return fn;
}

async function get(site, url, slug) {
  const r = await fetchUrl(url);
  const text = r.status === 200 ? cleanText(r.body) : '';
  const fn = save(site.dir, url, text, r.status, site.key || site.dir, site.base || site.dir);
  console.log((r.status === 200 ? 'OK  ' : 'FAIL') + ' ' + r.status + ' w=' + words(text) + ' ' + url + ' -> ' + fn);
  return r;
}

async function collectProductsFromJson(site) {
  const handles = [];
  if (!site.productsJson) return handles;
  const r = await fetchUrl(site.productsJson);
  if (r.status !== 200) { console.log('productsJson fail ' + r.status + ' ' + site.productsJson); return handles; }
  try {
    const j = JSON.parse(r.body.replace(/^\uFEFF/, '')); // v10：剥离 UTF-8 BOM
    const prods = Array.isArray(j.products) ? j.products : [];
    const base = (site.productBase || site.base).replace(/\/+$/, '');
    for (const p of prods) {
      const title = (p.title || '').toLowerCase();
      if (site.keywords && site.keywords.length && !site.keywords.some(k => title.includes(k))) continue;
      handles.push(base + '/products/' + p.handle);
    }
  } catch (e) {
    console.log('productsJson parse fail: ' + e.message + ' head=' + r.body.slice(0, 100));
  }
  return handles;
}

async function crawlSite(site, opts) {
  const seen = new Set();
  const q = [];
  const enqueue = async (url, slug) => { if (!url || seen.has(url)) return; seen.add(url); q.push({ url, slug }); };

  for (const c of (site.collections || [])) await enqueue(c.url, c.slug);
  for (const c of (site.info || [])) await enqueue(c.url, c.slug);
  for (const u of (site.htmlCollections || [])) await enqueue(u, u.split('/').filter(Boolean).pop());

  let handles = await collectProductsFromJson(site);
  handles = [...new Set(handles)];
  let n = 0;
  for (const h of handles) {
    if (n >= site.maxProducts) break;
    await enqueue(h, h.split('/products/')[1] || h.split('/').pop());
    n++;
  }

  let done = 0, consecFail = 0, consec429 = 0;
  const t0 = Date.now();
  const maxTime = opts.maxTime || 600000;
  for (const item of q) {
    if (Date.now() - t0 >= maxTime) { console.log('-- 10 分钟硬上限，强制停止采集（已采 ' + done + ' 页）'); break; }
    if (consec429 >= 2) { console.log('-- 该站连续 429，跳过剩余页面'); break; }
    if (opts.only && opts.only.length && !opts.only.includes(item.url)) continue;
    if (opts.max && done >= opts.max) break;
    if (consecFail >= 3) { console.log('-- backoff 15s (consecutive failures)'); await sleep(15000); consecFail = 0; }
    const r = await get(site, item.url, item.slug);
    if (r.status === 429) { consec429++; console.log('-- 429，停该站 15s 后继续'); await sleep(15000); } else consec429 = 0;
    consecFail = r.status === 200 ? 0 : consecFail + 1;
    done++;
    await sleep((opts.pause || 2500) + Math.floor(Math.random() * 600));
  }
}

/** 站点配置：可按需增补（键 = 站点名）；keywords 为空数组即可，禁止内置店铺品类关键词（skill 需适配任意品类） */
const SITES = {
  example: {
    dir: 'example', base: 'https://example.com', productBase: 'https://example.com',
    productsJson: 'https://example.com/products.json?limit=250',
    maxProducts: 10, keywords: [],
    collections: [{ url: 'https://example.com/collections/all', slug: 'all' }],
    info: [{ url: 'https://example.com/pages/faq', slug: 'faq' }]
  }
};

async function main() {
  const key = process.argv[2];
  const sitesArg = process.argv.find(a => a.startsWith('--sites='));
  const sites = sitesArg ? JSON.parse(fs.readFileSync(sitesArg.split('=')[1], 'utf8')) : SITES;
  if (!sites[key]) { console.error('unknown site: ' + key + '; available: ' + Object.keys(sites).join(',')); process.exit(1); }
  const site = normalizeSite(sites[key], key);
  const opts = {};
  const m = process.argv.find(a => a.startsWith('--max=')); opts.max = m ? parseInt(m.split('=')[1], 10) : 0;
  const p = process.argv.find(a => a.startsWith('--pause=')); opts.pause = p ? parseInt(p.split('=')[1], 10) : 2500;
  const mt = process.argv.find(a => a.startsWith('--max-time=')); opts.maxTime = mt ? parseInt(mt.split('=')[1], 10) : 600000;
  const o = process.argv.find(a => a.startsWith('--only=')); opts.only = o ? o.split('=')[1].split(',').filter(Boolean) : [];
  await crawlSite(site, opts);
  console.log('done ' + key);
}

if (require.main === module) {
  main().catch(e => { console.error(e); process.exit(1); });
}

module.exports = { RESEARCH_ROOT, TRANSPORT_TEMP_ROOT, resolveResearchDir, normalizeSite, shouldUsePowerShellTransport };
