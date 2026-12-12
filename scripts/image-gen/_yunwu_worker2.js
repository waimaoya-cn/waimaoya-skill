/**
 * _yunwu_worker2.js — single-image generator (cross-platform)
 * Uses http-sync.js for HTTP calls, no shell curl dependency.
 * Launched by yunwu-gpt-image-2.js generateStaggered concurrently.
 */
const fs = require('fs');
const path = require('path');
const { curlPostSync, downloadSync } = require('../base/http-sync');

const paramsFile = process.argv[2];
const outFile = process.argv[3];
const errFile = outFile + '.err';

try {
  const p = JSON.parse(fs.readFileSync(paramsFile, 'utf8'));
  const { apiBase, apiKey, prompt, width, height, model, quality,
    retries, timeout, downloadTimeout, availableSizes } = p;

  function selectSize(targetW, targetH) {
    let best = null, bestArea = Infinity;
    for (const s of availableSizes) {
      if (s.w >= targetW && s.h >= targetH && s.w * s.h < bestArea) {
        best = s; bestArea = s.w * s.h;
      }
    }
    return best ? best.label : '2048x2048';
  }

  const sizeLabel = selectSize(width, height);
  const url = apiBase.replace(/\/+$/, '') + '/v1/images/generations';
  const body = JSON.stringify({ model, prompt, n: 1, size: sizeLabel, quality });

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const result = curlPostSync(url, apiKey, body, timeout);
      if (result.error) throw new Error(result.error.message || JSON.stringify(result.error));
      const b64 = result.data?.[0]?.b64_json;
      if (b64) { fs.writeFileSync(outFile, Buffer.from(b64, 'base64')); process.exit(0); }
      const imageUrl = result.data?.[0]?.url;
      if (imageUrl) {
        const tmpFile = path.join(require('os').tmpdir(), '_yww2_' + Date.now() + '.png');
        try {
          downloadSync(imageUrl, apiKey, tmpFile, downloadTimeout);
          fs.copyFileSync(tmpFile, outFile);
          try { fs.unlinkSync(tmpFile); } catch (_) {}
          process.exit(0);
        } finally { try { fs.unlinkSync(tmpFile); } catch (_) {} }
      }
      throw new Error('no image data in response');
    } catch (e) {
      if (attempt < retries) continue;
      fs.writeFileSync(errFile, e.message, 'utf8');
      process.exit(1);
    }
  }
} catch (e) {
  try { fs.writeFileSync(errFile, e.message, 'utf8'); } catch (_) {}
  process.exit(1);
}
