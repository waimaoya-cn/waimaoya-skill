/**
 * theme-inspect.js — 模版文件结构摘要（低 Token：替代 AI 全文读取大 JSON）
 *
 * 用法:
 *   node scripts/theme/theme-inspect.js <theme_id> <dir> <file>    # 线上读取
 *   node scripts/theme/theme-inspect.js --file=<path>              # 本地文件
 *
 * 输出: sections/types/order/文本与图片字段路径 + 值预览（截断 60 字符）
 */

const fs = require('fs');
const path = require('path');

function trunc(s, n) {
  const t = String(s == null ? '' : s);
  return t.length > n ? t.slice(0, n) + '…' : t;
}

function summarize(obj) {
  const out = { top_level_keys: Object.keys(obj), order: obj.order || null, sections: {} };
  for (const [sk, s] of Object.entries(obj.sections || {})) {
    const rec = {
      type: s.type,
      color_scheme: (s.settings && s.settings.color_scheme) || null,
      blocks: s.blocks ? Object.keys(s.blocks).length : 0,
      text_fields: [],
      image_fields: [],
    };
    const walk = (o, prefix) => {
      if (!o || typeof o !== 'object') return;
      for (const [k, v] of Object.entries(o)) {
        const p = prefix + '.' + k;
        if (v && typeof v === 'object' && 'text' in v && typeof v.text === 'string') {
          rec.text_fields.push(p + ' = ' + trunc(v.text, 60));
        } else if (v && typeof v === 'object' && 'src' in v) {
          rec.image_fields.push(p + ' = ' + trunc(v.src, 60));
        } else if (v && typeof v === 'object') walk(v, p);
      }
    };
    walk(s.settings || {}, sk + '.settings');
    if (s.blocks) {
      for (const [bk, b] of Object.entries(s.blocks)) walk(b.settings || {}, sk + '.blocks.' + bk + '.settings');
    }
    if (rec.text_fields.length > 15) rec.text_fields = rec.text_fields.slice(0, 15).concat(['…共 ' + rec.text_fields.length + ' 个文本字段（用 theme-edit 定点修改）']);
    if (rec.image_fields.length > 10) rec.image_fields = rec.image_fields.slice(0, 10).concat(['…共 ' + rec.image_fields.length + ' 个图片字段']);
    out.sections[sk] = rec;
  }
  return out;
}

(async () => {
  const args = process.argv.slice(2);
  const local = args.find((a) => a.startsWith('--file='));
  if (local) {
    const p = local.split('=').slice(1).join('=');
    if (!fs.existsSync(p)) { console.log(JSON.stringify({ error: '文件不存在: ' + p })); process.exit(1); }
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    console.log(JSON.stringify({ file: p, ...summarize(obj) }, null, 2));
    return;
  }
  const themeId = args[0];
  const dir = args[1];
  const file = args[2];
  if (!themeId || !dir || !file) { console.log('用法: theme-inspect.js <theme_id> <dir> <file> | --file=<path>'); process.exit(1); }
  const api = require('../base/api-client');
  const r = await api.post('/api/skill/theme-liquid/get-file-content', { theme_id: themeId, dir_name: dir, file_name: file });
  if (r.code !== 200) { console.log(JSON.stringify({ error: r.message })); process.exit(1); }
  const content = r.data && r.data.file_content && r.data.file_content.content;
  const obj = JSON.parse(content);
  console.log(JSON.stringify({ theme_id: themeId, dir, file, ...summarize(obj) }, null, 2));
})().catch((e) => { console.log(JSON.stringify({ error: e.message })); process.exit(1); });
