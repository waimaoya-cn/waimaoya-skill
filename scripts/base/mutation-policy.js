/** 高风险 API 的一次性确认门禁。 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { tempPath, atomicWriteJson, getSessionContext } = require('./runtime-context');
const operationPolicy = require('./operation-policy');

const TTL_MS = 10 * 60 * 1000;
function bindingFingerprint() {
  const config = require('./site-config').getCurrentConfig();
  if (!config?.url || !config?.token) throw new Error('确认操作前必须绑定当前店铺');
  return fingerprint('BINDING', config.url, [config.token, config.bindingId || config.updatedAt]);
}

function withLock(file, fn) {
  const { target } = loadInsideConfirmationDir(file);
  const lock = target + '.lock';
  let fd;
  try { fd = fs.openSync(lock, 'wx', 0o600); }
  catch (error) { if (error.code === 'EEXIST') throw new Error('确认文件正在被其他进程处理；禁止并发重放'); throw error; }
  try { return fn(); } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}

function assertCurrent(value) {
  if (value.version !== 2 || value.binding !== bindingFingerprint()) throw new Error('确认文件店铺绑定已变化，必须重新确认');
  if (value.session !== getSessionContext().id) throw new Error('确认文件会话不匹配');
  const expires = Date.parse(value.expiresAt);
  if (!Number.isFinite(expires) || expires <= Date.now()) throw new Error('确认文件已过期或时间无效');
}

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === 'object' && !Buffer.isBuffer(value)) {
    return Object.keys(value).sort().reduce((out, key) => {
      out[key] = canonicalize(value[key]);
      return out;
    }, {});
  }
  if (Buffer.isBuffer(value)) return { _bufferSha256: crypto.createHash('sha256').update(value).digest('hex') };
  return value;
}

function fingerprint(method, apiPath, body) {
  const payload = JSON.stringify({ method: String(method).toUpperCase(), path: String(apiPath), body: canonicalize(body) });
  return crypto.createHash('sha256').update(payload).digest('hex');
}

function isHighRisk(method, apiPath) {
  return operationPolicy.classify(method, apiPath).destructive;
}

function confirmationDir() {
  return tempPath('confirmations');
}

function createChallenge(method, apiPath, body) {
  const id = crypto.randomBytes(12).toString('hex');
  const file = path.join(confirmationDir(), `${id}.json`);
  const now = Date.now();
  const challenge = {
    version: 2,
    binding: bindingFingerprint(),
    id,
    session: getSessionContext().id,
    method: String(method).toUpperCase(),
    path: String(apiPath),
    operation: operationPolicy.classify(method, apiPath),
    fingerprint: fingerprint(method, apiPath, body),
    status: 'pending',
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + TTL_MS).toISOString(),
  };
  atomicWriteJson(file, challenge);
  return { file, challenge };
}

function loadInsideConfirmationDir(file) {
  const root = path.resolve(confirmationDir());
  const target = path.resolve(file);
  const rel = path.relative(root, target);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('确认文件不属于当前会话');
  const realRel = path.relative(fs.realpathSync(root), fs.realpathSync(target));
  if (realRel.startsWith('..') || path.isAbsolute(realRel)) throw new Error('确认文件链接越界');
  return { target, value: JSON.parse(fs.readFileSync(target, 'utf8')) };
}

function confirmChallenge(file) {
  return withLock(file, () => {
  const { target, value } = loadInsideConfirmationDir(file);
  assertCurrent(value);
  if (value.status !== 'pending') throw new Error(`确认文件状态无效: ${value.status}`);
  if (Date.parse(value.expiresAt) <= Date.now()) throw new Error('确认文件已过期');
  value.status = 'confirmed';
  value.confirmedAt = new Date().toISOString();
  atomicWriteJson(target, value);
  return value;
  });
}

function reserveConfirmation(file, method, apiPath, body) {
  return withLock(file, () => {
  const { target, value } = loadInsideConfirmationDir(file);
  assertCurrent(value);
  // A timeout or crashed process does not prove that the server did not perform the write.
  if (['inflight', 'uncertain'].includes(value.status)) throw new Error('操作结果未知或仍在执行；先回读核对，不得自动重放');
  if (value.status !== 'confirmed') throw new Error('操作尚未经过用户确认');
  if (Date.parse(value.expiresAt) <= Date.now()) throw new Error('确认文件已过期');
  if (value.fingerprint !== fingerprint(method, apiPath, body)) throw new Error('确认内容与本次请求不一致');
  value.status = 'inflight';
  value.inflightAt = new Date().toISOString();
  value.reservationId = crypto.randomBytes(12).toString('hex');
  atomicWriteJson(target, value);
  return { target, reservationId: value.reservationId };
  });
}

function completeConfirmation(reservation, success) {
  if (!reservation || !reservation.target) return;
  return withLock(reservation.target, () => {
  const value = JSON.parse(fs.readFileSync(reservation.target, 'utf8'));
  if (value.status !== 'inflight' || value.reservationId !== reservation.reservationId) {
    throw new Error('确认文件预约状态已变化');
  }
  if (success) {
    value.status = 'consumed';
    value.consumedAt = new Date().toISOString();
  } else if (success === false) {
    value.status = 'confirmed';
    value.releasedAt = new Date().toISOString();
  } else {
    value.status = 'uncertain';
    value.uncertainAt = new Date().toISOString();
  }
  delete value.inflightAt;
  delete value.reservationId;
  atomicWriteJson(reservation.target, value);
  });
}

function consumeConfirmation(file, method, apiPath, body) {
  const reservation = reserveConfirmation(file, method, apiPath, body);
  completeConfirmation(reservation, true);
  return reservation;
}

module.exports = {
  bindingFingerprint,
  TTL_MS,
  isHighRisk,
  fingerprint,
  createChallenge,
  confirmChallenge,
  reserveConfirmation,
  completeConfirmation,
  consumeConfirmation,
};
