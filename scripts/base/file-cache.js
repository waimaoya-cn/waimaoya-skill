/**
 * file-cache.js — 模版文件分层缓存（API 效率优化）v2
 *
 * 背景: 模版装修频繁调用 get-file-content（单次 250-400ms，一次装修 10+ 次串行 ≈ 4-6s）。
 *       通过分层缓存把"准确"与"高效"结合：
 *         L1 打包 schemas（docs/theme/schemas/{identity}/*.json）— 本地 0ms，仅覆盖 section 字段定义
 *         L2 file-tree develop_tree（一次 API 237ms）— 判断哪些文件被"二次开发"（开发模块文件）
 *         L3 进程内缓存（Map）— 同一脚本内重复读取去重
 *         L3.5 磁盘快照缓存（temp/_theme_cache/）— 仅缓存"未被二次开发"的文件，跨脚本/跨任务复用
 *         L4 API 实时（file-content-get）— 被二次开发的文件 / 大 JSON（home.json 等运行态）
 *
 * 🚨 缓存隔离铁律（用户规则）:
 *   - 缓存 key 必须含 shop_id + theme_id（防串台）:
 *       shop_id 从 init 数据获取（唯一标识店铺），theme_id 标识店铺内模版
 *   - 同一店铺切换不同模版 → theme_id 不同 → 缓存隔离 ✅
 *   - 更换店铺装修其他店铺模版 → shop_id 不同 → 缓存隔离 ✅
 *   - 磁盘缓存目录 temp/_theme_cache/{shop_id}/{theme_id}/…（随会话隔离）
 *
 * 核心规则（rules.md §47/§48/§49）:
 *   - 运行时禁止依赖本地模版源码（本地目录仅存在于开发机）；模版文件一律 API
 *   - section schema 优先读打包 schemas；被二次开发（develop_tree 含）的文件走 API
 *   - 🚨 语义澄清（官方定义）：is_system=true = 系统模版文件（系统自带）；false = 用户在代码编辑器自己添加的文件。
 *     它不表示"是否修改过"，更不等于二次开发。判断"是否二次开发"一律用 develop_tree（一次 file-tree）。
 *   - save 后必须 invalidate，避免读到旧数据
 *   - 磁盘快照缓存仅用于 is_system=true（系统模版文件）且未被二次开发（develop_tree 不含）的文件；
 *     用户新建文件（is_system=false）与二次开发文件一律走 API
 *
 * 用法:
 *   const fc = require('./file-cache');
 *   const { content, is_system } = await fc.getFresh(themeId, 'templates', 'home.json');
 *   fc.invalidate(themeId, 'templates', 'home.json');   // save 后调用
 *   const devTree = await fc.fetchDevelopTree(themeId);  // 一次 file-tree
 *   fc.isDeveloped(tree, 'sections', 'slider.liquid');   // 是否被二次开发
 *   const schema = fc.getSchema('new_default_theme', 'slider'); // L1 打包 schemas
 */

const path = require('path');
const fs = require('fs');
const api = require('./api-client');
const siteConfig = require('./site-config');

const SKILL_ROOT = path.join(__dirname, '..', '..');
const SCHEMAS_ROOT = path.join(SKILL_ROOT, 'docs', 'theme', 'schemas');
const DISK_CACHE_ROOT = require('./runtime-context').tempPath('_theme_cache');

// 会话级缓存（进程内）
const _memCache = new Map(); // key: `${shopId}/${themeId}/${dir}/${file}` → {content, is_system, fetchedAt}
const _devTreeCache = new Map(); // key: `${shopId}/${themeId}` → {tree, fetchedAt}

// 大 JSON / 运行态文件始终走 API（schemas 不覆盖它们；也不入磁盘快照）
const ALWAYS_FRESH = new Set(['home.json', 'product.json', 'collection.json', 'settings_data.json']);

// 获取当前店铺 ID（init 数据），失败回退 domain（会话隔离最低保证）
let _cachedShopId = null;
function getShopId() {
  if (_cachedShopId) return _cachedShopId;
  try {
    const init = siteConfig.getCurrentInitData();
    if (init && init.data && init.data.shop_id !== undefined) {
      _cachedShopId = String(init.data.shop_id);
      return _cachedShopId;
    }
  } catch (_) {}
  // 回退：domain（域名唯一标识店铺）
  const domain = siteConfig.getDomain() || 'unknown';
  return 'd:' + domain;
}

function memKey(shopId, themeId, dir, file) {
  return `${shopId}/${themeId}/${dir}/${file}`;
}

// 磁盘快照缓存路径（按 shop_id + theme_id 隔离）
function diskPath(shopId, themeId, dir, file) {
  return path.join(DISK_CACHE_ROOT, String(shopId), String(themeId), dir, file);
}

/**
 * 带缓存的文件读取（L3 进程内 → L3.5 磁盘快照 → L4 API）
 * @param {string|number} themeId
 * @param {string} dir
 * @param {string} file
 * @returns {Promise<{content: string, is_system: boolean, fromCache: boolean}>}
 */
async function getFresh(themeId, dir, file, opts = {}) {
  const shopId = getShopId();
  const key = memKey(shopId, themeId, dir, file);
  const cached = _memCache.get(key);
  if (cached && !opts.force) {
    return { ...cached, fromCache: true, cacheLevel: 'L3' };
  }

  // 🚨 L2 惰性预热：首次读取拉一次 develop_tree（全进程复用），
  //    判断"文件是否被二次开发"不再依赖逐文件 is_system，且防止磁盘快照读到旧内容。
  //    单文件高频小调用可传 opts.useDevelopTree=false 跳过（默认 true）。
  let _devFlag = false;
  const treeKey = `${shopId}/${String(themeId)}`;
  // 🚨 ALWAYS_FRESH（templates/*.json 等）永不在 develop_tree 中，跳过惰性预热省一次 API
  if (ALWAYS_FRESH.has(file)) {
    opts = { ...opts, useDevelopTree: false };
  }
  if (opts.useDevelopTree !== false) {
    if (!_devTreeCache.has(treeKey)) {
      try {
        await fetchDevelopTree(themeId);
      } catch (_) {
        // 树拉取失败不阻塞读取，退回无树模式（磁盘快照仍可用）
      }
    }
    const _devTree = _devTreeCache.get(treeKey);
    _devFlag = _devTree && _devTree.tree && isDeveloped(_devTree.tree, dir, file);
  } else {
    const _devTree = _devTreeCache.get(treeKey);
    _devFlag = _devTree && _devTree.tree && isDeveloped(_devTree.tree, dir, file);
  }

  // L3.5 磁盘快照缓存（仅非 ALWAYS_FRESH 文件；ALWAYS_FRESH 强制实时）
  // 🚨 防御：若文件已被二次开发（develop_tree 含），跳过磁盘快照（旧快照可能过期），强制走 API
  if (!opts.force && !ALWAYS_FRESH.has(file) && !_devFlag) {
    const dp = diskPath(shopId, themeId, dir, file);
    if (fs.existsSync(dp)) {
      try {
        const raw = JSON.parse(fs.readFileSync(dp, 'utf8'));
        if (raw && raw.content !== undefined) {
          const entry = { content: raw.content, is_system: raw.is_system !== false, fetchedAt: Date.now() };
          _memCache.set(key, entry);
          return { ...entry, fromCache: true, cacheLevel: 'L3.5' };
        }
      } catch (_) {}
    }
  }

  // L4 API 实时
  const r = await api.post('/api/skill/theme-liquid/get-file-content', {
    theme_id: themeId, dir_name: dir, file_name: file,
  });
  if (r.code !== 200) {
    const err = new Error(`读取失败 ${dir}/${file}: ${r.message || r.code}`);
    err.code = r.code;
    throw err;
  }
  const fc = r.data && r.data.file_content;
  const content = typeof fc === 'string' ? fc : (fc && fc.content);
  const isSystem = fc && fc.is_system !== false;
  const entry = { content, is_system: isSystem, fetchedAt: Date.now() };
  _memCache.set(key, entry);

  // 写入磁盘快照（仅系统模版文件 is_system=true 且非 ALWAYS_FRESH —— 用户新建/二次开发文件不入缓存）
  if (isSystem && !ALWAYS_FRESH.has(file)) {
    try {
      const dp = diskPath(shopId, themeId, dir, file);
      fs.mkdirSync(path.dirname(dp), { recursive: true });
      fs.writeFileSync(dp, JSON.stringify({ content, is_system: true }), 'utf8');
    } catch (_) {}
  }
  return { ...entry, fromCache: false, cacheLevel: 'L4' };
}

/**
 * 失效缓存（save 后必须调用）— 进程内 + 磁盘快照
 */
function invalidate(themeId, dir, file) {
  const shopId = getShopId();
  _memCache.delete(memKey(shopId, themeId, dir, file));
  const dp = diskPath(shopId, themeId, dir, file);
  try { if (fs.existsSync(dp)) fs.unlinkSync(dp); } catch (_) {}
  // 🚨 就地更新 develop_tree：保存后该文件已成为二次开发文件，
  //    直接补进缓存树（避免旧树把它误判为系统文件、复用磁盘快照）
  markDeveloped(themeId, dir, file);
}

/**
 * 就地标记某文件为"已二次开发"（写入缓存的 develop_tree）
 * 保存后调用，避免旧树过期导致误判；无需重拉 file-tree API。
 */
function markDeveloped(themeId, dir, file) {
  const shopId = getShopId();
  const key = `${shopId}/${String(themeId)}`;
  const entry = _devTreeCache.get(key);
  if (!entry || !entry.tree) return;
  if (!entry.tree.develop_tree) entry.tree.develop_tree = {};
  if (!Array.isArray(entry.tree.develop_tree[dir])) entry.tree.develop_tree[dir] = [];
  if (!entry.tree.develop_tree[dir].includes(file)) {
    entry.tree.develop_tree[dir].push(file);
  }
}

/**
 * 获取文件树（L2，一次 API，进程内缓存，按 shop+theme 隔离）
 * @returns {Promise<{final_tree: object, develop_tree: object}>}
 */
async function fetchDevelopTree(themeId, opts = {}) {
  const shopId = getShopId();
  const key = `${shopId}/${String(themeId)}`;
  const cached = _devTreeCache.get(key);
  if (cached && !opts.force) return cached.tree;
  const r = await api.get(`/api/skill/theme-liquid/get-file-tree?theme_id=${themeId}`);
  if (r.code !== 200) {
    const err = new Error(`获取文件树失败: ${r.message || r.code}`);
    err.code = r.code;
    throw err;
  }
  const tree = r.data && r.data.tree;
  _devTreeCache.set(key, { tree, fetchedAt: Date.now() });
  return tree;
}

/**
 * 该文件是否被二次开发（develop_tree 中包含 = 被修改过，需 API 实时）
 */
function isDeveloped(tree, dir, file) {
  const dev = tree && tree.develop_tree;
  if (!dev) return false;
  const list = dev[dir] || [];
  return list.includes(file);
}

/**
 * L1: 从打包 schemas 读取 section 字段定义（本地 0ms）
 */
function getSchema(identity, sectionType) {
  const fp = path.join(SCHEMAS_ROOT, identity, require('./runtime-protocol').schemaFileStem(sectionType) + '.json');
  if (!fs.existsSync(fp)) return null;
  try {
    return require('./runtime-protocol').readRuntimeJson(fp);
  } catch (e) {
    return null;
  }
}

/**
 * 判断 section.liquid 是否可安全使用打包 schemas（L1）
 * 规则: 文件未被二次开发 && 不在 always-fresh 名单 && schemas 有该 section
 */
function canUseSchema(tree, identity, sectionType, dir = 'sections', file = sectionType + '.liquid') {
  if (ALWAYS_FRESH.has(file)) return false;
  if (isDeveloped(tree, dir, file)) return false;
  return getSchema(identity, sectionType) !== null;
}

module.exports = {
  getFresh,
  invalidate,
  fetchDevelopTree,
  isDeveloped,
  markDeveloped,
  getSchema,
  canUseSchema,
  getShopId,
  ALWAYS_FRESH,
};
