/* eslint-disable */
/**
 * check-image-parity.js — 默认装修模式图片与示例模版一致性硬门禁（v6.103）
 * 规则：示例未配置的图片字段装修后必须为空；示例已配置的必须被替换（本地/AI）且不得引用三方域名。
 * 用法: node scripts/theme/check-image-parity.js <theme_id> --template=<示例名> [--identity=<id>]
 * 退出码: 0=通过 | 2=违规
 */
'use strict';
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require('../base/api-client');
const tf = require('./theme-file');
const { resolveIdentity } = require('./sample-refs');
const { resolveSampleHome, imageParity, collectImagePaths } = require('./sample-parity');

const args = process.argv.slice(2);
const themeId = args.find((a) => !a.startsWith('--'));
const template = (args.find((a) => a.startsWith('--template=')) || '').split('=')[1] || '';
let identity = (args.find((a) => a.startsWith('--identity=')) || '').split('=')[1] || '';
if (!themeId || !template) { console.error('用法: node scripts/theme/check-image-parity.js <theme_id> --template=<示例名> [--identity=<id>]'); process.exit(2); }

(async () => {
  if (!identity) identity = (await resolveIdentity(themeId, api)) || 'new_default_theme';
  const sample = resolveSampleHome(identity, template);
  if (!sample) { console.error('❌ 未找到示例模板 home.json: ' + identity + '/' + template); process.exit(2); }
  const themeRaw = await tf.read(themeId, 'templates', 'home.json');
  const theme = JSON.parse(themeRaw);
  const violations = imageParity(sample, theme);
  const attachmentBase = await require('../base/site-assets').resolveAttachmentBase(api);
  const attachmentOrigin = new URL(attachmentBase).origin;
  // v6.101 三方域名图检查并入本门禁
  for (const it of collectImagePaths(theme)) {
    if (/^https?:\/\//i.test(it.src) && new URL(it.src).origin !== attachmentOrigin) {
      violations.push('三方域名图片未本地化: ' + it.path);
    }
  }
  console.log('图片一致性检查 (theme ' + themeId + ', 示例 ' + identity + '/' + template + '): ' + (violations.length ? '❌ ' + violations.length + ' 处违规' : '✅ 通过'));
  violations.forEach((v) => console.log('  ⚠️ ' + v));
  process.exit(violations.length ? 2 : 0);
})().catch((e) => { console.error('FATAL: ' + e.message); process.exit(2); });
