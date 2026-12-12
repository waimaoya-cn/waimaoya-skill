#!/usr/bin/env node
/**
 * 清理 decorate-images 旧"自生成几何图标"产物（rules #80 落地前的存量；v6.12 支持 PNG+WebP）
 *
 * 判定：PNG/WebP、尺寸 ≤210×210、文件名符合 decorate-images 输出模式（__...__N.png|webp）、
 *       且 icon-geometry 判定为几何占位（纯色单块无镂空高填充）。
 * WebP 通过 Python + Pillow 探针（icon-geometry-probe.py）分析；Python 不可用时跳过（不阻断）。
 *
 * 用法：
 *   node scripts/theme/cleanup-geometric-icons.js [--dir=<dir>]        # 默认 dry-run，仅列出
 *   node scripts/theme/cleanup-geometric-icons.js --apply [--dir=<dir>] # 实际删除
 *
 * 安全：默认仅扫描 skill temp 根目录；--dir 需为绝对路径且必须位于 temp 内。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { analyzeFile } = require('./icon-geometry');

const SKILL_ROOT = path.join(__dirname, '..', '..');
const TEMP_ROOT = require('../base/runtime-context').getTempRoot();
const MAX_DIM = 210;

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i > -1 && process.argv[i + 1] !== undefined) return process.argv[i + 1];
  return def;
}

function isGeneratedIconName(name) {
  // decorate-images 输出模式：<safeKey>__<safeType>__<blockKey|section>__<field>__<N>.png|webp
  return /^.+__.+__.+__.+__\d+\.(png|webp)$/i.test(name);
}

function walk(dir, out, depth) {
  if (depth > 4) return;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out, depth + 1);
    else if (e.isFile() && /\.(png|webp)$/i.test(e.name)) out.push(full);
  }
}

function main() {
  const apply = process.argv.includes('--apply');
  let root = arg('dir', TEMP_ROOT);
  root = path.resolve(root);
  const tempAbs = path.resolve(TEMP_ROOT);
  if (!root.toLowerCase().startsWith(tempAbs.toLowerCase())) {
    console.error(`--dir 必须在 temp 内（当前 ${root}）`);
    process.exit(1);
  }
  if (!fs.existsSync(root)) { console.error('目录不存在: ' + root); process.exit(1); }

  const files = [];
  walk(root, files, 0);
  const candidates = [];
  for (const f of files) {
    if (!isGeneratedIconName(path.basename(f))) continue;
    const a = analyzeFile(f);
    if (a && a.geometric && a.width <= MAX_DIM && a.height <= MAX_DIM) {
      candidates.push({ file: f, ext: path.extname(f).slice(1).toLowerCase(), ...a });
    }
  }

  console.log(`扫描目录: ${root}`);
  console.log(`几何占位图标(PNG+WebP): ${candidates.length} 个（${apply ? '将删除' : 'dry-run，加 --apply 删除'}）`);
  candidates.forEach(c => {
    console.log(`  ${c.file}  [${c.ext} colors=${c.distinctColors} 填充率=${c.bboxFilledRatio.toFixed(2)} 透明度=${c.opaqueRatio.toFixed(2)}]`);
    if (apply) {
      try { fs.unlinkSync(c.file); console.log('    已删除'); } catch (e) { console.log('    删除失败: ' + e.message); }
    }
  });
  process.exit(0);
}

main();
