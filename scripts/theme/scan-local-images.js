/**
 * scan-local-images.js — 递归扫描本地图片文件夹
 *
 * 用途: 模版装修时,如果用户指定了本地图片文件夹,扫描其中所有可用图片,
 * 输出 JSON 数组,供 Agent 或 decorate-images.js 匹配使用。
 *
 * 用法:
 *   node scripts/theme/scan-local-images.js <folder_path>
 *   node scripts/theme/scan-local-images.js <folder_path> --min-width=400
 *
 * 输出 JSON 到 stdout:
 *   [{path, width, height, format, sizeKb}]
 */

const fs = require('fs');
const path = require('path');

// ─── 支持的图片格式 ───
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

// ─── 读取图片维度(按魔数判断,不依赖扩展名) ───
function readImageSize(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(64);
    fs.readSync(fd, buf, 0, 64, 0);
    fs.closeSync(fd);

    // PNG
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    // JPEG — 需要足够大的缓冲区(可能有大型ICC Profile)
    if (buf[0] === 0xFF && buf[1] === 0xD8) {
      const readJpegDims = (b, limit) => {
        let i = 2;
        while (i < limit) {
          if (b[i] !== 0xFF) { i++; continue; }
          if (b[i + 1] === 0x00) { i += 2; continue; }
          if (b[i + 1] === 0xC0 || b[i + 1] === 0xC2) {
            return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
          }
          if (b[i + 1] === 0xD9 || b[i + 1] === 0xDA) break;
          const segLen = b.readUInt16BE(i + 2);
          if (segLen < 2) break;
          i += 2 + segLen;
        }
        return null;
      };
      let result = readJpegDims(buf, Math.min(buf.length - 9, 8192));
      if (!result) {
        const bigBuf = Buffer.alloc(8192);
        try {
          const bigFd = fs.openSync(filePath, 'r');
          fs.readSync(bigFd, bigBuf, 0, 8192, 0);
          fs.closeSync(bigFd);
          result = readJpegDims(bigBuf, 8192 - 9);
        } catch { return null; }
      }
      return result;
    }
    // WebP
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      if (buf.length < 30) return null;
      if (buf.toString('ascii', 12, 16) === 'VP8 ' && buf.length >= 30)
        return { width: buf.readUInt16LE(26) & 0x3FFF, height: buf.readUInt16LE(28) & 0x3FFF };
      if (buf.toString('ascii', 12, 16) === 'VP8L' && buf.length >= 25) {
        const b1 = buf[21], b2 = buf[22], b3 = buf[23], b4 = buf[24];
        return { width: 1 + ((b2 & 0x3F) << 8 | b1), height: 1 + ((b4 & 0x0F) << 10 | b3 << 2 | (b2 & 0xC0) >> 6) };
      }
      if (buf.toString('ascii', 12, 16) === 'VP8X' && buf.length >= 30)
        return { width: (buf[0x18] | (buf[0x19] << 8) | (buf[0x1A] << 16)) + 1, height: (buf[0x1B] | (buf[0x1C] << 8) | (buf[0x1D] << 16)) + 1 };
      return null;
    }
    // GIF
    if (buf.length >= 10) {
      const sig = buf.toString('ascii', 0, 6);
      if (sig === 'GIF89a' || sig === 'GIF87a')
        return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    return null;
  } catch { return null; }
}

// ─── 递归扫描文件夹 ───
function scanDir(dir, results, baseDir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(fullPath, results, baseDir);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (IMAGE_EXTS.has(ext)) {
        const stat = fs.statSync(fullPath);
        const dims = readImageSize(fullPath);
        results.push({
          path: fullPath,
          relPath: path.relative(baseDir, fullPath),
          width: dims?.width || 0,
          height: dims?.height || 0,
          format: ext.replace('.', ''),
          sizeKb: Math.round(stat.size / 1024),
        });
      }
    }
  }
}

// ─── Main ───
function main() {
  const args = process.argv.slice(2);
  const folder = args[0];
  if (!folder) {
    console.error('用法: node scripts/theme/scan-local-images.js <folder> [--min-width=N]');
    process.exit(1);
  }

  const absFolder = path.resolve(folder);
  if (!fs.existsSync(absFolder) || !fs.statSync(absFolder).isDirectory()) {
    console.error(`❌ 文件夹不存在: ${absFolder}`);
    process.exit(1);
  }

  const minWidth = parseInt(args.find(a => a.startsWith('--min-width='))?.split('=')[1] || '0') || 0;

  const results = [];
  scanDir(absFolder, results, absFolder);

  // 排序: 先按宽度降序,再按文件名
  results.sort((a, b) => b.width - a.width || a.relPath.localeCompare(b.relPath));

  // 过滤最小宽度
  const filtered = minWidth > 0 ? results.filter(r => r.width >= minWidth) : results;

  // 统计
  const total = results.length;
  const withDims = results.filter(r => r.width > 0).length;

  console.log(JSON.stringify({
    folder: absFolder,
    total,
    withDimensions: withDims,
    filtered: filtered.length,
    minWidth: minWidth || 0,
    images: filtered,
  }, null, 2));
}

main();
