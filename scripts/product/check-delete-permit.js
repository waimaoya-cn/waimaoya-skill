/**
 * 商品删除兼容许可检查。
 *
 * 新的通用 API 删除门禁由 mutation-policy.js 的一次性 challenge 强制执行。
 * 本文件保留给既有商品导入清理流程使用，但许可严格按统一会话隔离并在 10 分钟后过期。
 */

const fs = require('fs');
const path = require('path');
const { getSessionContext, atomicWriteJson, ensurePrivateDir } = require('../base/runtime-context');
const { resolveDataRoot } = require('../base/site-config');

const TTL_MS = 10 * 60 * 1000;
const PERMIT_DIR = path.join(resolveDataRoot(), 'sessions', '_permissions');

function permitFile() {
  return path.join(PERMIT_DIR, `delete_${getSessionContext().id}.json`);
}

function readPermit() {
  try {
    const value = JSON.parse(fs.readFileSync(permitFile(), 'utf8'));
    const valid = value.allowed === true && value.session === getSessionContext().id && Date.parse(value.expiresAt) > Date.now();
    return valid ? value : null;
  } catch (_) { return null; }
}

function allow() {
  ensurePrivateDir(PERMIT_DIR);
  const now = Date.now();
  atomicWriteJson(permitFile(), {
    allowed: true,
    session: getSessionContext().id,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + TTL_MS).toISOString(),
  });
}

function revoke() {
  try { fs.unlinkSync(permitFile()); } catch (_) {}
}

const command = process.argv[2];
if (command === '--allow') {
  allow();
  console.log(JSON.stringify({ allowed: true, session: getSessionContext().id, expiresInSeconds: TTL_MS / 1000 }));
} else if (command === '--revoke') {
  revoke();
  console.log(JSON.stringify({ allowed: false, session: getSessionContext().id, action: 'revoked' }));
} else {
  console.log(JSON.stringify({ allowed: !!readPermit(), session: getSessionContext().id }));
}
