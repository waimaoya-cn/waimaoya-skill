'use strict';
/**
 * 辅助抓取预览 HTML，不能替代真实浏览器验收。
 * 不跟随重定向，避免向其他地址转发凭证；限制总耗时和响应字节数。
 * 成功与否统一返回结果，连接中断、超量和超时均明确失败。
 */
function fetchHtml(url, timeoutMs = 15000, maxBytes = 2 * 1024 * 1024) {
  return new Promise(resolve => {
    let req, response, done = false;
    const finish = result => {
      // 多个网络事件可能接连触发，只结束一次，并在失败时释放连接资源。
      if (done) return;
      done = true; clearTimeout(timer); resolve(result);
      if (!result.ok) { if (response) response.destroy(); if (req) req.destroy(); }
    };
    // 使用总时限，避免持续收到少量数据的响应一直占用脚本。
    const timer = setTimeout(() => finish({ok:false, reason:'timeout'}), timeoutMs);
    try {
      const u = new URL(url);
      if (!['http:', 'https:'].includes(u.protocol)) return finish({ok:false, reason:'protocol'});
      req = require(u.protocol === 'https:' ? 'https' : 'http').get(u, {
        headers: {'User-Agent':'WaiMaoYa-Preview-Check'},
      }, res => {
        response = res;
        const chunks = []; let bytes = 0;
        // 按原始字节限制大小，防止大量内容不断堆积内存。
        res.on('data', chunk => {
          bytes += chunk.length;
          if (bytes > maxBytes) return finish({ok:false, reason:'too_large'});
          chunks.push(chunk);
        });
        res.on('end', () => finish({ok:res.statusCode >= 200 && res.statusCode < 300,
          html:Buffer.concat(chunks).toString('utf8'), statusCode:res.statusCode, headers:res.headers}));
        res.on('error', () => finish({ok:false, reason:'response_error'}));
        // 响应被截断时不一定触发 end，因此也检查 close，防止一直等待。
        res.on('close', () => { if (!res.complete) finish({ok:false, reason:'incomplete'}); });
      });
      req.on('error', () => finish({ok:false, reason:'request_error'}));
    } catch (_) { finish({ok:false, reason:'invalid_request'}); }
  });
}
module.exports = {fetchHtml};
