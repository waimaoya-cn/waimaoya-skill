/**
 * http-client.js — 跨平台 HTTP 客户端（统一传输层薄封装）
 *
 * v4 起统一走 scripts/base/transport.js；本文件保留旧接口（postJSON/download/sleep）兼容调用方。
 */

const transport = require('./transport');

async function postJSON(url, headers, body, timeoutMs = 120000) {
  const r = await transport.request({ method: 'POST', url, headers, body, timeoutMs });
  if (!r.ok) return { _error: r._error || r.message, _raw: r._raw };
  return r;
}

function download(url, headers = {}, timeoutMs = 90000) {
  return transport.download(url, headers, timeoutMs);
}

function sleep(ms) {
  return transport.sleep(ms);
}

module.exports = { postJSON, download, sleep };
