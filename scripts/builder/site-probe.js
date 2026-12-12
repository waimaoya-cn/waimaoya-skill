/* eslint-disable */
/**
 * 智能建站-候选站点探测（域名发现：可访问性 / SSL / 站点信号检测）
 * 输入：
 *   --sites="https://a.com,https://b.com"（直接探测）
 *   --candidates=temp/site-builder/cases/candidate-sites.json（读取候选清单，追加 verified 后写回）
 * 输出：temp/site-builder/cases/candidate-sites.json（每站 verified 字段）
 * 防护：SSRF（拒绝 localhost/内网 IP/非 80/443 端口）、超时、限频、错误隔离（22.txt §15）
 * 用法：
 *   node scripts/builder/site-probe.js --sites="https://a.com,https://b.com"
 *   node scripts/builder/site-probe.js --candidates=temp/site-builder/cases/candidate-sites.json
 */
const path = require('path');
const fs = require('fs');
const dns = require('dns').promises;

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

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
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return false;
    try {
      const addrs = await dns.lookup(host, { all: true });
      for (const a of addrs) if (isPrivateIp(a.address)) return true;
    } catch (_) { /* DNS 失败按主机名启发式放行 */ }
    return false;
  } catch { return true; }
}

async function httpStatus(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      method: 'GET', redirect: 'follow', signal: ctrl.signal,
      headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
    });
    // v5.1 安全加固：响应大小上限 2MB（流式读取，防内存/超时）
    const MAX_PROBE_BYTES = 2 * 1024 * 1024;
    const reader = r.body.getReader();
    const chunks = [];
    let received = 0;
    while (received < MAX_PROBE_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
    }
    try { await reader.cancel(); } catch {}
    const buf = Buffer.concat(chunks);
    return { ok: r.ok, status: r.status, finalUrl: r.url, bytes: buf.length, body: buf.toString('utf8', 0, Math.min(buf.length, 400000)) };
  } catch (e) {
    return { ok: false, status: 0, error: String(e.message || e).slice(0, 80) };
  } finally { clearTimeout(t); }
}

function siteSignals(html) {
  const text = String(html || '').toLowerCase();
  const links = [...String(html || '').matchAll(/<a[^>]*href=(?:"([^"]+)"|'([^']+)')[^>]*>/gi)].map((m) => m[1] || m[2] || '');
  const hasProducts = links.some((l) => /\/products\/|\/collections\//i.test(l)) || /\b(add to cart|buy now|shop now|price|sku)\b/i.test(text);
  const hasBlog = links.some((l) => /\/blog|\/news|\/articles/i.test(l));
  const hasInquiry = /\b(rfq|request a quote|get a quote|send inquiry|ask for price|contact us)\b/i.test(text);
  const hasContact = links.some((l) => /contact|about/i.test(l));
  const title = ((String(html || '').match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').trim().slice(0, 160);
  return { title, hasProducts, hasBlog, hasInquiry, hasContact };
}

async function probeSite(url, timeoutMs) {
  if (await isBlockedUrl(url)) {
    return { url, ok: false, verified: { status: 0, blocked: true, reason: 'SSRF/内网/非法端口' } };
  }
  const r = await httpStatus(url, timeoutMs);
  if (!r.ok) {
    return { url, ok: false, verified: { status: r.status, blocked: false, error: r.error || 'HTTP ' + r.status } };
  }
  const sig = siteSignals(r.body);
  const u = new URL(r.finalUrl);
  const robots = await httpStatus(u.origin + '/robots.txt', 8000);
  const sitemap = await httpStatus(u.origin + '/sitemap.xml', 8000);
  return {
    url, ok: true,
    verified: {
      status: r.status, finalUrl: r.finalUrl, pageKb: Math.round(r.bytes / 1024),
      ssl: u.protocol === 'https:', ...sig,
      robots: robots.ok ? 'ok' : 'none', sitemap: sitemap.ok ? 'ok' : 'none',
      probedAt: new Date().toISOString(),
    },
  };
}

async function runPool(tasks, jobs, fn) {
  const results = new Array(tasks.length).fill(null);
  let cursor = 0;
  const worker = async () => {
    while (cursor < tasks.length) {
      const i = cursor++;
      try { results[i] = await fn(tasks[i], i); } catch (e) { results[i] = { url: tasks[i].url, ok: false, error: e.message }; }
    }
  };
  const pool = [];
  for (let i = 0; i < Math.min(jobs, tasks.length); i++) pool.push(worker());
  await Promise.all(pool);
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  const sitesArg = getArg(args, 'sites', '');
  const candidatesArg = getArg(args, 'candidates', '');
  const jobs = parseInt(getArg(args, 'jobs', '6'), 10) || 6;
  const timeout = parseInt(getArg(args, 'timeout', '15000'), 10) || 15000;
  const outFile = candidatesArg || require('../base/runtime-context').tempPath('site-builder', 'cases', 'candidate-sites.json');

  let candidateList = [];
  let industry = '';
  if (candidatesArg && fs.existsSync(candidatesArg)) {
    const cj = JSON.parse(fs.readFileSync(candidatesArg, 'utf8'));
    candidateList = cj.sites || [];
    industry = cj.industry || '';
  }
  const newUrls = sitesArg.split(',').map((s) => s.trim()).filter((s) => /^https?:\/\//i.test(s));
  const targets = [];
  const seen = new Set();
  for (const u of newUrls) {
    const k = u.replace(/\/+$/, '');
    if (seen.has(k)) continue;
    seen.add(k);
    targets.push({ url: u });
  }
  for (const c of candidateList) {
    const k = String(c.url || '').replace(/\/+$/, '');
    if (seen.has(k) || (c.verified && c.verified.probedAt)) continue;
    seen.add(k);
    targets.push({ url: c.url });
  }
  if (!targets.length) {
    console.error('没有待探测站点（--sites 为空，或 --candidates 中站点均已探测）');
    process.exit(1);
  }

  const results = await runPool(targets, jobs, async ({ url }) => {
    await new Promise((r) => setTimeout(r, 300 + Math.floor(Math.random() * 300))); // 限频
    return probeSite(url, timeout);
  });
  const byKey = new Map(results.filter((r) => r).map((r) => [String(r.url).replace(/\/+$/, ''), r]));

  const final = [];
  const seenFinal = new Set();
  for (const c of candidateList) {
    const k = String(c.url || '').replace(/\/+$/, '');
    if (seenFinal.has(k)) continue;
    seenFinal.add(k);
    final.push(byKey.get(k) ? { ...c, url: byKey.get(k).url, verified: byKey.get(k).verified } : c);
  }
  for (const u of newUrls) {
    const k = u.replace(/\/+$/, '');
    if (seenFinal.has(k)) continue;
    seenFinal.add(k);
    const r = byKey.get(k);
    final.push(r ? { url: r.url, source: 'seed', note: '', verified: r.verified } : { url: u, source: 'seed', note: '' });
  }

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify({ generatedAt: new Date().toISOString(), industry, sites: final }, null, 2), 'utf8');
  const ok200 = final.filter((c) => c.verified && c.verified.status === 200).length;
  const blocked = final.filter((c) => c.verified && c.verified.blocked).length;
  console.log(JSON.stringify({ probed: results.length, ok200, blocked, total: final.length, outFile }, null, 2));
}

main().catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
