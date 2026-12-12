/**
 * theme-snapshot.js — 模版修改前快照备份 / 失败回滚（铁律 G.34）
 *
 * 用法:
 *   node scripts/theme/theme-snapshot.js <theme_id> --all
 *   node scripts/theme/theme-snapshot.js <theme_id> --dev    # 只快照二次开发文件（默认推荐，快）
 *   node scripts/theme/theme-snapshot.js <theme_id> --dir=templates
 *   node scripts/theme/theme-snapshot.js <theme_id> --dir=templates --file=home.json
 *   node scripts/theme/theme-snapshot.js <theme_id> --list
 *   node scripts/theme/theme-snapshot.js <theme_id> --restore templates/home.json
 *   node scripts/theme/theme-snapshot.js <theme_id> --restore-all
 *   node scripts/theme/theme-snapshot.js <theme_id> --status
 *
 * 快照目录: temp/_theme_snapshots/<theme_id>/<dir>/<file>
 */

const api = require('../base/api-client');
const fs = require('fs');
const path = require('path');
const { ensureTempDir } = require('../base/exec-helper');

const ROOT = path.join(__dirname, '..', '..');
const SNAP_ROOT = require('../base/runtime-context').tempPath('_theme_snapshots');

function snapDir(themeId) { return path.join(SNAP_ROOT, String(themeId)); }

async function getFile(themeId, dir, file) {
  const r = await api.post('/api/skill/theme-liquid/get-file-content', { theme_id: themeId, dir_name: dir, file_name: file });
  if (r.code !== 200) throw new Error('get-file-content 失败: ' + r.message);
  const content = r.data && r.data.file_content && r.data.file_content.content;
  if (content === undefined || content === null) throw new Error('响应缺少 file_content.content（检查 dir_name/file_name）');
  return content;
}

async function saveFile(themeId, dir, file, content) {
  const r = await api.post('/api/skill/theme-liquid/save-file-content', { theme_id: themeId, dir_name: dir, file_name: file, file_content: content });
  if (r.code !== 200) throw new Error('save-file-content 失败: ' + r.message);
}

async function getTree(themeId) {
  const r = await api.get('/api/skill/theme-liquid/get-file-tree?theme_id=' + themeId);
  if (r.code !== 200) throw new Error('get-file-tree 失败: ' + r.message);
  const data = r.data || {};
  const tree = data.tree || data;
  return { final_tree: tree.final_tree || {}, develop_tree: tree.develop_tree || {}, checkout_tree: tree.checkout_tree || {} };
}

async function snapshotFiles(themeId, dirs, files) {
  const dir = snapDir(themeId);
  let count = 0;
  for (const d of dirs) {
    for (const f of files[d] || []) {
      const target = path.join(dir, d, f);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      const content = await getFile(themeId, d, f);
      fs.writeFileSync(target, content, 'utf8');
      count++;
    }
  }
  return count;
}

function listSnapshot(themeId) {
  const dir = snapDir(themeId);
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const d of fs.readdirSync(dir)) {
    const dd = path.join(dir, d);
    if (!fs.statSync(dd).isDirectory()) continue;
    for (const f of fs.readdirSync(dd)) out.push(d + '/' + f);
  }
  return out;
}

async function main() {
  ensureTempDir();
  const themeId = process.argv[2];
  const args = process.argv.slice(3);
  if (!themeId || !args.length) {
    console.log('用法: node theme-snapshot.js <theme_id> --all | --dir=<d> [--file=<f>] | --list | --restore <dir>/<file> | --restore-all | --status');
    process.exit(1);
  }

  const arg = (k) => args.find((a) => a.startsWith(k + '='));
  const val = (k) => (arg(k) || '').split('=').slice(1).join('=');

  // 恢复（先处理，不依赖网络之外的读取）
  if (args.includes('--restore-all') || args.includes('--restore')) {
    const dir = snapDir(themeId);
    if (!fs.existsSync(dir)) { console.log(JSON.stringify({ success: false, message: '无快照可恢复: ' + dir })); process.exit(1); }
    const targets = args.includes('--restore-all')
      ? listSnapshot(themeId)
      : [args[args.indexOf('--restore') + 1]];
    let ok = 0;
    for (const rel of targets) {
      const [d, f] = rel.split('/');
      const src = path.join(dir, d, f);
      if (!fs.existsSync(src)) { console.log('  ⚠️ 快照不存在: ' + rel); continue; }
      await saveFile(themeId, d, f, fs.readFileSync(src, 'utf8'));
      ok++;
      console.log('  ✅ 已还原: ' + rel);
    }
    console.log(JSON.stringify({ success: true, restored: ok, from: dir }));
    return;
  }

  if (args.includes('--list') || args.includes('--status')) {
    const files = listSnapshot(themeId);
    console.log(JSON.stringify({ theme_id: themeId, snapshots: files, dir: snapDir(themeId) }, null, 2));
    return;
  }

  // 快照
  const tree = await getTree(themeId);
  const dirArg = val('--dir');
  const fileArg = val('--file');
  const devMode = args.includes('--dev');
  // 🚨 --dev（推荐）：只快照二次开发文件（develop_tree，一次 file-tree 即可定位），
  //    避免 --all 全量读取几百个文件导致超时；回滚对象=用户/脚本改过的全部文件。
  const sourceTree = devMode ? tree.develop_tree : tree.final_tree;
  let dirs = Object.keys(sourceTree);
  if (dirArg) dirs = [dirArg];
  if (!dirs.length) { console.log(JSON.stringify({ success: false, message: '文件树为空或获取失败' })); process.exit(1); }
  const files = {};
  for (const d of dirs) {
    files[d] = (sourceTree[d] || []).filter((x) => !fileArg || x === fileArg);
  }
  const count = await snapshotFiles(themeId, dirs, files);
  console.log(JSON.stringify({ success: true, theme_id: themeId, mode: devMode ? 'dev' : 'all', snapshotted: count, dir: snapDir(themeId) }));
}

main().catch((e) => { console.error(JSON.stringify({ success: false, message: e.message })); process.exit(1); });
