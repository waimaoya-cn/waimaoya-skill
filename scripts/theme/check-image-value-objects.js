/* eslint-disable */
/** Reject string image paths before a theme is declared decorated. */
'use strict';
const tf = require('./theme-file');
const { BLOCK_IMAGE_FIELDS, SECTION_IMAGE_FIELDS } = require('./block-image-fields');

(async () => {
  const themeId = Number(process.argv[2]);
  if (!Number.isInteger(themeId) || themeId <= 0) throw new Error('用法: node scripts/theme/check-image-value-objects.js <theme_id>');
  const home = JSON.parse(await tf.read(themeId, 'templates', 'home.json'));
  const errors = [];
  for (const [sectionKey, section] of Object.entries(home.sections || {})) {
    const check = (value, label) => {
      if (value === null || value === undefined || value === '') return;
      if (typeof value === 'string') { errors.push(label + ': 图片字段不得为字符串路径'); return; }
      if (typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, 'src')) return;
      if (typeof value.src !== 'string') { errors.push(label + ': 图片字段 src 必须为字符串'); return; }
      if (!value.src) return;
      if (!value.alt || typeof value.alt !== 'object' || typeof value.width !== 'number' || typeof value.height !== 'number' || typeof value.ratio !== 'number') errors.push(label + ': 图片对象缺少 alt/width/height/ratio');
    };
    for (const field of SECTION_IMAGE_FIELDS[section.type] || []) check(section.settings && section.settings[field], sectionKey + '/settings/' + field);
    for (const [blockKey, block] of Object.entries(section.blocks || {})) for (const field of (BLOCK_IMAGE_FIELDS[section.type] && BLOCK_IMAGE_FIELDS[section.type][block.type]) || []) check(block.settings && block.settings[field], sectionKey + '/' + blockKey + '/' + field);
  }
  console.log(JSON.stringify({ themeId, valid: errors.length === 0, errors }, null, 2));
  if (errors.length) process.exit(2);
})().catch((error) => { console.error(error.message); process.exit(1); });
