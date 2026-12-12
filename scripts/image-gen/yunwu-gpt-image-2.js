/**
 * yunwu-gpt-image-2 Provider
 * Uses shell-free child_process.spawn for concurrency.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { curlPostSync, downloadSync } = require('../base/http-sync');
const { sleep } = require('../base/http-client');
const runtime = require('../base/runtime-context');
const workerTemp = () => runtime.ensurePrivateDir(runtime.tempPath('image-provider-workers'));

function syncSleep(ms) {
  if (ms <= 0) return;
  try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch (_) {}
}

const REQUEST_TIMEOUT_S = 300;
const DOWNLOAD_TIMEOUT_S = 90;
const CONCURRENCY = 6;
// Generation may be billable even when its response/download fails. Retry only by a new user-authorized run.
const MAX_RETRIES = 0;
const DEFAULT_MAX_CONCURRENT = 10;
const DEFAULT_STAGGER_MS = 1000;
const TOTAL_TIMEOUT_MS = (MAX_RETRIES + 1) * REQUEST_TIMEOUT_S * 1000 + DOWNLOAD_TIMEOUT_S * 1000 + 60000;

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
    if (s.w >= targetW && s.h >= targetH && s.w * s.h < bestArea) {
      best = s; bestArea = s.w * s.h;
    }
  }
  return best ? best.label : '2048x2048';
}

function curlPost(url, apiKey, body, timeoutS = REQUEST_TIMEOUT_S) {
  return curlPostSync(url, apiKey, body, timeoutS);
}

function downloadImage(imageUrl, apiKey) {
  const outFile = path.join(require('os').tmpdir(), '_yw_img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6) + '.png');
  try { return downloadSync(imageUrl, apiKey, outFile, DOWNLOAD_TIMEOUT_S); }
  finally { try { fs.unlinkSync(outFile); } catch (_) {} }
}

function generate(apiBase, apiKey, prompt, width, height, model, quality, format) {
  const m = model || 'gpt-image-2';
  let q = (typeof quality === 'string') ? quality : null;
  if (!q) q = 'medium';
  const sizeLabel = selectSize(width, height);
  const url = apiBase.replace(/\/+$/, '') + '/v1/images/generations';
  let lastError = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const body = JSON.stringify({ model: m, prompt, n: 1, size: sizeLabel, quality: q });
      const result = curlPost(url, apiKey, body, REQUEST_TIMEOUT_S);
      if (result._error) throw new Error(result._error);
      if (result.error) throw new Error(result.error.message || JSON.stringify(result.error));
      const b64 = result.data?.[0]?.b64_json;
      if (b64) return { buffer: Buffer.from(b64, 'base64'), size: Buffer.byteLength(b64, 'base64') };
      const imageUrl = result.data?.[0]?.url;
      if (imageUrl) { const buffer = downloadImage(imageUrl, apiKey); return { buffer, size: buffer.length }; }
      throw new Error('no image data in response');
    } catch (e) {
      lastError = e;
      if (attempt < MAX_RETRIES) console.log('   yunwu retry (' + (attempt + 1) + '/' + MAX_RETRIES + '): ' + e.message.slice(0, 80));
    }
  }
  throw lastError;
}

function generateBatch(apiBase, apiKey, jobs, model, quality, format) {
  const m = model || 'gpt-image-2';
  let q = (typeof quality === 'string') ? quality : null;
  if (!q) q = 'medium';
  const results = new Array(jobs.length).fill(null);
  const workerScript = path.join(__dirname, '_yunwu_worker2.js');
  for (let offset = 0; offset < jobs.length; offset += CONCURRENCY) {
    const batch = jobs.slice(offset, offset + CONCURRENCY);
    console.log('   [yunwu] batch ' + (Math.floor(offset / CONCURRENCY) + 1) + '/' + Math.ceil(jobs.length / CONCURRENCY) + ' (' + batch.length + ' images)...');
    const tasks = batch.map((j, bi) => {
      const realIdx = offset + bi;
      const paramsFile = path.join(workerTemp(), '_ywbp_' + require('crypto').randomUUID() + '.json');
      const outFile = path.join(require('os').tmpdir(), '_ywbo_' + Date.now() + '_' + realIdx + '.png');
      runtime.atomicWriteFile(paramsFile, JSON.stringify({
        apiBase, apiKey, prompt: j.prompt, width: j.width, height: j.height,
        model: m, quality: q, retries: MAX_RETRIES, timeout: REQUEST_TIMEOUT_S,
        downloadTimeout: DOWNLOAD_TIMEOUT_S, availableSizes: AVAILABLE_SIZES
      }), 'utf8');
      return { idx: realIdx, paramsFile, outFile };
    });
    tasks.forEach(t => {
      const child = spawn(process.execPath, [workerScript, t.paramsFile, t.outFile], { detached: true, stdio: 'ignore', windowsHide: true });
      child.on('error', () => {});
      child.unref();
    });
    const startTime = Date.now();
    let remaining = tasks.length;
    while (remaining > 0) {
      if (Date.now() - startTime > TOTAL_TIMEOUT_MS) {
        const pending = tasks.filter(t => results[t.idx] === null);
        console.log('   timeout: ' + pending.length + ' pending');
        pending.forEach(t => { results[t.idx] = { index: t.idx, buffer: null, error: 'timeout' }; });
        break;
      }
      for (const t of tasks) {
        if (results[t.idx] !== null) continue;
        try {
          if (fs.existsSync(t.outFile) && fs.statSync(t.outFile).size > 100) {
            results[t.idx] = { index: t.idx, buffer: fs.readFileSync(t.outFile), size: fs.statSync(t.outFile).size };
            remaining--;
          }
          const errF = t.outFile + '.err';
          if (fs.existsSync(errF)) {
            results[t.idx] = { index: t.idx, buffer: null, error: fs.readFileSync(errF, 'utf8').trim().slice(0, 200) };
            try { fs.unlinkSync(errF); } catch (_) {}
            remaining--;
          }
        } catch (_) {}
      }
      if (remaining > 0) syncSleep(2000);
    }
    tasks.forEach(t => {
      try { fs.unlinkSync(t.paramsFile); } catch (_) {}
      try { fs.unlinkSync(t.outFile); } catch (_) {}
    });
  }
  return results.filter(r => r !== null);
}

function _runSingleStaggeredBatch(apiBase, apiKey, jobs, model, quality, baseIndex, workerScript, staggerMs) {
  const m = model || 'gpt-image-2';
  let q = (typeof quality === 'string') ? quality : null;
  if (!q) q = 'medium';
  const timestamp = Date.now();
  const results = new Array(jobs.length).fill(null);
  const tasks = jobs.map((j, i) => {
    const paramsFile = path.join(workerTemp(), '_ywsp_' + require('crypto').randomUUID() + '.json');
    const outFile = path.join(require('os').tmpdir(), '_ywso_' + timestamp + '_' + (baseIndex + i) + '.png');
    runtime.atomicWriteFile(paramsFile, JSON.stringify({
      apiBase, apiKey, prompt: j.prompt, width: j.width, height: j.height,
      model: m, quality: q, retries: MAX_RETRIES, timeout: REQUEST_TIMEOUT_S,
      downloadTimeout: DOWNLOAD_TIMEOUT_S, availableSizes: AVAILABLE_SIZES
    }), 'utf8');
    return { idx: i, paramsFile, outFile };
  });
  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];
    try {
      const child = spawn(process.execPath, [workerScript, t.paramsFile, t.outFile], { detached: true, stdio: 'ignore', windowsHide: true });
      child.on('error', () => {});
      child.unref();
    } catch (e) { results[i] = { index: i, buffer: null, error: 'launch failed: ' + e.message.slice(0, 80) }; continue; }
    if (i < tasks.length - 1) syncSleep(staggerMs);
  }
  const pollStart = Date.now();
  let remaining = tasks.filter(t => results[t.idx] === null).length;
  let lastReport = 0;
  while (remaining > 0) {
    if (Date.now() - pollStart > TOTAL_TIMEOUT_MS) {
      const pending = tasks.filter(t => results[t.idx] === null);
      console.log('   timeout: ' + pending.length + ' pending');
      pending.forEach(t => { results[t.idx] = { index: t.idx, buffer: null, error: 'timeout' }; });
      break;
    }
    for (const t of tasks) {
      if (results[t.idx] !== null) continue;
      try {
        if (fs.existsSync(t.outFile) && fs.statSync(t.outFile).size > 100) {
          results[t.idx] = { index: t.idx, buffer: fs.readFileSync(t.outFile), size: fs.statSync(t.outFile).size };
          remaining--;
        }
        const errF = t.outFile + '.err';
        if (fs.existsSync(errF)) {
          results[t.idx] = { index: t.idx, buffer: null, error: fs.readFileSync(errF, 'utf8').trim().slice(0, 200) };
          try { fs.unlinkSync(errF); } catch (_) {}
          remaining--;
        }
      } catch (_) {}
    }
    if (remaining > 0) {
      const completed = tasks.length - remaining;
      if (completed > lastReport && completed % 3 === 0) {
        console.log('   completed ' + completed + '/' + tasks.length + ', remaining ' + remaining + '...');
        lastReport = completed;
      }
      syncSleep(2000);
    }
  }
  tasks.forEach(t => {
    try { fs.unlinkSync(t.paramsFile); } catch (_) {}
    try { fs.unlinkSync(t.outFile); } catch (_) {}
  });
  return results.map((r, i) => r !== null ? { ...r, index: baseIndex + i } : null).filter(r => r !== null);
}

function generateStaggered(apiBase, apiKey, jobs, model, quality, format, staggerMs = DEFAULT_STAGGER_MS, maxConcurrent = DEFAULT_MAX_CONCURRENT) {
  const workerScript = path.join(__dirname, '_yunwu_worker2.js');
  if (jobs.length > maxConcurrent) {
    const totalBatches = Math.ceil(jobs.length / maxConcurrent);
    console.log('   [yunwu] ' + jobs.length + ' images -> ' + totalBatches + ' batches (max ' + maxConcurrent + ' concurrent, ' + staggerMs + 'ms stagger)');
    const allResults = [];
    for (let b = 0; b < totalBatches; b++) {
      const batchStart = b * maxConcurrent;
      const batchJobs = jobs.slice(batchStart, batchStart + maxConcurrent);
      const label = totalBatches > 1 ? ' batch ' + (b + 1) + '/' + totalBatches : '';
      console.log('   [yunwu] starting' + label + ' ' + batchJobs.length + ' images...');
      const batchResults = _runSingleStaggeredBatch(apiBase, apiKey, batchJobs, model, quality, batchStart, workerScript, staggerMs);
      allResults.push(...batchResults);
    }
    const successCount = allResults.filter(r => r && r.buffer).length;
    const failCount = allResults.filter(r => r && !r.buffer).length;
    console.log('   [yunwu] done: ' + successCount + ' success, ' + failCount + ' failed');
    return allResults;
  }
  console.log('   [yunwu] starting ' + jobs.length + ' images (' + staggerMs + 'ms stagger)...');
  const batchResults = _runSingleStaggeredBatch(apiBase, apiKey, jobs, model, quality, 0, workerScript, staggerMs);
  const successCount = batchResults.filter(r => r && r.buffer).length;
  const failCount = batchResults.filter(r => r && !r.buffer).length;
  console.log('   [yunwu] done: ' + successCount + ' success, ' + failCount + ' failed');
  return batchResults;
}

module.exports = { generate, generateBatch, generateStaggered, selectSize, AVAILABLE_SIZES, CONCURRENCY, MAX_RETRIES, REQUEST_TIMEOUT_S, DEFAULT_MAX_CONCURRENT, DEFAULT_STAGGER_MS };
