/** 统一 HTTP 传输层：TLS 校验、同源重定向、大小限制和确定性错误结构。 */

const https = require('https');
const http = require('http');
const { URL } = require('url');
const { assertPublicHttpUrl } = require('./network-policy');

const DEFAULT_JSON_LIMIT = 10 * 1024 * 1024;
const DEFAULT_DOWNLOAD_LIMIT = 50 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const SENSITIVE_HEADERS = new Set(['authorization', 'proxy-authorization', 'cookie', 'skill-access-token']);

function parseResponse(data) {
  if (!data || !data.trim()) return { parsed: false, code: -1, data: null, message: 'empty response', _error: true };
  try {
    const json = JSON.parse(data);
    return {
      parsed: true,
      code: json && json.code !== undefined ? json.code : null,
      data: json && json.data !== undefined ? json.data : json,
      message: (json && json.message) || '',
      _raw: data,
    };
  } catch (_) {
    const isHtml = /<\/?html|<!DOCTYPE|<title/i.test(data);
    return {
      parsed: false,
      code: -1,
      data: null,
      message: isHtml ? '服务端返回 HTML 异常，非 JSON 响应' : 'JSON 解析失败',
      _raw: data.substring(0, 500),
      _error: true,
    };
  }
}

function parseUrl(value) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error(`不支持的 URL 协议: ${url.protocol}`);
  return url;
}

function request({
  method = 'GET',
  url,
  headers = {},
  body = null,
  timeoutMs = 30000,
  rejectUnauthorized = true,
  followRedirect = false,
  maxRedirects = MAX_REDIRECTS,
  maxResponseBytes = DEFAULT_JSON_LIMIT,
  _redirectCount = 0,
  _origin = null,
} = {}) {
  return new Promise((resolve) => {
    let target;
    try { target = parseUrl(url); } catch (error) { return resolve({ ok: false, _error: `无效 URL: ${error.message}` }); }
    const originalOrigin = _origin || target.origin;
    if (target.origin !== originalOrigin) return resolve({ ok: false, _error: '拒绝携带凭据跨域重定向' });

    const isHttps = target.protocol === 'https:';
    const transport = isHttps ? https : http;
    const payload = body == null ? null : (typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
    const options = {
      hostname: target.hostname,
      port: target.port || (isHttps ? 443 : 80),
      path: target.pathname + target.search,
      method: String(method).toUpperCase(),
      headers: { 'Content-Type': 'application/json', ...headers },
      timeout: timeoutMs,
      rejectUnauthorized,
    };

    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const req = transport.request(options, (res) => {
      const status = Number(res.statusCode || 0);
      res.on('error', (error) => finish({ ok: false, status, _error: `响应中断: ${error.message}` }));
      res.on('aborted', () => finish({ ok: false, status, _error: '响应在接收完成前中断' }));
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume();
        if (!followRedirect) return finish({ ok: false, status, _error: '服务端返回重定向，但当前请求未允许重定向' });
        if (_redirectCount >= maxRedirects) return finish({ ok: false, status, _error: `重定向超过上限 ${maxRedirects}` });
        let next;
        try { next = new URL(res.headers.location, target); } catch (error) { return finish({ ok: false, status, _error: `无效重定向: ${error.message}` }); }
        if (next.origin !== originalOrigin) return finish({ ok: false, status, _error: '拒绝携带凭据跨域重定向' });
        return request({ method, url: next.href, headers, body, timeoutMs, rejectUnauthorized, followRedirect, maxRedirects, maxResponseBytes, _redirectCount: _redirectCount + 1, _origin: originalOrigin }).then(finish);
      }

      const declared = Number(res.headers['content-length'] || 0);
      if (declared > maxResponseBytes) {
        res.destroy();
        return finish({ ok: false, status, _error: `响应超过大小上限 ${maxResponseBytes} bytes` });
      }
      const chunks = [];
      let bytes = 0;
      res.on('data', (chunk) => {
        bytes += chunk.length;
        if (bytes > maxResponseBytes) {
          res.destroy();
          finish({ ok: false, status, _error: `响应超过大小上限 ${maxResponseBytes} bytes` });
        } else chunks.push(chunk);
      });
      res.on('end', () => {
        if (settled) return;
        const parsed = parseResponse(Buffer.concat(chunks).toString('utf8'));
        const httpOk = status >= 200 && status < 300;
        finish({ ok: httpOk && parsed.parsed, status, ...parsed, ...(httpOk ? {} : { _error: `HTTP ${status}: ${parsed.message || 'request failed'}` }) });
      });
    });
    req.on('error', (error) => finish({ ok: false, _error: `请求失败: ${error.message}` }));
    req.on('timeout', () => { req.destroy(); finish({ ok: false, _error: `请求超时 (${timeoutMs}ms)` }); });
    if (payload) req.write(payload);
    req.end();
  });
}

async function getJSON(url, headers = {}, timeoutMs = 30000) {
  const result = await request({ method: 'GET', url, headers, timeoutMs });
  return result.ok ? result : { _error: result._error || result.message, _raw: result._raw };
}

async function postJSON(url, headers = {}, body = {}, timeoutMs = 120000) {
  const result = await request({ method: 'POST', url, headers, body, timeoutMs });
  return result.ok ? result : { _error: result._error || result.message, _raw: result._raw };
}

function stripSensitiveHeaders(headers) {
  return Object.fromEntries(Object.entries(headers || {}).filter(([key]) => !SENSITIVE_HEADERS.has(key.toLowerCase())));
}

async function download(url, headers = {}, timeoutMs = 90000, options = {}) {
  const maxBytes = options.maxBytes || DEFAULT_DOWNLOAD_LIMIT;
  const maxRedirects = options.maxRedirects == null ? MAX_REDIRECTS : options.maxRedirects;
  const redirectCount = options._redirectCount || 0;
  await assertPublicHttpUrl(url, { allowPrivate: options.allowPrivate });
  return new Promise((resolve, reject) => {
    let target;
    try { target = parseUrl(url); } catch (error) { return reject(new Error(`无效 URL: ${error.message}`)); }
    const transport = target.protocol === 'https:' ? https : http;
    const req = transport.request({
      hostname: target.hostname,
      port: target.port || (target.protocol === 'https:' ? 443 : 80),
      path: target.pathname + target.search,
      method: 'GET',
      headers,
      timeout: timeoutMs,
    }, (res) => {
      const status = Number(res.statusCode || 0);
      res.on('error', reject);
      res.on('aborted', () => reject(new Error('下载响应在接收完成前中断')));
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume();
        if (redirectCount >= maxRedirects) return reject(new Error(`重定向超过上限 ${maxRedirects}`));
        let next;
        try { next = new URL(res.headers.location, target); } catch (_) { return reject(new Error('无效下载重定向')); }
        if (target.protocol === 'https:' && next.protocol !== 'https:') return reject(new Error('拒绝下载重定向降级到非 HTTPS'));
        const nextHeaders = next.origin === target.origin ? headers : stripSensitiveHeaders(headers);
        return download(next.href, nextHeaders, timeoutMs, { maxBytes, maxRedirects, allowPrivate: options.allowPrivate, _redirectCount: redirectCount + 1 }).then(resolve, reject);
      }
      if (status < 200 || status >= 300) {
        res.resume();
        return reject(new Error(`下载失败: HTTP ${status}`));
      }
      const declared = Number(res.headers['content-length'] || 0);
      if (declared > maxBytes) {
        res.destroy();
        return reject(new Error(`下载文件超过大小上限 ${maxBytes} bytes`));
      }
      const chunks = [];
      let bytes = 0;
      res.on('data', (chunk) => {
        bytes += chunk.length;
        if (bytes > maxBytes) {
          res.destroy();
          reject(new Error(`下载文件超过大小上限 ${maxBytes} bytes`));
        } else chunks.push(chunk);
      });
      res.on('end', () => {
        const value = Buffer.concat(chunks);
        if (value.length < 100) return reject(new Error('文件过小（<100B）'));
        resolve(value);
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error(`下载超时 (${timeoutMs}ms)`)); });
    req.end();
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { request, getJSON, postJSON, download, sleep, parseResponse };
