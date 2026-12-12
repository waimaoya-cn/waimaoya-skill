/* eslint-disable */
/**
 * check-text-parity.js — 默认装修模式文字长度与示例模版一致性硬门禁（v6.103）
 * 规则：每个文案字段长度应落在示例原文字长的 0.5x ~ 2.0x 区间，避免过长/过短破坏版面。
 * 用法: node scripts/theme/check-text-parity.js <theme_id> --template=<示例名> [--identity=<id>]
 * 退出码: 0=通过 | 2=违规
 */
'use strict';
const path = require('path');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require('../base/api-client');
const tf = require('./theme-file');
const { resolveIdentity } = require('./sample-refs');
const { resolveSampleHome, textParity } = require('./sample-parity');

const args = process.argv.slice(2);
const themeId = args.find((a) => !a.startsWith('--'));
const template = (args.find((a) => a.startsWith('--template=')) || '').split('=')[1] || '';
let identity = (args.find((a) => a.startsWith('--identity=')) || '').split('=')[1] || '';
if (!themeId || !template) { console.error('用法: node scripts/theme/check-text-parity.js <theme_id> --template=<示例名> [--identity=<id>]'); process.exit(2); }

(async () => {
  if (!identity) identity = (await resolveIdentity(themeId, api)) || 'new_default_theme';
  const sample = resolveSampleHome(identity, template);
  if (!sample) { console.error('❌ 未找到示例模板 home.json: ' + identity + '/' + template); process.exit(2); }
  const themeRaw = await tf.read(themeId, 'templates', 'home.json');
  const theme = JSON.parse(themeRaw);
  const violations = textParity(sample, theme);
  console.log('文字长度一致性检查 (theme ' + themeId + ', 示例 ' + identity + '/' + template + '): ' + (violations.length ? '❌ ' + violations.length + ' 处违规' : '✅ 通过'));
  violations.slice(0, 30).forEach((v) => console.log('  ⚠️ ' + v));
  if (violations.length > 30) console.log('  … 共 ' + violations.length + ' 处');
  process.exit(violations.length ? 2 : 0);
})().catch((e) => { console.error('FATAL: ' + e.message); process.exit(2); });
