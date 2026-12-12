/**
 * 图片校验共享模块
 * - 支持的格式（用户约定）：jpg/jpeg/gif/png/webp
 * - detectImageType：按文件内容（魔数）识别，不依赖后缀
 * - verifyUrlImage：验证 URL 可达且内容是图片
 */
const https = require('https');
const http = require('http');

const SUPPORTED = ['jpg', 'jpeg', 'gif', 'png', 'webp'];

function detectImageType(buf) {
  if (!buf || buf.length < 4) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return 'jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) return 'png';
  // GIF: 47 49 46 38
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return 'gif';
  // WEBP: RIFF....WEBP
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf.length >= 12 && buf.slice(8, 12).toString('latin1') === 'WEBP') return 'webp';
  return null;
}

function isSupportedExt(name) {
  const m = /\.([A-Za-z0-9]+)$/.exec(String(name || ''));
  return m ? SUPPORTED.includes(m[1].toLowerCase()) : false;
}

function normalizeUrl(u) { return /^\/\//.test(String(u || '')) ? 'https:' + u : String(u || ''); }

function verifyUrlImage(url, timeoutMs) {
  return new Promise((resolve) => {
    const doFetch = (u, redirects) => {
      u = normalizeUrl(u);
      const mod = u.startsWith('https:') ? https : http;
      const req = mod.get(u, {
        headers: { Range: 'bytes=0-31', 'User-Agent': 'waimaoya-product-import' },
        timeout: timeoutMs || 15000,
      }, (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          if (redirects < 3) return doFetch(res.headers.location, redirects + 1);
          return resolve({ ok: false, error: '重定向过多' });
        }
        const ctype = String(res.headers['content-type'] || '');
        const chunks = [];
        let got = 0;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          const buf = Buffer.concat(chunks);
          const type = detectImageType(buf);
          if ((status === 200 || status === 206) && (ctype.startsWith('image/') || type)) {
            return resolve({ ok: true, contentType: ctype, type });
          }
          return resolve({ ok: false, error: 'URL 内容不是图片（HTTP ' + status + ', Content-Type: ' + (ctype || '未知') + '）' });
        };
        res.on('data', (c) => {
          if (got < 32) { chunks.push(c); got += c.length; }
          if (got >= 32) res.destroy();
        });
        // destroy 后不保证触发 end，用 end/close 双触发收尾，避免 Promise 永不 resolve
        res.on('end', finish);
        res.on('close', finish);
        res.on('error', () => resolve({ ok: false, error: '读取响应失败' }));
      });
      req.on('error', (e) => resolve({ ok: false, error: e.message }));
      req.on('timeout', () => { req.destroy(); resolve({ ok: false, error: '请求超时' }); });
    };
    doFetch(url, 0);
  });
}

module.exports = { SUPPORTED, detectImageType, isSupportedExt, verifyUrlImage };