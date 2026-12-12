require('./legacy-compat').importLegacyEnvironment();
/**
 * WaiMaoYa Skill 运行上下文。
 *
 * 统一处理跨 Agent 会话标识、Skill temp 命名空间、安全路径和原子写入。
 * 所有 Skill 自产临时文件应写入 getTempRoot() 下；用户明确传入的外部文件不受此约束。
 */

const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const INTERNAL_TEMP_ROOT = path.join(SKILL_ROOT, 'temp');
const EXTERNAL_TEMP_ROOT = path.join(os.tmpdir(), require('../../package.json').name);
const SESSION_ENV_KEYS = [
  'WAI_MAO_YA_SESSION',
  'CODEX_THREAD_ID',
  'AGENT_SESSION_ID',
  'OPENAI_SESSION_ID',
  'CLAUDE_SESSION_ID',
  'CURSOR_SESSION_ID',
  'GEMINI_SESSION_ID',
  'WINDSURF_SESSION_ID',
  'COPILOT_SESSION_ID',
  'CLINE_SESSION_ID',
];

function hash(value, length = 12) {
  return crypto.createHash('sha256').update(String(value)).digest('hex').slice(0, length);
}

function safeSegment(value, fallback = 'default') {
  const raw = String(value == null ? '' : value).trim();
  if (!raw) return fallback;
  const readable = raw
    .normalize('NFKC')
    .replace(/[^A-Za-z0-9_.-]+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 48) || fallback;
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(readable);
  const exactSafe = !reserved && raw === readable && raw.length <= 64 && raw !== '.' && raw !== '..';
  return exactSafe ? readable : `${reserved ? fallback : readable}-${hash(raw)}`;
}

function getSessionContext() {
  for (const key of SESSION_ENV_KEYS) {
    const value = process.env[key];
    if (value && String(value).trim()) {
      return { id: safeSegment(value), raw: String(value).trim(), source: key, explicit: true };
    }
  }
  return { id: 'default', raw: 'default', source: 'fallback', explicit: false };
}

function ensurePrivateDir(dir) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  try { fs.chmodSync(dir, 0o700); } catch (_) { /* Windows ACL 由当前用户目录继承 */ }
  return dir;
}

function configuredTempRoot() {
  const explicit = process.env.WAI_MAO_YA_TEMP_DIR || process.env.AGENT_TEMP_DIR;
  return explicit ? path.resolve(explicit) : null;
}

function createSessionRoot(base) {
  return ensurePrivateDir(path.join(base, 'sessions', getSessionContext().id));
}

/** All runtime output is external to the distributable Skill, on every platform. */
function realTarget(value) {
  let current=path.resolve(value),tail=[];
  while(!fs.existsSync(current)){const parent=path.dirname(current);if(parent===current)break;tail.unshift(path.basename(current));current=parent;}
  return path.join(fs.realpathSync(current),...tail);
}
function inside(root,target) {
  const rel=path.relative(root,target);
  return rel==='' || (!rel.startsWith('..'+path.sep) && rel!=='..' && !path.isAbsolute(rel));
}
function assertExternalTemp(value) {
  if(inside(realTarget(SKILL_ROOT),realTarget(value)))throw Error('Runtime temp must be outside the Skill directory');
  return value;
}
function getTempRoot() {
  const base=assertExternalTemp(configuredTempRoot()||EXTERNAL_TEMP_ROOT);
  const target=path.join(base,'sessions',getSessionContext().id);
  assertExternalTemp(target);
  return createSessionRoot(base);
}

function tempPath(...segments) {
  const root = getTempRoot();
  const target = path.resolve(root, ...segments.map((x) => String(x)));
  const rel = path.relative(root, target);
  if (rel==='..' || rel.startsWith('..'+path.sep) || path.isAbsolute(rel) || !inside(realTarget(root),realTarget(target))) {
    throw new Error(`临时路径越界: ${target}`);
  }
  return target;
}

function resolveRuntimePath(input) {
  const value = String(input || '');
  const normalized = value.replace(/\\/g, '/');
  if (normalized === 'temp') return getTempRoot();
  if (normalized.startsWith('temp/')) return tempPath(normalized.slice(5));
  return path.resolve(value);
}

function rewriteProcessArgvTempPaths() {
  process.argv = process.argv.map((arg, index) => {
    if (index < 2 || typeof arg !== 'string') return arg;
    const equal = arg.indexOf('=');
    if (equal > 0 && arg.startsWith('--')) {
      const value = arg.slice(equal + 1);
      const normalized = value.replace(/\\/g, '/');
      if (normalized === 'temp' || normalized.startsWith('temp/')) {
        return arg.slice(0, equal + 1) + resolveRuntimePath(value);
      }
      return arg;
    }
    const normalized = arg.replace(/\\/g, '/');
    return normalized === 'temp' || normalized.startsWith('temp/') ? resolveRuntimePath(arg) : arg;
  });
}

function atomicWriteFile(file, data, options = 'utf8') {
  const dir = ensurePrivateDir(path.dirname(file));
  const tmp = path.join(dir, `.${path.basename(file)}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`);
  fs.writeFileSync(tmp, data, options);
  try { fs.chmodSync(tmp, 0o600); } catch (_) {}
  fs.renameSync(tmp, file);
  try { fs.chmodSync(file, 0o600); } catch (_) {}
}

function atomicWriteJson(file, value) {
  atomicWriteFile(file, JSON.stringify(value, null, 2), 'utf8');
}

// 加载本模块的脚本自动获得 temp/... CLI 参数的会话化兼容。
rewriteProcessArgvTempPaths();

module.exports = {
  SKILL_ROOT,
  BASE_TEMP_ROOT: EXTERNAL_TEMP_ROOT,
  assertExternalTemp,
  INTERNAL_TEMP_ROOT,
  EXTERNAL_TEMP_ROOT,
  SESSION_ENV_KEYS,
  safeSegment,
  getSessionContext,
  getTempRoot,
  configuredTempRoot,
  tempPath,
  resolveRuntimePath,
  rewriteProcessArgvTempPaths,
  ensurePrivateDir,
  atomicWriteFile,
  atomicWriteJson,
};
