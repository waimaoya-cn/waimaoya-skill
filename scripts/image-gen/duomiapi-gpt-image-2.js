/**
 * duomiapi gpt-image-2 Provider（跨平台版）
 *
 * 使用 http-sync.js 发起 HTTP 调用，不依赖系统 curl。
 * 跨平台 sleep 使用 Atomics.wait，不启动 shell。
 */

const fs = require('fs');
const path = require('path');
const { execNodeSync } = require('../base/process-runner');
const { curlPostSync, downloadSync } = require('../base/http-sync');

// ============================================================
// 配置常量
// ============================================================
const POLL_INTERVAL_MS = 10000;
const POLL_TIMEOUT_MS  = 200000;
const CREATE_TIMEOUT_S = 60;
const QUERY_TIMEOUT_S  = 30;
const DOWNLOAD_TIMEOUT_S = 90;

// ============================================================
// 底层：HTTP 调用（跨平台，使用 Node https 临时脚本文件）
// ============================================================
function curlGet(url, apiKey, timeoutS = 30) {
  return require('../base/http-sync').curlGetSync(url, apiKey, timeoutS);
}

function curlPost(url, apiKey, body, timeoutS = 60) {
  return curlPostSync(url, apiKey, body, timeoutS);
}

/**
 * 跨平台同步 sleep（毫秒）
 */
function syncSleep(ms) {
  if (ms <= 0) return;
  try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
  catch (_) {}
}

// ============================================================
// 步骤 1：创建异步任务
// ============================================================
function createTask(apiBase, apiKey, prompt, sizeLabel, quality = 'medium') {
  const url = apiBase.replace(/\/+$/, '') + '/v1/images/generations?async=true';
  const body = JSON.stringify({ model: 'gpt-image-2', prompt, size: sizeLabel, quality });
  const result = curlPost(url, apiKey, body, CREATE_TIMEOUT_S);

  if (result._error) throw new Error(`duomiapi createTask: ${result._error}`);
  if (result.error) throw new Error(`duomiapi createTask: ${result.error.message || JSON.stringify(result.error)}`);
  if (!result.id) throw new Error('duomiapi createTask: no task id in response');

  return result.id;
}

// ============================================================
// 步骤 2：轮询任务状态
// ============================================================
function pollTask(apiBase, apiKey, taskId) {
  const base = apiBase.replace(/\/+$/, '');
  const url = `${base}/v1/tasks/${taskId}`;
  const startTime = Date.now();

  while (true) {
    const result = curlGet(url, apiKey, QUERY_TIMEOUT_S);

    if (result._error) throw new Error(`duomiapi pollTask: ${result._error}`);
    if (result.error) throw new Error(`duomiapi pollTask: ${result.error.message || JSON.stringify(result.error)}`);

    const state = result.state || '';
    if (state === 'succeeded') return result;
    if (state === 'failed' || state === 'error' || state === 'cancelled') {
      throw new Error(`duomiapi pollTask: task ${state}`);
    }

    if (Date.now() - startTime > POLL_TIMEOUT_MS) {
      throw new Error(`duomiapi pollTask: timeout after ${POLL_TIMEOUT_MS / 1000}s`);
    }

    syncSleep(POLL_INTERVAL_MS);
  }
}

// ============================================================
// 步骤 3：下载图片
// ============================================================
function downloadImage(imageUrl, apiKey) {
  const outFile = path.join(require('os').tmpdir(),
    `_dm_img_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.png`);
  try {
    return downloadSync(imageUrl, apiKey, outFile, DOWNLOAD_TIMEOUT_S);
  } finally {
    try { fs.unlinkSync(outFile); } catch (_) {}
  }
}

// ============================================================
// 可用的图片尺寸
// ============================================================
const AVAILABLE_SIZES = [
  { label: '1024x1024', w: 1024, h: 1024 },
  { label: '1536x1024', w: 1536, h: 1024 },
  { label: '1024x1536', w: 1024, h: 1536 },
  { label: '2048x2048', w: 2048, h: 2048 },
  { label: '2048x1152', w: 2048, h: 1152 },
];

function selectSize(targetW, targetH) {
  let best = null, bestArea = Infinity;
  for (const s of AVAILABLE_SIZES) {
    if (s.w >= targetW && s.h >= targetH) {
      if (s.w * s.h < bestArea) { best = s; bestArea = s.w * s.h; }
    }
  }
  return best ? best.label : '2048x2048';
}

// ============================================================
// generate — 单张生图
// ============================================================
function generate(apiBase, apiKey, prompt, width, height, quality = 'medium') {
  const sizeLabel = selectSize(width, height);
  const taskId = createTask(apiBase, apiKey, prompt, sizeLabel, quality);
  const taskResult = pollTask(apiBase, apiKey, taskId);

  const images = taskResult.images || taskResult.data || [];
  if (!images.length) throw new Error('duomiapi generate: no images in completed task');

  const img = images[0];
  const imageUrl = img.url;
  if (!imageUrl) throw new Error('duomiapi generate: no image url');

  const buffer = downloadImage(imageUrl, apiKey);
  return { buffer, size: buffer.length };
}

// ============================================================
// generateBatch — 批量生图（逐个创建+轮询）
// ============================================================
async function generateBatch(apiBase, apiKey, jobs, quality = 'medium') {
  const results = [];
  for (let i = 0; i < jobs.length; i++) {
    const j = jobs[i];
    try {
      const result = generate(apiBase, apiKey, j.prompt, j.width, j.height, quality);
      results.push({ index: i, buffer: result.buffer, size: result.size });
    } catch (e) {
      results.push({ index: i, buffer: null, error: e.message });
    }
    // 间隔以避免速率限制
    if (i < jobs.length - 1) {
      syncSleep(2000);
    }
  }
  return results;
}

module.exports = { generate, generateBatch, selectSize, AVAILABLE_SIZES };
