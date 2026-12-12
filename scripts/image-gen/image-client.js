require('../base/legacy-compat').importLegacyEnvironment();
/**
* WaiMaoYa Image Client — 通用 AI 图片生成封装
 *
 * === 职责边界 ===
 * 只管技术管道：配置读取 → Provider 路由 → 裁切 → Webp 输出
 * 具体：API 调用逻辑在各自的 Provider 文件中：
 *   - duomiapi-gpt-image-2.js
 *   - doubao-seedream-5.js
 *
 * === 用法 ===
 * const { genImage } = require('./image-client');
 * const out = await genImage({
 *   prompt: 'Elegant product showcase on a clean studio background',
 *   width: 1400, height: 900,
 * });
 *
 * === genImage() 参数 ===
 * 必需: prompt, width, height
 * API 配置（三者全传则跳过配置文件）: apiBase, apiKey, model
 * 可选: out(输出路径), quality(1-100, 默认80)
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const duomiapi = require('./duomiapi-gpt-image-2');
const doubao = require('./doubao-seedream-5');
const yunwu = require('./yunwu-gpt-image-2');

// ============================================================
// 配置读取（安全分离：敏感信息存放在外部，非敏感在 skill 内）
// ============================================================
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const imageConfigStore = require('./config-store');
const hostCapabilities = require('../base/host-capabilities');

/**
 * Detect whether the host model can generate images without an external API.
 */
function detectNativeImageSupport(opts = {}) {
  if (typeof opts.nativeImageSupported === 'boolean') {
    return { supported: opts.nativeImageSupported, source: 'options' };
  }
  const detected = hostCapabilities.detect();
  return {
    supported: detected.capabilities.image_generation,
    source: detected.source,
  };
}
function getConfig(opts = {}) {
  const resolved = imageConfigStore.getProviderConfig(opts.provider);
  const defProvider = resolved.provider;
  const p = resolved.config;
  if (!p) return { provider: defProvider, supportStatus: 'unsupported', reason: defProvider ? 'Provider "' + defProvider + '" 不存在' : '未选择 AI 生图 Provider，请先运行 node scripts/image-gen/config.js use <provider>' };

  return {
    provider: defProvider,
    model: p.model,
    apiBase: p.apiBase,
    apiKey: p.apiKey,
    defaultQuality: p.defaultQuality,
    defaultFormat: p.defaultFormat,
  };
}

function checkConfigReady(opts = {}) {
  const forceExternal = !!(opts.forceExternal || opts.provider || opts.apiKey || opts.apiBase);
  const native = forceExternal ? { supported: false, source: '' } : detectNativeImageSupport(opts);
  if (native.supported) {
    return {
      ok: true,
      config: {
        provider: 'native-model',
        model: process.env.CODEX_MODEL || 'host-model',
        native: true,
        nativeSource: native.source,
      },
    };
  }
  const cfg = getConfig();
  if (!cfg) return { ok: false, reason: '未配置 (config/image-ai-config.json)' };
  if (!cfg.provider) return { ok: false, code: 'PROVIDER_NOT_SELECTED', reason: '未选择 AI 生图 Provider，请先运行 node scripts/image-gen/config.js use <provider>', config: { provider: null } };
  if (cfg.supportStatus && cfg.supportStatus !== 'supported') {
    const code = cfg.supportStatus === 'unknown' ? 'PROVIDER_CHECK_ERROR' : 'TEXT_TO_IMAGE_UNSUPPORTED';
    const safeConfig = { ...cfg };
    delete safeConfig.apiKey;
    return { ok: false, code, reason: cfg.reason || '当前环境不支持文字生图', config: safeConfig };
  }
  if (!cfg.apiBase) return { ok: false, reason: '缺少 API 地址' };
  if (!cfg.model) return { ok: false, reason: '缺少模型名称' };
  if (!cfg.apiKey) return { ok: false, reason: `缺少 API Key (${cfg.provider}): 请通过 --key-stdin、--key-file 或 WAI_MAO_YA_IMAGE_API_KEY 设置` };
  const safeConfig = { ...cfg };
  delete safeConfig.apiKey;
  return { ok: true, config: safeConfig };
}

// ============================================================
// Provider 匹配
// ============================================================
function detectProvider(config) {
  const provider = config.provider || '';
  if (provider === 'doubao-seedream-5' || provider === 'doubao') return { name: 'doubao', label: '豆包 Seedream 5.0' };
  if (provider === 'yunwu-gpt-image-2' || provider === 'yunwu') return { name: 'yunwu', label: 'yunwu.ai GPT Image 2' };
  return { name: 'duomiapi', label: 'GPT Image 2 (duomiapi 异步)' };
}

// ============================================================
// 智能裁切 + 压缩 (Python PIL → webp)
// cover 策略：先等比缩放到覆盖目标 → 中间裁切
// ============================================================
function cropAndCompress(inputPath, outputPath, targetW, targetH, quality = 80) {
  const ext = outputPath.split('.').pop().toLowerCase();
  const saveFormat = ext === 'png' ? 'PNG' : 'WEBP';
  const saveOpts = saveFormat === 'PNG'
    ? 'optimize=True'
    : `quality=${quality}`;
  const tmpPy = outputPath.replace(/\.\w+$/, '_crop.py');
  const script = `from PIL import Image, ImageFilter
import sys
img = Image.open(r"${inputPath}").convert("RGBA")
w, h = img.size
tw, th = ${targetW}, ${targetH}

# 🚨 铁律 v4.3：只裁剪，不拉伸。目标尺寸任一边大于原图 → 图不可用。
# 原图直出 + stderr 告警，由上层弃用（禁止放大，与 scoreLocalFit 一致）
max_upscale = 1.0
scale = max(tw / w, th / h)
if scale > max_upscale:
    img.save(r"${outputPath}", "${saveFormat}", ${saveOpts})
    sys.stderr.write("insufficient dimension (needs upscale), output original; caller must discard")
    raise SystemExit(0)
if abs(scale - 1.0) > 0.02:
    nw, nh = int(round(w * scale)), int(round(h * scale))
    img = img.resize((nw, nh), Image.LANCZOS)
else:
    nw, nh = w, h

# 边缘能量裁剪：选边缘最丰富的窗口，避免切掉主体（尤其人头）
edged = img.convert("L").filter(ImageFilter.FIND_EDGES)
step = 4
gw = max(1, nw // step)
gh = max(1, nh // step)
eng = [[0] * gw for _ in range(gh)]
px = edged.load()
for gy in range(gh):
    y0 = gy * step
    y1 = min(y0 + step, nh)
    for gx in range(gw):
        x0 = gx * step
        x1 = min(x0 + step, nw)
        s = 0
        for y in range(y0, y1):
            for x in range(x0, x1):
                s += px[x, y]
        eng[gy][gx] = s
itg = [[0] * (gw + 1) for _ in range(gh + 1)]
for gy in range(gh):
    rs = 0
    for gx in range(gw):
        rs += eng[gy][gx]
        itg[gy + 1][gx + 1] = itg[gy][gx + 1] + rs
def win_sum(x0, y0, x1, y1):
    return itg[y1][x1] - itg[y0][x1] - itg[y1][x0] + itg[y0][x0]
wg = max(1, tw // step)
hg = max(1, th // step)
best = None
bestE = -1
for oy in range(0, gh - hg + 1):
    for ox in range(0, gw - wg + 1):
        e = win_sum(ox, oy, ox + wg, oy + hg)
        if e > bestE:
            bestE = e
            best = (ox, oy)
if best is None:
    left, top = (nw - tw) // 2, (nh - th) // 2
else:
    left = min(best[0] * step, nw - tw)
    top = min(best[1] * step, nh - th)
    bestScore = -1
    for dy in range(-step, step + 1):
        for dx in range(-step, step + 1):
            l2 = min(max(left + dx, 0), nw - tw)
            t2 = min(max(top + dy, 0), nh - th)
            gx1 = min(l2 // step, gw - 1)
            gy1 = min(t2 // step, gh - 1)
            gx2 = min((l2 + tw + step - 1) // step, gw)
            gy2 = min((t2 + th + step - 1) // step, gh)
            if gx2 <= gx1 or gy2 <= gy1:
                continue
            s2 = win_sum(gx1, gy1, gx2, gy2)
            if s2 > bestScore:
                bestScore = s2
                left, top = l2, t2
img = img.crop((max(0, left), max(0, top), min(nw, left + tw), min(nh, top + th)))
if img.size != (tw, th):
    img = img.resize((tw, th), Image.LANCZOS)
img.save(r"${outputPath}", "${saveFormat}", ${saveOpts})

# 🚨 压缩规范 v4.3（2026-08 用户确认）：按输出图最长边控制文件大小
#   >1600px → ≤200KB；1000~1600px → ≤100KB；<1000px → ≤100KB
#   非 webp 输出（PNG）不迭代（无损小图标场景）；webp 逐步降质直到达标
import os
def _target_bytes(w_, h_):
    longest = max(w_, h_)
    if longest > 1600:
        return 200 * 1024
    return 100 * 1024
if "${saveFormat}" == "WEBP":
    _tb = _target_bytes(tw, th)
    _q = ${quality}
    while os.path.getsize(r"${outputPath}") > _tb and _q > 25:
        _q -= 10
        img.save(r"${outputPath}", "WEBP", quality=_q)
`;
  fs.writeFileSync(tmpPy, script, 'utf8');
  try {
    const pythonCmd = (() => {
      for (const candidate of [process.env.PYTHON, 'python3', 'python'].filter(Boolean)) {
        try {
          execFileSync(candidate, ['--version'], { stdio: 'pipe', timeout: 5000, windowsHide: true });
          return candidate;
        } catch (_) {}
      }
      return '';
    })();
    if (!pythonCmd) throw new Error('Python executable not found');
    execFileSync(pythonCmd, [tmpPy], { stdio: 'pipe', timeout: 30000, windowsHide: true });
  } catch (e) {
    const _msg = (e && e.message) ? String(e.message) : String(e);
    const _pyMissing = /python|not found|ENOENT|No such file/i.test(_msg);
    console.warn('[image-client] 图片裁剪失败：' + (_pyMissing ? '未检测到 Python3/Pillow' : _msg.split('\n')[0]) + '，已输出原图。请安装 Python3+Pillow 后启用智能裁剪。');
    try { fs.copyFileSync(inputPath, outputPath); } catch (_) {}
  } finally {
    try { fs.unlinkSync(tmpPy); } catch (_) {}
  }
  return true;
}

// ============================================================
// API 配置获取（genImage / genImageBatch 共用）
// ============================================================
function resolveApiConfig(opts = {}) {
  let apiBase = opts.apiBase, apiKey = opts.apiKey, model = opts.model;
  const saved = (opts.apiBase && opts.apiKey && opts.model)
    ? { provider: opts.provider || 'yunwu-gpt-image-2', model: opts.model, apiBase: opts.apiBase, apiKey: opts.apiKey }
    : getConfig(opts);
  if (saved && saved.supportStatus && saved.supportStatus !== 'supported') {
    throw new Error('当前环境不支持文字生图：' + (saved.reason || '所选 Provider 不可用'));
  }
  if (!apiBase) apiBase = saved?.apiBase;
  if (!apiKey) apiKey = saved?.apiKey;
  if (!model) model = saved?.model;

  const missing = [];
  if (!apiBase) missing.push('apiBase');
  if (!apiKey) missing.push('apiKey');
  if (!model) missing.push('model');
  if (missing.length) {
    throw new Error(
      `缺少 API 配置: ${missing.join(', ')}。\n` +
      '请在 opts 中传入 apiBase / apiKey / model，或先运行：\n' +
      '  node scripts/image-gen/config.js use <provider>\n' +
      '  node scripts/image-gen/config.js setkey --provider=<provider> --key-file=<受限权限Key文件>'
    );
  }

  const prov = detectProvider({ provider: saved?.provider || opts.provider || 'yunwu-gpt-image-2' });
  return { apiBase, apiKey, model, prov };
}

// ============================================================
// genImage — 主函数
// ============================================================
async function genImage(opts = {}) {
  const { prompt, width, height, out, quality = 80 } = opts;
  if (!prompt) throw new Error('genImage: prompt is required');
  if (!width || !height) throw new Error('genImage: width and height are required');

  const native = detectNativeImageSupport(opts);
  if (native.supported && !(opts.forceExternal || opts.provider || opts.apiKey || opts.apiBase)) {
    const error = new Error('NATIVE_IMAGE_DELEGATION_REQUIRED: host native image generation must be delegated by the caller');
    error.code = 'NATIVE_IMAGE_DELEGATION_REQUIRED';
    throw error;
  }
  const { apiBase, apiKey, model, prov } = resolveApiConfig(opts);
  const outPath = out || require('../base/runtime-context').tempPath('images', `ai_image_${Date.now()}.webp`);

  // 调用 Provider 生成
  let genResult;
  if (prov.name === 'doubao') {
    genResult = await doubao.generate(apiBase, apiKey, prompt, width, height);
  } else if (prov.name === 'yunwu') {
    genResult = await yunwu.generate(apiBase, apiKey, prompt, width, height, model, quality);
  } else {
    genResult = await duomiapi.generate(apiBase, apiKey, prompt, width, height, quality);
  }

  // 裁切 + 压缩（PIL quality 固定 80，云服务 quality 仅用于裁剪）
  const cropQuality = typeof quality === 'number' ? quality : 80;

  // 裁切 + 压缩
  const tmpPath = outPath.replace(/\.\w+$/, '_tmp.png');
  fs.mkdirSync(path.dirname(path.resolve(tmpPath)), { recursive: true });
  fs.writeFileSync(tmpPath, genResult.buffer);
  cropAndCompress(tmpPath, outPath, width, height, cropQuality);
  try { fs.unlinkSync(tmpPath); } catch (_) {}

  return path.resolve(outPath);
}

// ============================================================
// genImageBatch — 批量生成
// ============================================================
async function genImageBatch(jobs = [], opts = {}) {
  if (!jobs.length) return [];

  const native = detectNativeImageSupport(opts);
  if (native.supported && !(opts.forceExternal || opts.provider || opts.apiKey || opts.apiBase)) {
    const error = new Error('NATIVE_IMAGE_DELEGATION_REQUIRED: host native image generation must be delegated by the caller');
    error.code = 'NATIVE_IMAGE_DELEGATION_REQUIRED';
    throw error;
  }
  const { apiBase, apiKey, model, prov } = resolveApiConfig(opts);
  const { quality = 80 } = opts;
  const cropQuality = typeof quality === 'number' ? quality : 80;

  // 调用 Provider 批量生成
  let rawResults;
  if (prov.name === 'doubao') {
    rawResults = await doubao.generateBatch(apiBase, apiKey, jobs);
  } else if (prov.name === 'yunwu') {
    rawResults = await yunwu.generateBatch(apiBase, apiKey, jobs, model, quality, 'webp');
  } else {
    rawResults = await duomiapi.generateBatch(apiBase, apiKey, jobs, quality);
  }

  // 裁切 + 保存每张结果
  const results = [];
  for (const r of rawResults) {
    if (!r) continue; // skip null/failed entries
    const j = jobs[r.index];
    if (!j) {
      results.push({ job: null, path: null, error: 'job not found' });
      continue;
    }
    if (r.buffer) {
      const outPath = j.out || require('../base/runtime-context').tempPath('images', `ai_image_${Date.now()}_${r.index}.webp`);
      const tmpPath = outPath.replace(/\.\w+$/, '_tmp.png');
      fs.mkdirSync(path.dirname(path.resolve(tmpPath)), { recursive: true });
      fs.writeFileSync(tmpPath, r.buffer);
      cropAndCompress(tmpPath, outPath, j.width, j.height, cropQuality);
      try { fs.unlinkSync(tmpPath); } catch (_) {}
      results.push({ job: j, path: path.resolve(outPath) });
    } else {
      results.push({ job: j, path: null, error: r.error });
    }
  }
  return results;
}

// ============================================================
// genImageBatchStaggered
// ============================================================
async function genImageBatchStaggered(jobs = [], opts = {}) {
  if (!jobs.length) return [];
  const native = detectNativeImageSupport(opts);
  if (native.supported && !(opts.forceExternal || opts.provider || opts.apiKey || opts.apiBase)) {
    const error = new Error('NATIVE_IMAGE_DELEGATION_REQUIRED: host native image generation must be delegated by the caller');
    error.code = 'NATIVE_IMAGE_DELEGATION_REQUIRED';
    throw error;
  }
  const { apiBase, apiKey, model, prov } = resolveApiConfig(opts);
  const { quality = 80, staggerMs = 1000 } = opts;
  const cropQuality = typeof quality === 'number' ? quality : 80;
  if (prov.name === 'yunwu') {
    const maxConcurrent = opts.maxConcurrent || yunwu.DEFAULT_MAX_CONCURRENT || 10;
    const rawResults = yunwu.generateStaggered(apiBase, apiKey, jobs, model, quality, 'webp', staggerMs, maxConcurrent);
    const results = [];
    for (const r of rawResults) {
      if (!r) continue;
      const j = jobs[r.index];
      const w = j.width, h = j.height;
      const outPath = path.join(require('os').tmpdir(), 'ai_image_' + Date.now() + '_' + r.index + '.webp');
      fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
      if (r.buffer) {
        const tmpPath = outPath.replace(/\.\w+$/, '_tmp.png');
        fs.writeFileSync(tmpPath, r.buffer);
        cropAndCompress(tmpPath, outPath, w, h, cropQuality);
        try { fs.unlinkSync(tmpPath); } catch (_) {}
        r.label = j.filename || j.label;
        r.path = path.resolve(outPath);
        results.push(r);
      } else {
        results.push({ index: r.index, buffer: null, error: r.error, label: j.filename || j.label });
      }
    }
    return results;
  }
  const rawResults = await genImageBatch(jobs, opts);
  return rawResults;
}

// ============================================================
// genImageEdit - img2img via /v1/images/edits
// ============================================================
async function genImageEdit(job, opts = {}) {
  const { apiBase, apiKey, model, prov } = resolveApiConfig(opts);
  if (prov.name !== 'yunwu') throw new Error('genImageEdit only supports yunwu provider');
  if (!job.referenceImage) throw new Error('genImageEdit requires job.referenceImage (local file path)');

  const { downloadSync } = require('../base/http-sync');
  const fs = require('fs');
  const path = require('path');
  const os = require('os');

  // If referenceImage is a URL, download to local
  let localPath = job.referenceImage;
  if (localPath.startsWith('http://') || localPath.startsWith('https://')) {
    const tmpDir = path.join(os.tmpdir(), 'yunwu_edit_' + Date.now());
    fs.mkdirSync(tmpDir, { recursive: true });
    localPath = path.join(tmpDir, path.basename(new URL(localPath).pathname) || 'ref.png');
    try {
      downloadSync(job.referenceImage, '', localPath);
    } catch (e) {
      throw new Error('Failed to download reference image: ' + e.message);
    }
  }

  if (!fs.existsSync(localPath)) throw new Error('Reference image not found: ' + localPath);

  const genResult = await yunwu.editImage(
    apiBase, apiKey, job.prompt, localPath,
    job.width, job.height, model, opts.quality, {
      background: opts.background || 'opaque',
      moderation: opts.moderation
    }
  );

  // Clean up temp download
  if (localPath !== job.referenceImage) {
    try { fs.unlinkSync(localPath); } catch (_) {}
  }

  // Crop + compress
  const outPath = job.outputPath || path.join(os.tmpdir(), 'yunwu_edit_out_' + Date.now() + '.webp');
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  const tmpPath = outPath.replace(/\.\w+$/, '_tmp.png');
  fs.writeFileSync(tmpPath, genResult.buffer);
  const cropQuality = typeof opts.quality === 'number' ? opts.quality : 80;
  cropAndCompress(tmpPath, outPath, job.width, job.height, cropQuality);
  try { fs.unlinkSync(tmpPath); } catch (_) {}

  return { job, path: path.resolve(outPath) };
}

module.exports = {
  genImage, genImageBatch, genImageBatchStaggered,
  getConfig, checkConfigReady,
  cropAndCompress, detectProvider, detectNativeImageSupport,
};
