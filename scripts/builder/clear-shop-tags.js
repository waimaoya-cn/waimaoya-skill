/* eslint-disable */
/**
 * 商品 Tag 全量清空（rules #91 v6.20，用户铁律：重打 tag 前必须清空原 tag）
 *
 * 流程：
 *   1) 全量分页拉取 tag（pageSize=200，按 total 分页）
 *   2) 备份到 temp/site-builder/backup/tags/tags-backup-<ts>.json（含全量 tag）
 *   3) 分批删除（每批 ≤100，串行 + 重试，避免并发删除触发 tag 关联竞态）
 *   4) 回读验证剩余 0
 *
 * 安全：
 *   - 必须 --confirm 才执行删除；否则仅输出 dry-run 预览
 *   - --dry-run：只读计算，不写任何 API，输出总数/预览/备份路径
 *   - 删除不可恢复，执行前务必先 dry-run
 *
 * 用法：node scripts/builder/clear-shop-tags.js [--dry-run] [--confirm] [--batch=100] [--retries=3]
 * 退出码：0=成功（含 dry-run 预览） | 1=参数错误/缺少确认 | 2=删除失败
 */
'use strict';
const fs = require('fs');
const path = require('path');
const api = require('../base/api-client');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}
function hasFlag(args, name) { return args.includes('--' + name); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callApi(method, url, body, retries) {
  let lastErr = null;
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await api.request(method, url, body);
      if (r && r.code === 200) return r;
      lastErr = new Error((r && r.message) || ('HTTP ' + (r && r.status)));
    } catch (e) { lastErr = e; }
    if (i < retries) await sleep(500 * (i + 1));
  }
  throw lastErr;
}

async function fetchAllTags(retries) {
  const out = [];
  let p = 1;
  while (true) {
    const r = await callApi('GET', '/api/skill/product-tag/list?pageNum=' + p + '&pageSize=200', null, retries);
    const d = r.data || {};
    const page = (d.list || d.data || []);
    const arr = Array.isArray(page) ? page : [];
    out.push(...arr);
    if (!d.total || out.length >= d.total || arr.length === 0) break;
    p++;
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = hasFlag(args, 'dry-run');
  const confirm = hasFlag(args, 'confirm');
  const batch = parseInt(getArg(args, 'batch', '100'), 10) || 100;
  const retries = parseInt(getArg(args, 'retries', '3'), 10) || 0;
  if (batch > 100) { console.error('batch 上限 100（删除接口批量上限），请调整'); process.exit(1); }
  if (!dryRun && !confirm) {
    console.error('危险操作：未指定 --confirm。请先运行 --dry-run 查看预览，确认后带 --confirm 执行。');
    process.exit(1);
  }

  const tags = await fetchAllTags(retries);
  const backupDir = require('../base/runtime-context').tempPath('site-builder', 'backup', 'tags');
  const backupFile = path.join(backupDir, 'tags-backup-' + Date.now() + '.json');
  if (!dryRun) {
    fs.mkdirSync(backupDir, { recursive: true });
    fs.writeFileSync(backupFile, JSON.stringify({ backedUpAt: new Date().toISOString(), total: tags.length, tags }, null, 2), 'utf8');
  }

  if (tags.length === 0) {
    console.log(JSON.stringify({ ok: true, deleted: 0, note: 'tag 已为空', backupFile: dryRun ? null : backupFile }, null, 2));
    process.exit(0);
  }

  const ids = tags.map((t) => t.id);
  const preview = tags.slice(0, 15).map((t) => t.id + ':' + t.title);
  if (dryRun) {
    console.log(JSON.stringify({
      dryRun: true,
      total: tags.length,
      batches: Math.ceil(tags.length / batch),
      preview,
      willBackupTo: backupFile,
      warning: '删除不可恢复；将同时清除 tag 与商品的关联关系。确认后去掉 --dry-run 并加 --confirm 执行。',
    }, null, 2));
    process.exit(0);
  }

  const failed = [];
  for (let i = 0; i < ids.length; i += batch) {
    const chunk = ids.slice(i, i + batch);
    try {
      const r = await callApi('POST', '/api/skill/product-tag/delete', { ids: chunk }, retries);
      if (r.code !== 200) failed.push(...chunk);
    } catch (e) {
      failed.push(...chunk);
    }
  }
  // retry failed batches once
  if (failed.length) {
    const retryChunks = [];
    for (let i = 0; i < failed.length; i += batch) retryChunks.push(failed.slice(i, i + batch));
    failed.length = 0;
    for (const chunk of retryChunks) {
      try {
        const r = await callApi('POST', '/api/skill/product-tag/delete', { ids: chunk }, retries);
        if (r.code !== 200) failed.push(...chunk);
      } catch (e) {
        failed.push(...chunk);
      }
    }
    if (failed.length) console.log('WARN: ' + failed.length + ' tags still fail: ' + failed.slice(0, 20).join(',') + '... please handle manually or rerun --confirm');
  }

  // 回读验证
  let remaining = [];
  try {
    remaining = await fetchAllTags(retries);
  } catch (_) {}
  const ok = failed.length === 0 && remaining.length === 0;
  console.log(JSON.stringify({
    ok,
    deleted: ids.length - failed.length,
    failed: failed.length,
    remaining: remaining.length,
    remainingPreview: remaining.slice(0, 10).map((t) => t.id + ':' + t.title),
    backupFile,
  }, null, 2));
  process.exit(ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
