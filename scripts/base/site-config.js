require('./legacy-compat').importLegacyEnvironment();
const fs = require('fs');
const path = require('path');
const os = require('os');
const {
  getSessionContext,
  ensurePrivateDir,
  atomicWriteFile,
  atomicWriteJson,
} = require('./runtime-context');

/**
 * 持久数据目录（独立于 Skill 版本）。
 * WAI_MAO_YA_SHARED_DIR/WAI_MAO_YA_DATA_DIR 的语义都是“最终 waimaoya-shared 目录”，不再暗中追加层级。
 */
function platformDataRoot(platform = process.platform, home = os.homedir(), env = process.env) {
  if (platform === 'win32') {
    return path.join(env.LOCALAPPDATA || path.join(home, 'AppData', 'Local'), 'WaiMaoYa', 'waimaoya-shared');
  }
  if (platform === 'darwin') {
    return path.join(home, 'Library', 'Application Support', 'WaiMaoYa', 'waimaoya-shared');
  }
  return path.join(env.XDG_DATA_HOME || path.join(home, '.local', 'share'), 'waimaoya', 'waimaoya-shared');
}

function resolveDataRoot(options = {}) {
  const env = require('./legacy-compat').importLegacyEnvironment(options.env || process.env);
  const home = options.home || os.homedir();
  const platform = options.platform || process.platform;
  const exists = options.exists || fs.existsSync;
  const explicit = env.WAI_MAO_YA_SHARED_DIR || env.WAI_MAO_YA_DATA_DIR;
  if (explicit) return path.resolve(explicit);
  const old = require('./legacy-compat').legacyPathParts();
  if (env.OPENCLAW_HOME) {
    const neutral = path.join(path.resolve(env.OPENCLAW_HOME), 'data', 'waimaoya-shared');
    const previous = path.join(path.resolve(env.OPENCLAW_HOME), 'data', old.shared);
    return !exists(neutral) && exists(previous) ? previous : neutral;
  }

  // v4.10.0 及更早版本默认写入 ~/.codex。已有用户继续读取原目录，
  // 新安装则使用与 Agent 无关的操作系统数据目录。
  const neutral = platformDataRoot(platform, home, env);
  const legacyCodex = path.join(home, '.codex', 'data', 'waimaoya-shared');
  if (exists(neutral)) return neutral;
  if (exists(legacyCodex)) return legacyCodex;
  const previousPlatform = platform === 'win32'
    ? path.join(env.LOCALAPPDATA || path.join(home, 'AppData', 'Local'), old.title, old.shared)
    : platform === 'darwin'
      ? path.join(home, 'Library', 'Application Support', old.title, old.shared)
      : path.join(env.XDG_DATA_HOME || path.join(home, '.local', 'share'), old.lower, old.shared);
  for (const previous of [previousPlatform, path.join(home, '.codex', 'data', old.shared)]) {
    if (exists(previous)) return previous;
  }
  return neutral;
}

// 兼容旧调用方名称；新代码请使用 resolveDataRoot。
const resolveLobsterAIDir = resolveDataRoot;
const DATA_ROOT = require('./runtime-context').assertExternalTemp(resolveDataRoot());
const SESSIONS_DIR = path.join(DATA_ROOT, 'sessions');
const LEGACY_DEFAULT_SESSION = path.join(SESSIONS_DIR, 'current_default.txt');
const INIT_DATA_TTL_MS = 60 * 60 * 1000;

function sessionId() {
  return getSessionContext().id;
}

function safeDomain(domain) {
  const value = String(domain || '').trim().toLowerCase();
  if (!value || value === '.' || value === '..' || value.length > 253) throw new Error('无效域名');
  if (!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(value)) {
    throw new Error('域名包含非法字符');
  }
  return value;
}

function sessionDir() {
  return path.join(SESSIONS_DIR, '_sessions', sessionId());
}

function sessionConfigPath() {
  return path.join(sessionDir(), 'config.json');
}

function getSessionConfig() {
  try {
    const file = sessionConfigPath();
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) { return null; }
}

function sessionPointerFile() {
  return path.join(SESSIONS_DIR, `current_${sessionId()}.txt`);
}

function getDomain() {
  if (process.env.WAI_MAO_YA_DOMAIN) {
    try { return safeDomain(process.env.WAI_MAO_YA_DOMAIN); } catch (_) { return null; }
  }
  const config = getSessionConfig();
  if (config && config.domain) return config.domain;
  // A new explicit Agent session must not inherit another session's legacy default shop.
  for (const file of [sessionPointerFile()]) {
    try {
      const value = fs.readFileSync(file, 'utf8').trim();
      if (value) return safeDomain(value);
    } catch (_) {}
  }
  return null;
}

function setDomain(domain) {
  ensurePrivateDir(SESSIONS_DIR);
  atomicWriteFile(sessionPointerFile(), safeDomain(domain), 'utf8');
}

function domainDir(domain) {
  return path.join(SESSIONS_DIR, safeDomain(domain));
}

/** 兼容读取历史域名级配置；新保存的 Token 只写会话配置。 */
function getConfig(domain) {
  try {
    const file = path.join(domainDir(domain), 'config.json');
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) { return null; }
}

function getCurrentConfig() {
  const requestedDomain = process.env.WAI_MAO_YA_DOMAIN ? getDomain() : null;
  const sessionConfig = getSessionConfig();
  if (sessionConfig && sessionConfig.url && sessionConfig.token) {
    if (!requestedDomain || requestedDomain === sessionConfig.domain) return sessionConfig;
    return null;
  }
  const domain = requestedDomain || getDomain();
  if (!domain) return null;
  const legacy = getConfig(domain);
  return legacy && legacy.url && legacy.token ? legacy : null;
}

function saveConfig(domain, url, token) {
  const normalizedDomain = safeDomain(domain);
  const updatedAt = new Date().toISOString();
  ensurePrivateDir(sessionDir());
  atomicWriteJson(sessionConfigPath(), { domain: normalizedDomain, url, token, updatedAt, bindingId: require('crypto').randomUUID() });
  const cachedInit = path.join(sessionDir(), 'init-data.json');
  if (fs.existsSync(cachedInit)) fs.unlinkSync(cachedInit);
  setDomain(normalizedDomain);

  // 域名级目录只保留无密钥元数据，兼容 init-data 缓存和旧目录结构。
  const dir = ensurePrivateDir(domainDir(normalizedDomain));
  atomicWriteJson(path.join(dir, 'site.json'), { domain: normalizedDomain, url, updatedAt });
}

function isConfigured() {
  const config = getCurrentConfig();
  return !!(config && config.url && config.token);
}

function isDomainConfigured(domain) {
  const current = getSessionConfig();
  if (current && current.domain === safeDomain(domain) && current.url && current.token) return true;
  const legacy = getConfig(domain);
  return !!(legacy && legacy.url && legacy.token);
}

function initDataFile(domain) {
  const current = getSessionConfig();
  if (current && current.domain === safeDomain(domain)) return path.join(sessionDir(), 'init-data.json');
  return path.join(domainDir(domain), 'init-data.json');
}

function saveInitData(domain, data) {
  ensurePrivateDir(domainDir(domain));
  atomicWriteJson(initDataFile(domain), { data, updatedAt: new Date().toISOString() });
}

function getInitData(domain) {
  try {
    const file = initDataFile(domain);
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (_) { return null; }
}

function getCurrentInitData() {
  const domain = getDomain();
  return domain ? getInitData(domain) : null;
}

function isInitDataFresh(domain) {
  const value = getInitData(domain);
  if (!value || !value.updatedAt) return false;
  const age = Date.now() - Date.parse(value.updatedAt);
  return Number.isFinite(age) && age >= 0 && age < INIT_DATA_TTL_MS;
}

function isCurrentInitDataFresh() {
  const domain = getDomain();
  return !!domain && isInitDataFresh(domain);
}

function getInitDataWithAge(domain) {
  const value = getInitData(domain);
  if (!value || !value.updatedAt) return null;
  const age = Date.now() - Date.parse(value.updatedAt);
  return { ...value, _age: age, _fresh: Number.isFinite(age) && age >= 0 && age < INIT_DATA_TTL_MS };
}

async function refreshInitData() {
  const domain = getDomain();
  if (!domain) throw new Error('未配置域名');
  const siteConfig = getCurrentConfig();
  if (!siteConfig?.url || !siteConfig?.token) throw new Error('未配置站点信息');
  const transport = require('./transport');
  const baseUrl = new URL(siteConfig.url);
  const apiPath = baseUrl.pathname.replace(/\/$/, '') + '/api/skill/base/init';
  const result = await transport.request({
    method: 'GET',
    url: baseUrl.origin + apiPath,
    headers: { 'skill-access-token': siteConfig.token, 'Content-Type': 'application/json' },
    timeoutMs: 30000,
  });
  if (result.ok && result.code === 200 && result.data) {
    saveInitData(domain, result.data);
    return { ok: true, data: result.data };
  }
  return { ok: false, error: '站点初始化失败，请检查配置、权限与服务状态', code: result.code, status: result.status };
}

function hasInitData() {
  return !!getCurrentInitData();
}

module.exports = {
  getDomain,
  setDomain,
  getConfig,
  getCurrentConfig,
  saveConfig,
  saveInitData,
  getInitData,
  getCurrentInitData,
  hasInitData,
  isInitDataFresh,
  isCurrentInitDataFresh,
  getInitDataWithAge,
  refreshInitData,
  isConfigured,
  isDomainConfigured,
  resolveDataRoot,
  platformDataRoot,
  resolveLobsterAIDir,
  getSessionId: sessionId,
  getSessionConfig,
  getSessionContext,
};
