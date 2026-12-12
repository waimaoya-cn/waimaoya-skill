/**
 * 豆包 doubao-seedream-5 Provider
 *
 * 完全独立的豆包 Seedream 5.0 同步生图引擎，不依赖 image-client.js。
 * 直接管理 HTTP 调用（curl），同步返回图片。
 *
 * API:
 *   generate(apiBase, apiKey, prompt, width, height) → Buffer (webp)
 */

const fs = require('fs');
const path = require('path');
const { curlPostSync, downloadSync } = require('../base/http-sync');

// ============================================================
// 配置常量
// ============================================================
const REQUEST_TIMEOUT_S = 90;  // 同步生成最长等待 90 秒

// ============================================================
// 底层：HTTP POST（跨平台）
// ============================================================
function curlPost(url, apiKey, body, timeoutS = 90) {
  return curlPostSync(url, apiKey, body, timeoutS);
}

// ============================================================
// size 映射（Seedream 5.0 规格）
// ============================================================
const SIZE_PRESETS = [
  { label: '2K', w: 2560, h: 1440 },
  { label: '3K', w: 3200, h: 1800 },
  { label: '4K', w: 3840, h: 2160 },
  { label: '1920x1920', w: 1920, h: 1920 },
  { label: '2048x2048', w: 2048, h: 2048 },
];

function selectSize(targetW, targetH) {
  // 找面积 ≥ 目标且比例最接近的预设
  const targetArea = targetW * targetH;
  const targetRatio = targetW / targetH;
  let best = SIZE_PRESETS[0], bestScore = Infinity;
  for (const s of SIZE_PRESETS) {
    if (s.w * s.h < targetArea) continue;
    const score = Math.abs(s.w / s.h - targetRatio) * 10000 + (s.w * s.h - targetArea) / 100000;
    if (score < bestScore) { bestScore = score; best = s; }
  }
  return best.label;
}

// ============================================================
// generate — 同步生成一张图片
// 返回 { buffer: Buffer, size: int }
// ============================================================
async function generate(apiBase, apiKey, prompt, width, height) {
  const url = apiBase.replace(/\/+$/, '') + '/api/v3/images/generations';
  const size = selectSize(width, height);
  const body = JSON.stringify({
    model: 'doubao-seedream-5-0-260128',
    prompt,
    n: 1,
    size,
    response_format: 'b64_json',
  });

  const result = curlPost(url, apiKey, body, REQUEST_TIMEOUT_S);

  if (result._error) throw new Error(`豆包 generate: ${result._error}`);
  if (result.error) throw new Error(`豆包 generate: ${result.error.message || JSON.stringify(result.error)}`);

  // 优先 b64_json
  const b64 = result.data?.[0]?.b64_json;
  if (b64) return { buffer: Buffer.from(b64, 'base64'), size: b64.length };

  // fallback: url
  const imageUrl = result.data?.[0]?.url;
  if (imageUrl) {
    const dl = path.join(require('os').tmpdir(), `_db_dl_${Date.now()}_${Math.random().toString(36).slice(2,6)}.png`);
    try {
      downloadSync(imageUrl, '', dl, 60);
      const buf = fs.readFileSync(dl);
      return { buffer: buf, size: buf.length };
    } finally {
      try { fs.unlinkSync(dl); } catch (_) {}
    }
  }

  throw new Error('豆包 generate: no image data in response');
}

/**
 * generateBatch — 逐张生成（豆包是同步 API，不支持真正的异步批量）
 * 串行逐张调用 generate()
 */
async function generateBatch(apiBase, apiKey, jobs) {
  const results = [];
  for (let i = 0; i < jobs.length; i++) {
    const j = jobs[i];
    try {
      const { buffer } = await generate(apiBase, apiKey, j.prompt, j.width, j.height);
      results.push({ index: i, buffer, size: buffer.length });
    } catch (e) {
      results.push({ index: i, buffer: null, error: e.message });
    }
  }
  return results;
}

module.exports = {
  generate, generateBatch, selectSize, SIZE_PRESETS,
};
