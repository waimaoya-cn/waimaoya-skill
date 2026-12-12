/**
 * 图片库全局缩减（v6.12）
 * 按 --max-total-images 上限（默认 500）缩减 collected 图片：homepage/hero-banner/carousel/blog_cover 全保留，
 * 其余分类按质量（宽高/大小）删减，删除移入各站 rejected/ 并同步 image_catalog.json。
 * 用法: node scripts/builder/reduce-collected-images.js [--out-root=temp/site-builder/collected] [--max-total-images=500]
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const { reduceTotalImages } = require('./collect-site-images');
function getArg(args, name, def) { const a = args.find((x) => x.startsWith('--' + name + '=')); return a ? a.split('=').slice(1).join('=') : def; }
const args = process.argv.slice(2);
const outRoot = require('../base/runtime-context').resolveRuntimePath(getArg(args, 'out-root', 'temp/site-builder/collected'));
const maxTotal = parseInt(getArg(args, 'max-total-images', '500'), 10) || 0;
const stats = reduceTotalImages(outRoot, maxTotal);
console.log(JSON.stringify({ before: stats.before, after: stats.after, removed: stats.removed, removedByCategory: stats.removedByCategory, outRoot }, null, 2));
