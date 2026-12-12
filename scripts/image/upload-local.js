/**
 * WaiMaoYa 本地图片上传工具 (upload-local-images)
 *
 * 用法:
 *   node scripts/image/upload-local.js <folder|file> [group_type]
 *
 * 示例:
 *   # Windows
 *   node scripts/image/upload-local.js ./images product
 *   node scripts/image/upload-local.js ./a.jpg product
 *   node scripts/image/upload-local.js .\images  # 相对路径也支持
 *
 *   # macOS / Linux
 *   node scripts/image/upload-local.js ./images product
 *   node scripts/image/upload-local.js ./images product
 *   node scripts/image/upload-local.js ./a.jpg product
 *
 *   # 不指定 group_type 默认 product
 *   node scripts/image/upload-local.js ./images
 *
 * 输出: JSON [{ fileName, path, status, error? }]
 *
 * 特点:
 *   - 直接 Node.js 读文件发 HTTPS 请求，不通过 shell 传参，避免 base64 长度限制和特殊字符转义
 *   - 自动读取当前会话配置 (URL + Token)
 *   - 支持单个文件或整个目录批量上传
 *   - 只上传图片文件 (jpg/jpeg/png/gif/webp/bmp)
 *   - Windows/macOS/Linux 全平台兼容
 */

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

// ------- 配置读取 (复用 site-config 逻辑 -------

function getConfig() {
  const siteConfig = require('../base/site-config');
  const config = siteConfig.getCurrentConfig();
  if (!config || !config.url || !config.token) {
    console.error(JSON.stringify({ code: -1, message: '未配置站点信息，请先提交 URL 和 Access Token' }));
    process.exit(1);
  }
  return config;
}

// ------- API 调用 -------

function buildApiCall(baseUrl, token) {
  const url = new URL(baseUrl);
  const hostname = url.hostname;
  const port = url.port || (url.protocol === 'https:' ? 443 : 80);
  const transport = url.protocol === 'https:' ? https : http; // http 站点走 http（当前店铺 http 可达、https 证书过期）
  const basePath = url.pathname.replace(/\/$/, '');

  return async function apiCall(method, apiPath, body) {
    return new Promise((resolve, reject) => {
      const postData = JSON.stringify(body);
      const fullPath = basePath + '/' + apiPath.replace(/^\//, '');

      const req = transport.request({
        hostname, port, path: fullPath, method,
        // v4: TLS 默认校验证书（移除 rejectUnauthorized: false）
        headers: {
          'skill-access-token': token,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            // 尝试从 HTML 提取错误
            const errMatch = data.match(/Error Info:[\s\S]*?\)/i);
            const msg = errMatch ? errMatch[0].replace(/<[^>]*>/g, ' ').substring(0, 500) : data.substring(0, 500);
            resolve({ code: -1, message: `非 JSON 响应: ${msg}` });
          }
        });
      });
      req.on('error', (e) => reject(e));
      req.write(postData);
      req.end();
    });
  };
}

// ------- 图片文件检测 -------

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp']);

function isImageFile(filePath) {
  return IMAGE_EXT.has(path.extname(filePath).toLowerCase());
}

function collectFiles(input) {
  const abs = path.resolve(input);
  const stat = fs.statSync(abs);

  if (stat.isFile()) {
    if (!isImageFile(abs)) {
      console.error(JSON.stringify({ code: -1, message: `不是图片文件: ${input}` }));
      process.exit(1);
    }
    return [abs];
  }

  if (stat.isDirectory()) {
    const files = [];
    const entries = fs.readdirSync(abs);
    for (const entry of entries) {
      const fp = path.join(abs, entry);
      if (fs.statSync(fp).isFile() && isImageFile(fp)) {
        files.push(fp);
      }
    }
    if (files.length === 0) {
      console.error(JSON.stringify({ code: -1, message: `目录中没有图片文件: ${abs}` }));
      process.exit(1);
    }
    return files.sort();
  }

  console.error(JSON.stringify({ code: -1, message: `输入路径不存在或不是文件/目录: ${input}` }));
  process.exit(1);
}

// ------- 上传单张 -------

async function uploadOne(apiCall, filePath, groupType) {
  const fileName = path.basename(filePath);
  const bytes = fs.readFileSync(filePath);
  const b64 = bytes.toString('base64');

  // v6.95：本地文件 → 方式一（base64）；若为 URL 必须用方式二 img_url（docs/base-images/upload.md）
  const result = await apiCall('POST', '/api/skill/base-image/upload', {
    image_base64encode: b64,
    image_name: fileName,
    group_type: groupType,
  });

  return {
    fileName,
    filePath,
    sizeBytes: bytes.length,
    path: result.code === 200 ? result.data.path : null,
    image_base_url: result.code === 200 ? (result.data.image_base_url || '') : '',
    url: result.code === 200 ? ((result.data.image_base_url || '') + result.data.path) : '',
    status: result.code === 200 ? 'ok' : 'fail',
    error: result.code !== 200 ? result.message : undefined,
  };
}

// ------- 主函数 -------

async function main() {
  const input = process.argv[2];
  const groupType = process.argv[3] || 'product';

  if (!input) {
    console.log('用法: node upload-local.js <文件夹|图片文件> [group_type]');
    console.log('示例: node upload-local.js ./images product');
    process.exit(0);
  }

  const config = getConfig();
  const apiCall = buildApiCall(config.url, config.token);

  const files = collectFiles(input);

  // 打印开始信息
  console.error(`目标: ${config.url}`);
  console.error(`分组: ${groupType}`);
  console.error(`文件数: ${files.length}`);
  console.error('');

  const results = [];
  for (let i = 0; i < files.length; i++) {
    const fp = files[i];
    console.error(`[${i + 1}/${files.length}] 上传: ${path.basename(fp)}`);
    const r = await uploadOne(apiCall, fp, groupType);
    results.push(r);
    console.error(`  → ${r.status === 'ok' ? '✓ ' + r.path : '✗ ' + r.error}`);
  }

  // 最终输出 JSON（stdout 给调用者解析）
  console.log(JSON.stringify(results, null, 2));

  const ok = results.filter(r => r.status === 'ok').length;
  const fail = results.filter(r => r.status === 'fail').length;
  console.error(`\n完成: ${ok} 成功, ${fail} 失败`);
}

main().catch(err => {
  console.error(JSON.stringify({ code: -1, message: err.message }));
  process.exit(1);
});
