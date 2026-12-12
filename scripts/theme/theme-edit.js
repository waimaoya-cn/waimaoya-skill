/**
 * theme-edit.js — 定点修改模版 JSON（低 Token：AI 只输出小指令，不读写大 JSON）
 *
 * 用法:
 *   node scripts/theme/theme-edit.js <theme_id> <dir>/<file> --set 'sections.slider-x.settings.title.text="Beach Dresses"' [--set ...]
 *   [--snapshot]   修改前快照备份
 *   [--validate]   保存前本地校验（JSON 结构）
 *   [--save]       保存到线上（默认只预览修改结果不保存）
 *
 * --set 的值支持 JSON 字面量（字符串/数字/布尔/对象/数组）；点路径可含数组下标。
 */

const fs = require('fs');
const path = require('path');
const { execNodeSync } = require('../base/process-runner');

function setByPath(obj, pathStr, value) {
  const parts = pathStr.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (!(k in cur) || cur[k] === null) cur[k] = {};
    if (typeof cur[k] !== 'object') { throw new Error('路径中间节点非对象: ' + pathStr); }
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
}

function parseValue(raw) {
  const t = raw.trim();
  try {
    if (t.startsWith('{') || t.startsWith('[') || t === 'true' || t === 'false' || t === 'null' || /^-?\d+(\.\d+)?$/.test(t)) {
      return JSON.parse(t);
    }
  } catch (_) { /* fallthrough */ }
  return raw;
}

(async () => {
  const args = process.argv.slice(2);
  const themeId = args[0];
  const rel = args[1];
  if (!themeId || !rel || !rel.includes('/')) { console.log('用法: theme-edit.js <theme_id> <dir>/<file> --set <path>=<value> [--set ...] [--snapshot] [--validate] [--save]'); process.exit(1); }
  const [dir, file] = rel.split('/');
  const raw = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--set=')) raw.push(args[i].slice(6));
    else if (args[i] === '--set' && args[i + 1]) { raw.push(args[i + 1]); i++; }
  }
  const sets = raw.map((s) => {
    const eq = s.indexOf('=');
    if (eq === -1) return null;
    return [s.slice(0, eq), parseValue(s.slice(eq + 1))];
  }).filter(Boolean);
  if (!sets.length) { console.log('缺少 --set'); process.exit(1); }
  const doSnapshot = args.includes('--snapshot');
  const doValidate = args.includes('--validate');
  const doSave = args.includes('--save');

  const api = require('../base/api-client');
const fileCache = require('../base/file-cache');

  if (doSnapshot) {
    execNodeSync(path.join(__dirname, 'theme-snapshot.js'), [themeId, '--dir=' + dir, '--file=' + file], { stdio: 'pipe' });
  }

  const r = await fileCache.getFresh(themeId, dir, file);
  if (!r || !r.content) { console.log(JSON.stringify({ error: '读取失败' })); process.exit(1); }
  const content = r.content;
  const obj = JSON.parse(content);

  const applied = [];
  for (const [p, v] of sets) {
    setByPath(obj, p, v);
    applied.push(p + ' = ' + (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, 60));
  }

  if (doValidate) {
    const tmp = path.join(require('os').tmpdir(), '_theme_edit_' + Date.now() + '.json');
    fs.writeFileSync(tmp, JSON.stringify(obj), 'utf8');
    try { execNodeSync(path.join(__dirname, 'validate-file.js'), ['--file=' + tmp], { stdio: 'pipe' }); console.log('validate: OK'); }
    catch (e) { console.log('validate: FAIL — ' + (e.message || '').split('\n')[0]); fs.unlinkSync(tmp); process.exit(1); }
    fs.unlinkSync(tmp);
  }

  if (doSave) {
    const s = await api.post('/api/skill/theme-liquid/save-file-content', { theme_id: themeId, dir_name: dir, file_name: file, file_content: JSON.stringify(obj) });
    if (s.code === 200) fileCache.invalidate(themeId, dir, file);
    console.log('save -> code=' + s.code + ' ' + (s.message || ''));
  }
  console.log(JSON.stringify({ success: true, theme_id: themeId, file: dir + '/' + file, applied, saved: !!doSave }, null, 2));
})().catch((e) => { console.log(JSON.stringify({ error: e.message })); process.exit(1); });
