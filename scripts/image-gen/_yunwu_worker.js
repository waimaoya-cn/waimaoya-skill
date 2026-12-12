/**
 * _yunwu_worker.js — 子进程执行单张生图（跨平台版）
 *
 * 由 yunwu-gpt-image-2.js 的 generateBatch 并发启动。
 * 使用 Node.js 内置 https 模块发起 API 调用，不依赖系统 curl。
 *
 * 用法: node _yunwu_worker.js <paramsFile.json> <outputFile.png>
 */
const fs = require('fs');
const path = require('path');
const { curlPostSync, downloadSync } = require('../base/http-sync');

const paramsFile = process.argv[2];
const outFile = process.argv[3];
const errFile = outFile.replace(/\.\w+$/, '.err');

try {
  const params = JSON.parse(fs.readFileSync(paramsFile, 'utf8'));
  const { apiBase, apiKey, prompt, width, height, model, quality, format,
    retries, timeout, downloadTimeout, availableSizes } = params;
  const q = (typeof quality === 'string') ? quality : 'low';

  function selectSize(targetW, targetH) {
    let best = null, bestArea = Infinity;
    for (const s of availableSizes) {
      if (s.w >= targetW && s.h >= targetH) {
        if (s.w * s.h < bestArea) { best = s; bestArea = s.w * s.h; }
      }
    }
    return best ? best.label : '2048x2048';
  }

  const sizeLabel = selectSize(width, height);
  const url = apiBase.replace(/\/+$/, '') + '/v1/images/generations';

  let lastError = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const body = JSON.stringify({ model, prompt, n: 1, size: sizeLabel, quality: q });
      const result = curlPostSync(url, apiKey, body, timeout);

      if (result._error) throw new Error(result._error);
      if (result.error) throw new Error(result.error.message || JSON.stringify(result.error));

      const b64 = result.data?.[0]?.b64_json;
      if (b64) { fs.writeFileSync(outFile, Buffer.from(b64, 'base64')); process.exit(0); }
      const imageUrl = result.data?.[0]?.url;
      if (imageUrl) {
        const tmp = path.join(require('os').tmpdir(), `_yw_dl_${process.pid}_${Date.now()}.png`);
        try {
          downloadSync(imageUrl, apiKey, tmp, downloadTimeout);
          fs.copyFileSync(tmp, outFile);
        } finally { try { fs.unlinkSync(tmp); } catch (_) {} }
        process.exit(0);
      }
      throw new Error('no image data');
    } catch (e) {
      lastError = e;
      if (attempt < retries) {
        try { fs.writeFileSync(errFile, `retry ${attempt+1}: ${e.message}`); } catch (_) {}
      }
    }
  }
  fs.writeFileSync(errFile, lastError?.message || 'unknown error');
  process.exit(1);
} catch (e) {
  try { fs.writeFileSync(errFile, e.message || 'worker error'); } catch (_) {}
  process.exit(1);
}
