/* eslint-disable */
/**
 * 图片上传统一助手（v6.95，规范见 docs/base-images/upload.md）
 *
 * 铁律：上传图片时——
 *   1) 来源是「在线图片 URL」（http(s):// 或协议相对 //）→ 一律用方式二：body 仅传 { img_url, group_type }，
 *      由服务器下载并存储；**禁止先下载到本地再 base64 上传（非常慢）**。
 *   2) 来源是「本地文件」（AI 生图/裁剪/压缩/格式转换后的文件）→ 用方式一：{ image_base64encode, image_name, group_type }。
 *   3) 两种方式二选一，禁止同时传 img_url 与 image_base64encode。
 *
 * 用法：
 *   const { uploadImage } = require('./upload-image');
 *   await uploadImage({ src: 'https://example.com/a.jpg', groupType: 'product' });      // 方式二
 *   await uploadImage({ src: '/local/path/a.png', groupType: 'diy', name: 'a.png' });   // 方式一
 *
 * 返回：上传成功返回 data（path/width/height/ratio 等），失败抛错。
 */
const fs = require('fs');
const path = require('path');
const api = require('./api-client');

function isUrlLike(src) {
  const s = String(src || '');
  return /^https?:\/\//i.test(s) || /^\/\//.test(s);
}

function normalizeUrl(src) {
  const s = String(src || '').trim();
  return /^\/\//.test(s) ? 'https:' + s : s;
}

async function uploadImage({ src, groupType = 'product', name = '' }) {
  if (!src || typeof src !== 'string') throw new Error('uploadImage: 缺少 src（图片本地路径或 URL）');
  let body;
  if (isUrlLike(src)) {
    // 方式二：在线图片 URL 直传，禁止先下载再上传（服务器下载并存储，更快）
    body = { img_url: normalizeUrl(src), group_type: groupType };
  } else {
    // 方式一：本地文件 → base64（不经过对话上下文，避免截断）
    const buf = fs.readFileSync(src);
    const ext = path.extname(src).replace('.', '') || 'jpg';
    const imageName = name || path.basename(src) || ('upload_' + Date.now() + '.' + ext);
    body = { image_base64encode: buf.toString('base64'), image_name: imageName, group_type: groupType };
  }
  const r = await api.post('/api/skill/base-image/upload', body);
  if (r && r.code === 200 && r.data) return r.data;
  throw new Error('图片上传失败: ' + ((r && r.message) || '未知错误'));
}

module.exports = { uploadImage, isUrlLike, normalizeUrl };
