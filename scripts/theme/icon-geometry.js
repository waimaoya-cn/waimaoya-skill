/**
 * 图标质量检测：识别"自生成几何占位图标"（纯色 + 单连通块 + 无镂空 + 高填充率）
 *
 * 判别特征（decorate-images 旧 selfGenIcon 产物：圆/圆角矩形/菱形/三角/六边形）：
 *   - 非透明像素颜色种类 ≤ 2（纯色）
 *   - 不透明像素仅 1 个 4-连通块
 *   - 无被包围的透明空洞
 *   - 包围盒内填充率 ≥ 0.6
 *
 * Iconify 图标通常为描边多组件或含镂空 → 不会被误判；AI/真实图片颜色丰富 → 不会误判。
 * 支持格式：PNG（内置解码）；WebP（Python + Pillow 探针 icon-geometry-probe.py）。
 * Python/Pillow 不可用或解析失败时返回 null（跳过，不阻断）。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const zlib = require('zlib');

const PROBE_SCRIPT = path.join(__dirname, 'icon-geometry-probe.py');
let _pyBin = null;

/**
 * 探测可用的现代 Python（>=3.8，Pillow）。
 * 优先级: PYTHON 环境变量 -> codex 捆绑 runtime -> python3 -> python
 */
function resolvePython() {
  if (_pyBin) return _pyBin;
  const candidates = [
    process.env.PYTHON_BIN || process.env.PYTHON,
    'python3',
    'python',
  ].filter(Boolean);
  for (const cand of candidates) {
    try {
      const v = execFileSync(cand, ['--version'], { windowsHide: true, encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      const m = v.match(/(\d+)\.(\d+)/);
      const major = m ? parseInt(m[1], 10) : 0;
      const minor = m ? parseInt(m[2], 10) : 0;
      if (major > 3 || (major === 3 && minor >= 8)) {
        _pyBin = cand;
        return cand;
      }
    } catch (_) { /* 尝试下一个 */ }
  }
  _pyBin = process.env.PYTHON || 'python';
  return _pyBin;
}

function decodePng(buf) {
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  let width = 0, height = 0, bitDepth = 0, colorType = 0;
  const idat = [];
  let pos = 8;
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.slice(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }
  if (!width || !height || !idat.length) return null;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  return { width, height, bitDepth, colorType, raw };
}

function samplePixels(png) {
  const { width, height, bitDepth, colorType, raw } = png;
  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6 && colorType !== 0 && colorType !== 4)) return null;
  const ch = colorType === 2 ? 3 : colorType === 6 ? 4 : colorType === 0 ? 1 : 2;
  const stride = width * ch;
  const out = [];
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1) + 1;
    for (let x = 0; x < width; x++) {
      const off = rowStart + x * ch;
      const hasAlpha = ch === 4 || ch === 2;
      const alpha = hasAlpha ? raw[off + ch - 1] : 255;
      if (alpha < 16) { out.push(0); continue; }
      const r = raw[off];
      const g = raw[off + 1];
      const b = ch >= 3 ? raw[off + 2] : raw[off];
      const q = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      out.push(q + 1);
    }
  }
  return { width, height, mask: out };
}

function analyze(buf) {
  const png = decodePng(buf);
  if (!png) return null;
  const sp = samplePixels(png);
  if (!sp) return null;
  const { width, height, mask } = sp;
  const n = width * height;
  const colors = new Set();
  let opaque = 0, minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = mask[y * width + x];
      if (v !== 0) {
        colors.add(v);
        opaque++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (opaque === 0) {
    return { width, height, opaqueRatio: 0, bboxFilledRatio: 0, distinctColors: 0, componentCount: 0, holeCount: 0, geometric: false };
  }

  const visited = new Uint8Array(n);
  const idx = (x, y) => y * width + x;
  let componentCount = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = idx(x, y);
      if (mask[i] === 0 || visited[i]) continue;
      componentCount++;
      const q = [i];
      visited[i] = 1;
      while (q.length) {
        const cur = q.pop();
        const cx = cur % width, cy = (cur / width) | 0;
        const nb = [
          cx > 0 ? cur - 1 : -1,
          cx < width - 1 ? cur + 1 : -1,
          cy > 0 ? cur - width : -1,
          cy < height - 1 ? cur + width : -1,
        ];
        for (const nx of nb) {
          if (nx >= 0 && !visited[nx] && mask[nx] !== 0) { visited[nx] = 1; q.push(nx); }
        }
      }
    }
  }

  const holeVisited = new Uint8Array(n);
  const q = [];
  for (let x = 0; x < width; x++) {
    for (const y of [0, height - 1]) {
      const i = idx(x, y);
      if (mask[i] === 0 && !holeVisited[i]) { holeVisited[i] = 1; q.push(i); }
    }
  }
  for (let y = 0; y < height; y++) {
    for (const x of [0, width - 1]) {
      const i = idx(x, y);
      if (mask[i] === 0 && !holeVisited[i]) { holeVisited[i] = 1; q.push(i); }
    }
  }
  while (q.length) {
    const cur = q.pop();
    const cx = cur % width, cy = (cur / width) | 0;
    const nb = [
      cx > 0 ? cur - 1 : -1,
      cx < width - 1 ? cur + 1 : -1,
      cy > 0 ? cur - width : -1,
      cy < height - 1 ? cur + width : -1,
    ];
    for (const nx of nb) {
      if (nx >= 0 && !holeVisited[nx] && mask[nx] === 0) { holeVisited[nx] = 1; q.push(nx); }
    }
  }
  let holeCount = 0;
  for (let i = 0; i < n; i++) {
    if (mask[i] === 0 && !holeVisited[i]) {
      holeCount++;
      const q2 = [i];
      holeVisited[i] = 1;
      while (q2.length) {
        const cur = q2.pop();
        const cx = cur % width, cy = (cur / width) | 0;
        const nb = [
          cx > 0 ? cur - 1 : -1,
          cx < width - 1 ? cur + 1 : -1,
          cy > 0 ? cur - width : -1,
          cy < height - 1 ? cur + width : -1,
        ];
        for (const nx of nb) {
          if (nx >= 0 && !holeVisited[nx] && mask[nx] === 0) { holeVisited[nx] = 1; q2.push(nx); }
        }
      }
    }
  }

  const bboxW = maxX - minX + 1;
  const bboxH = maxY - minY + 1;
  const bboxFilledRatio = opaque / (bboxW * bboxH);
  const opaqueRatio = opaque / n;
  const distinctColors = colors.size;
  const geometric =
    distinctColors <= 2 &&
    componentCount === 1 &&
    holeCount === 0 &&
    bboxFilledRatio >= 0.6;

  return { width, height, opaqueRatio, bboxFilledRatio, distinctColors, componentCount, holeCount, geometric };
}

/**
 * 分析图片文件：.png 内置解码；.webp 走 Python+Pillow 探针；其他返回 null。
 * 返回结构含 width/height（便于 ≤210 判定）。
 */
function analyzeFile(filePath) {
  const ext = path.extname(filePath || '').toLowerCase();
  if (ext === '.png') {
    try {
      return analyze(fs.readFileSync(filePath));
    } catch (_) { return null; }
  }
  if (ext === '.webp') {
    try {
      const py = resolvePython();
      const out = execFileSync(py, [PROBE_SCRIPT, filePath], {
        windowsHide: true, encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'ignore'],
      });
      const line = out.trim().split(/\r?\n/).pop();
      return JSON.parse(line);
    } catch (_) { return null; }
  }
  return null;
}

module.exports = { analyze, analyzeFile, decodePng };
