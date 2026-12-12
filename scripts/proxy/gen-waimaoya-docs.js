/* eslint-disable */
/**
 * gen-waimaoya-docs.js — 从 PLUGIN_TABLE_FROM_EXPORT SQL dump + addons 路由文件生成系统功能/插件介绍文档
 *
 * 用法：
 *   node scripts/proxy/gen-waimaoya-docs.js <sql文件路径> [--router=<addons路由目录>]
 * 输出：
 *   docs/waimaoya.md            系统功能介绍入口（纯功能介绍，无 API）
 *   docs/waimaoya/plugins.json  插件详情（顶层对象，key=identity；含 pages 页面子项）
 *
 * 说明：
 *   - plugins.json 为自动生成区，可重复运行重新生成；手工维护的插件分篇介绍
 *     写 docs/waimaoya/plugins/<identity>.md，重跑脚本不会触碰。
 *   - SQL 字符串字面量按 MySQL 转义规则反转义；i18n JSON 包装的
 *     name/description 自动解码取中文 name 字段。
 *   - 页面解析：identity 取路由 perm 第一个点前前缀（与 PLUGIN_TABLE_FROM_EXPORT 一致）；
 *     页面名称取值顺序：name 行尾注释 → meta.title 行尾注释 → name 值 → path。
 *     注释块/被注释行内的路由跳过；同 identity 同 path 去重保留首个。
 *     无 perm 或 perm 前缀不在 plugins.json → exit 2。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');

/* ---------- SQL 解析 ---------- */
function unescapeSqlLiteral(s) {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' && i + 1 < s.length) {
      const n = s[i + 1];
      if (n === 'n') { out += '\n'; i++; }
      else if (n === 't') { out += '\t'; i++; }
      else if (n === 'r') { out += '\r'; i++; }
      else if (n === '\\') { out += '\\'; i++; }
      else if (n === "'") { out += "'"; i++; }
      else if (n === '"') { out += '"'; i++; }
      else { out += '\\'; }
    } else {
      out += c;
    }
  }
  return out;
}

function sqlValue(raw) {
  const t = raw.trim();
  if (t === 'NULL') return null;
  if (t.startsWith("'") && t.endsWith("'") && t.length >= 2) {
    return unescapeSqlLiteral(t.slice(1, -1));
  }
  return t;
}

function decodeI18n(v) {
  if (typeof v !== 'string') return v;
  const t = v.trim();
  if (t.startsWith('{') && t.endsWith('}')) {
    try {
      const j = JSON.parse(t);
      if (j && typeof j.name === 'string') return j.name;
      if (j && typeof j === 'object') {
        const first = Object.values(j).find((x) => typeof x === 'string');
        if (first) return first;
      }
      return t;
    } catch (_) { return t; }
  }
  return v;
}

function parseRows(sql) {
  const lines = sql.split(/\r?\n/);
  const rows = [];
  let cur = null;
  for (const l of lines) {
    if (l.includes('INSERT INTO')) { cur = []; continue; }
    if (cur === null) continue;
    if (l.trim().startsWith('(')) cur.push(l.trim());
    if (/\);?\s*$/.test(l.trim())) {
      rows.push(...cur);
      cur = null;
    }
  }
  const out = [];
  const fields = ['id', 'identity', 'name', 'img', 'addons_type', 'type', 'description', 'status', 'version', 'latest_version', 'install_status', 'updated_at', 'created_at', 'pay_type', 'is_forever', 'price_info', 'buy_type'];
  for (const line of rows) {
    const body = line.replace(/^\(/, '').replace(/\);?\s*$/, '');
    const parts = [];
    let curPart = '', inStr = false;
    for (let i = 0; i < body.length; i++) {
      const c = body[i];
      if (inStr) {
        curPart += c;
        if (c === '\\' && i + 1 < body.length) { curPart += body[i + 1]; i++; continue; }
        if (c === "'") inStr = false;
      } else if (c === "'") { inStr = true; curPart += c; }
      else if (c === ',') { parts.push(curPart.trim()); curPart = ''; }
      else { curPart += c; }
    }
    parts.push(curPart.trim());
    if (parts.length < fields.length) continue;
    const r = {};
    fields.forEach((f, i) => { r[f] = sqlValue(parts[i]); });
    r.id = Number(r.id);
    r.addons_type = Number(r.addons_type);
    r.type = Number(r.type);
    r.name = decodeI18n(r.name);
    r.description = decodeI18n(r.description);
    out.push(r);
  }
  return out;
}

/* ---------- 路由解析 ---------- */
function cleanRouteSource(text) {
  // 1) 移除块注释（含整段注释掉的路由）
  let t = text.replace(/\/\*[\s\S]*?\*\//g, '');
  // 2) 移除"整行被注释"的代码行（以 // 开头），保留行尾注释
  t = t.split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
  return t;
}

function extractRouteObjects(text) {
  const objs = [];
  let depth = 0, start = -1, i = 0, inStr = false, strCh = '';
  while (i < text.length) {
    const c = text[i];
    if (inStr) {
      if (c === '\\') { i += 2; continue; }
      if (c === strCh) inStr = false;
      i++; continue;
    }
    // 注释感知：跳过分号注释与块注释，注释内引号/花括号不干扰边界
    if (c === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '/' && text[i + 1] === '*') { i += 2; while (i + 1 < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++; i += 2; continue; }
    if (c === "'" || c === '"') { inStr = true; strCh = c; i++; continue; }
    if (c === '{') { if (depth === 0) start = i; depth++; }
    else if (c === '}') { depth--; if (depth === 0 && start >= 0) { objs.push(text.slice(start, i + 1)); start = -1; } }
    i++;
  }
  return objs;
}

function cleanComment(c) {
  return String(c || '').replace(/^['"]|['"]\s*,?\s*$/g, '').replace(/\s*,\s*$/, '').replace(/^\s*-\s*/, '').trim();
}

function isTechnicalName(s) {
  return typeof s === 'string' && /^[a-zA-Z0-9_\-]+$/.test(s) && /[_-]/.test(s);
}

const SEG_MAP = {
  setting: '设置', config: '设置', configuration: '设置', basic: '基础设置',
  list: '列表', info: '详情', detail: '详情', add: '新建', create: '新建', edit: '编辑',
  manage: '管理', management: '管理', template: '模板', translate: '翻译', translation: '翻译',
  export: '导出', import: '导入', task: '任务', history: '历史', log: '日志',
  review: '评论', category: '分类', product: '商品', article: '文章', collection: '专辑',
  page: '页面', batch: '批量', search: '搜索', report: '报表', type: '类型',
  seo: 'SEO', computed: '计算', theme: '主题', api: 'API', permission: '权限', role: '角色',
  user: '用户', member: '会员', order: '订单', coupon: '优惠券', code: '代码',
  notify: '通知', message: '消息', mail: '邮件', sms: '短信', file: '文件',
  image: '图片', video: '视频', data: '数据', sync: '同步', custom: '自定义',
  advance: '高级', advanced: '高级', general: '常规', publish: '发布', preview: '预览',
  blog: '博客', blog_article: '博客文章', blog_collection: '博客专辑', 'blog-article': '博客文章', 'blog-collection': '博客专辑',
  menu: '菜单', nav: '导航', banner: '横幅', payment: '支付', shipping: '物流', tax: '税费',
  group: '分组', tag: '标签', brand: '品牌', price: '价格', stock: '库存', sku: 'SKU'
};

function guessNameFromPath(p) {
  const segs = String(p || '').split('/').filter(Boolean).slice(2);
  const last = (segs[segs.length - 1] || '').toLowerCase();
  return SEG_MAP[last] || '';
}

function parseRoute(obj) {
  const pathM = obj.match(/path\s*:\s*(["'])([^"']+)\1/);
  const permM = obj.match(/perm\s*:\s*(["'])([^"']+)\1/);
  const nameM = obj.match(/name\s*:\s*(["'])((?:[^\\'"]|\\.)*?)\1/);
  const nameCommentM = obj.match(/name\s*:\s*(["'])((?:[^\\'"]|\\.)*?)\1\s*,?\s*\/\/(.*)$/m);
  const metaM = obj.match(/meta\s*:\s*\{([\s\S]*?)\}/);
  let titleComment = '';
  if (metaM) {
    const tm = metaM[1].match(/title\s*:\s*(["'])((?:[^\\'"]|\\.)*?)\1\s*,?\s*\/\/(.*)$/m);
    if (tm) titleComment = cleanComment(tm[3]);
  }
  const nameVal = nameM ? nameM[2] : '';
  const nameComment = nameCommentM ? cleanComment(nameCommentM[3]) : '';
  let pageName = nameComment || titleComment || nameVal || (pathM ? pathM[2] : '');
  if (nameComment === '' && titleComment === '' && isTechnicalName(nameVal)) {
    pageName = guessNameFromPath(pathM ? pathM[2] : '') || nameVal;
  }
  return {
    path: pathM ? pathM[2] : '',
    perm: permM ? permM[2] : '',
    name: pageName
  };
}

function parseRouter(dir, idSet, nameMap) {
  if (!fs.existsSync(dir)) return { pages: {}, warnings: [], fatal: [] };
  const files = fs.readdirSync(dir).filter((f) => /\.js$/i.test(f) && f.toLowerCase() !== 'index.js');
  const pages = {};   // identity -> [{path,name}]
  const warnings = [];
  const fatal = [];
  let total = 0;
  for (const f of files) {
    // identity 判定优先文件名（去 .js/_addon 后缀、忽略大小写）；文件名不命中再按 perm 前缀
    const fileId = idSet.has(f.replace(/\.js$/i, '').replace(/_addon$/i, '').toLowerCase()) ? f.replace(/\.js$/i, '').replace(/_addon$/i, '').toLowerCase() : null;
    const text = cleanRouteSource(fs.readFileSync(path.join(dir, f), 'utf8'));
    const objs = extractRouteObjects(text);
    for (const obj of objs) {
      if (!/path\s*:/.test(obj)) continue;
      const r = parseRoute(obj);
      if (!r.path) { warnings.push(f + ': 路由缺 path'); continue; }
      if (!r.perm) { warnings.push(f + ': 路由缺 perm（' + r.path + '）'); continue; }
      const identity = fileId || r.perm.split('.')[0];
      if (!idSet.has(identity)) {
        fatal.push(f + ': perm 前缀 ' + identity + ' 不在 plugins.json（' + r.path + '）');
        continue;
      }
      let pageName = r.name;
      if (isTechnicalName(pageName)) {
        const g = guessNameFromPath(r.path);
        if (g) pageName = g;
        else if ((String(r.path).split('/').filter(Boolean).length) <= 2 && nameMap && nameMap[identity]) {
          pageName = nameMap[identity];
        }
      }
      const seg1 = String(r.path).split('/').filter(Boolean)[1];
      if (seg1 && idSet.has(seg1) && seg1 !== identity) {
        warnings.push(f + ': path 首段 ' + seg1 + ' ≠ identity ' + identity + '（' + r.path + '，属命名空间别名则正常）');
      }
      if (!pages[identity]) pages[identity] = [];
      if (!pages[identity].some((p) => p.path === r.path)) {
        pages[identity].push({ path: r.path, name: pageName });
        total++;
      }
    }
  }
  return { pages, warnings, fatal, total };
}

/* ---------- 菜单 / 多语言名称 ---------- */
function parseMenuFile(file) {
  let code = fs.readFileSync(file, 'utf8');
  code = code.replace(/export\s+default\s*/, '');
  return eval('(' + code + ')');
}

function collectMenuEntries(obj, out) {
  if (!obj || typeof obj !== 'object') return;
  for (const v of Object.values(obj)) {
    if (!v || typeof v !== 'object') continue;
    if (typeof v.path === 'string') {
      if (!out[v.path]) out[v.path] = { name: v.name || '', title: v.title || '' };
      if (v.children) collectMenuEntries(v.children, out);
    } else {
      collectMenuEntries(v, out);
    }
  }
}

function flattenLang(j) {
  const map = {};
  (function walk(o) {
    if (!o || typeof o !== 'object') return;
    if (typeof o.key === 'string' && typeof o.text === 'string') { map[o.key] = o.text; return; }
    for (const v of Object.values(o)) walk(v);
  })(j);
  return map;
}

function enrichPageNames(pagesMap, menuDir, langDir) {
  if (!fs.existsSync(menuDir)) return { hit: 0, miss: 0, transl: 0, pages: 0 };
  const menu = {};
  for (const f of fs.readdirSync(menuDir)) {
    if (!/\.js$/i.test(f) || f.toLowerCase() === 'index.js') continue;
    try { collectMenuEntries(parseMenuFile(require('path').join(menuDir, f)), menu); } catch (_) {}
  }
  const readLang = (n) => {
    try { return flattenLang(JSON.parse(fs.readFileSync(require('path').join(langDir, n), 'utf8'))); } catch (_) { return {}; }
  };
  const cn = readLang('site_lang_cn.json');
  const en = readLang('site_lang_en.json');
  const tw = readLang('site_lang_tw.json');
  let hit = 0, miss = 0, transl = 0, pages = 0;
  for (const arr of Object.values(pagesMap)) {
    for (const p of arr) {
      pages++;
      const m = menu[p.path];
      if (!m) { miss++; continue; }
      hit++;
      const key = m.name || m.title || '';
      const text = cn[key] || (typeof p.name === 'string' ? p.name : '');
      p.name = { text: text, lang_params: { en: en[key] || '', tw: tw[key] || '' } };
      if (cn[key]) transl++;
    }
  }
  return { hit, miss, transl, pages };
}

/* ---------- 店铺类型 ---------- */
function splitSqlTuple(line) {
  const body = line.replace(/^\(/, '').replace(/\);?\s*$/, '');
  const parts = [];
  let curPart = '', inStr = false;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (inStr) {
      curPart += c;
      if (c === '\\' && i + 1 < body.length) { curPart += body[i + 1]; i++; continue; }
      if (c === "'") inStr = false;
    } else if (c === "'") { inStr = true; curPart += c; }
    else if (c === ',') { parts.push(curPart.trim()); curPart = ''; }
    else { curPart += c; }
  }
  parts.push(curPart.trim());
  return parts;
}

function parseShopTypeMap(sql) {
  const lines = sql.split(/\r?\n/);
  const tuples = [];
  let cur = null;
  for (const l of lines) {
    if (l.includes('INSERT INTO')) { cur = []; continue; }
    if (cur === null) continue;
    if (l.trim().startsWith('(')) cur.push(l.trim());
    if (/\);?\s*$/.test(l.trim())) { tuples.push(...cur); cur = null; }
  }
  const map = {}; // addons_id -> Set(shop_type)
  for (const line of tuples) {
    const p = splitSqlTuple(line);
    const aid = Number(p[1]), st = Number(p[2]);
    if (!map[aid]) map[aid] = new Set();
    map[aid].add(st);
  }
  return map;
}

/* ---------- 生成 ---------- */
function buildPluginsJson(rows, pagesMap, shopTypeMap) {
  const sorted = rows.slice().sort((a, b) => (a.addons_type - b.addons_type) || (a.type - b.type) || a.identity.localeCompare(b.identity));
  const obj = {};
  for (const r of sorted) {
    const entry = {
      name: r.name === null ? '' : r.name,
      addons_type: r.addons_type,
      type: r.type,
      description: r.description === null ? '' : r.description
    };
    const st = shopTypeMap ? (shopTypeMap[r.id] || new Set()) : new Set();
    entry.is_b2c = st.has(10);
    entry.is_b2b = st.has(20);
    const ps = pagesMap ? pagesMap[r.identity] : undefined;
    if (ps && ps.length) entry.pages = ps;
    obj[r.identity] = entry;
  }
  return JSON.stringify(obj, null, 2) + '\n';
}

function buildPluginsReadme() {
  const L = [];
  L.push('# docs/waimaoya/plugins/ 插件分篇目录');
  L.push('');
  L.push('本目录用于存放**可选**的插件介绍/使用分篇（手工维护），与自动生成的 [plugins.json](../plugins.json) / [plugins.md](../plugins.md) 分离。');
  L.push('');
  L.push('## 约定');
  L.push('');
  L.push('- 每个插件一篇：docs/waimaoya/plugins/<identity>.md（identity 见 plugins.json 的 key，如 google、aiproduct、new_default_theme_b2b）。');
  L.push('- 文件由人工编写，scripts/proxy/gen-waimaoya-docs.js 重跑时**不会覆盖**本目录任何文件。');
  L.push('- 当前尚未创建任何分篇；需要时按需新增，并在 ../waimaoya.md 或插件总表登记。');
  L.push('');
  L.push('## 分篇模板');
  L.push('');
  L.push('```markdown');
  L.push('# <插件名>（<identity>）');
  L.push('');
  L.push('> 插件类型：type <n>（<类型名>）｜ 页面：<页面数>');
  L.push('');
  L.push('## 功能简介');
  L.push('');
  L.push('## 使用说明');
  L.push('');
  L.push('## 相关页面');
  L.push('');
  L.push('| path | 页面名称 |');
  L.push('|------|------|');
  L.push('');
  L.push('```');
  L.push('');
  return L.join("\n");
}
const MODULE_NAMES = { products: "商品", quote: "询盘", order: "订单", customer: "顾客", shop: "店铺", finance: "财务", addons: "应用", ai_menu: "AI", discount: "折扣", setting: "设置", statistics: "数据", themeConfig: "装修配置" };
const MODULE_SHOP_TYPE = { products: [true, true], quote: [false, true], order: [true, false], customer: [true, true], shop: [true, true], finance: [true, true], addons: [true, true], ai_menu: [true, true], discount: [true, false], setting: [true, true], statistics: [true, true], themeConfig: [true, true] };
const MODULE_LANG_KEY = { products: "product", quote: "enquiry", order: "order", customer: "customer", shop: "shop", finance: "finance", addons: "addon", discount: "discount", setting: "setting", statistics: "data" };
const SETTING_B2C_ONLY = ["/setting/payment/detail", "/setting/payment/list", "/setting/trade/config", "/setting/tax/basic", "/setting/tax/basic/country", "/setting/tax/custom", "/setting/tax/config", "/setting/country/config", "/setting/shipping/list", "/setting/shipping/add"];

function pageShopType(identity, p) {
  switch (identity) {
    case "order":
    case "discount": return [true, false];
    case "quote": return [false, true];
    case "products": return p.startsWith("/products/reviews") ? [true, false] : [true, true];
    case "statistics": return (p === "/statistics/order" || p === "/statistics/product/data") ? [true, false] : [true, true];
    case "setting":
      if (p === "/setting/shopInfo/base-B2B") return [false, true];
      if (SETTING_B2C_ONLY.indexOf(p) >= 0) return [true, false];
      return [true, true];
    default: return [true, true];
  }
}

function extractBalanced(text, openIdx, openCh, closeCh) {
  let depth = 0, i = openIdx, inStr = false, strCh = "";
  while (i < text.length) {
    const c = text[i];
    if (inStr) {
      if (c === '\\') { i += 2; continue; }
      if (c === strCh) inStr = false;
      i++; continue;
    }
    if (c === "/" && text[i + 1] === "/") { while (i < text.length && text[i] !== "\n") i++; continue; }
    if (c === "/" && text[i + 1] === "*") { i += 2; while (i + 1 < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++; i += 2; continue; }
    if (c === "'" || c === '"') { inStr = true; strCh = c; i++; continue; }
    if (c === openCh) depth++;
    else if (c === closeCh) { depth--; if (depth === 0) return text.slice(openIdx, i + 1); }
    i++;
  }
  return "";
}

function cleanDesc(s) { return String(s || "").replace(/^\s*[-:：]?\s*/, "").trim(); }

function collectSystemPages(objText, pages, descFallback) {
  const pathM = objText.match(/path\s*:\s*(["\'])([^"\']+)\1/);
  const permM = objText.match(/perm\s*:\s*(["\'])([^"\']+)\1/);
  const nameM = objText.match(/name\s*:\s*(["\'])((?:[^\\"\']|\\.)*?)\1/);
  const nameCommentM = objText.match(/name\s*:\s*(["\'])((?:[^\\"\']|\\.)*?)\1\s*,?\s*\/\/(.*)$/m);
  const metaM = objText.match(/meta\s*:\s*\{([\s\S]*?)\}/);
  let titleComment = "";
  if (metaM) {
    const tm = metaM[1].match(/title\s*:\s*(["\'])((?:[^\\"\']|\\.)*?)\1\s*,?\s*\/\/(.*)$/m);
    if (tm) titleComment = cleanComment(tm[3]);
  }
  const chM = objText.match(/children\s*:\s*/);
  if (chM) {
    const arrStart = objText.indexOf("[", chM.index);
    if (arrStart >= 0) {
      const arr = extractBalanced(objText, arrStart, "[", "]");
      for (const c of extractRouteObjects(arr)) collectSystemPages(c, pages, descFallback);
      return;
    }
  }
  if (pathM) {
    const nameVal = nameM ? nameM[2] : "";
    const nameComment = nameCommentM ? cleanComment(nameCommentM[3]) : "";
    pages.push({ path: pathM[2], key: nameVal, fallback: nameComment || titleComment || descFallback || nameVal });
  }
}

function parseSystemRouter(dir, langCn, langEn, langTw) {
  const out = {};
  let pageTotal = 0;
  for (const f of fs.readdirSync(dir)) {
    if (!/\.js$/i.test(f)) continue;
    const identity = f.replace(/\.js$/i, "");
    const raw = fs.readFileSync(path.join(dir, f), "utf8");
    const desc = cleanDesc((raw.match(/@[Dd]escription\s*[:：]?\s*([^\r\n*]+)/) || [])[1] || "");
    const text = cleanRouteSource(raw);
    const tops = extractRouteObjects(text);
    const pages = [];
    for (const top of tops) collectSystemPages(top, pages, identity === "addons" ? "应用列表" : desc);
    const enriched = pages.map((p) => {
      const text2 = langCn[p.key] || p.fallback || p.path;
      const st2 = pageShopType(identity, p.path);
      return { path: p.path, is_b2c: st2[0], is_b2b: st2[1], name: { text: text2, lang_params: { en: langEn[p.key] || "", tw: langTw[p.key] || "" } } };
    });
    const st = MODULE_SHOP_TYPE[identity] || [true, true];
    const lkey = MODULE_LANG_KEY[identity];
    const baseName = MODULE_NAMES[identity] || desc || identity;
    const modName = lkey ? { text: langCn[lkey] || baseName, lang_params: { en: langEn[lkey] || "", tw: langTw[lkey] || "" } } : { text: baseName, lang_params: { en: "", tw: "" } };
    out[identity] = { name: modName, is_b2c: !!st[0], is_b2b: !!st[1], pages: enriched };
    pageTotal += enriched.length;
  }
  return { modules: out, pageTotal };
}

function buildSystemJson(modules) {
  return JSON.stringify(modules, null, 2) + "\n";
}

function buildSystemMd(modules, pageTotal) {
  const L = [];
  L.push("# WaiMaoYa 商家端后台系统菜单（system.json 字段说明）");
  L.push("");
  L.push("> 数据文件：[system.json](system.json)（自动生成，勿手改）；入口：[waimaoya.md](../waimaoya.md)。");
  L.push("> 生成：在完整命令后追加 --system-router=<router/router/module 目录>。");
  L.push("");
  L.push("## 顶层结构");
  L.push("");
  L.push("顶层为对象，**key = 模块文件 identity**（products/quote/order/customer/shop/finance/addons/ai_menu/discount/setting/statistics/themeConfig），共 " + Object.keys(modules).length + " 个一级菜单。");
  L.push("");
  L.push("## 字段说明");
  L.push("");
  L.push("| 字段 | 类型 | 说明 |");
  L.push("|------|------|------|");
  L.push("| name | object | 一级菜单名称（多语言）：{text: 简体, lang_params: {en: 英文, tw: 繁体}}，key 映射见数据来源 |");
  L.push("| is_b2c | bool | 是否支持 B2C 店铺 |");
  L.push("| is_b2b | bool | 是否支持 B2B 店铺 |");
  L.push("| pages | array | 二级菜单页面列表 |");
  L.push("");
  L.push("## pages 子项");
  L.push("");
  L.push("| 字段 | 类型 | 说明 |");
  L.push("|------|------|------|");
  L.push("| path | string | 页面 URL（如 /order/audit/list），来自路由 path |");
  L.push("| is_b2c | bool | 是否支持 B2C 店铺 |");
  L.push("| is_b2b | bool | 是否支持 B2B 店铺 |");
  L.push("| name | object | 页面名称（二级菜单名）：{text: 简体, lang_params: {en: 英文, tw: 繁体}}，来自 site_lang_*.json |");
  L.push("");
  L.push("## 模块清单（一级菜单）");
  L.push("");
  L.push("| identity | 名称 | 页面数 | B2C | B2B | 说明 |");
  L.push("|------|------|----:|:---:|:---:|------|");
  for (const [k, v] of Object.entries(modules)) L.push("| " + k + " | " + (typeof v.name === "object" ? v.name.text : v.name) + " | " + v.pages.length + " | " + (v.is_b2c ? "✓" : "✗") + " | " + (v.is_b2b ? "✓" : "✗") + " | " + (k === "quote" ? "仅 B2B 店铺" : k === "order" ? "仅 B2C 店铺" : k === "discount" ? "仅 B2C 店铺" : k === "themeConfig" ? "装修配置" : "") + " |");
  L.push("");
  L.push("## 二级菜单店铺类型规则");
  L.push("");
  L.push("| 模块 | 规则 |");
  L.push("|------|------|");
  L.push("| shop / customer / addons / finance / themeConfig / ai_menu | 全部 B2C+B2B |");
  L.push("| order / discount | 全部仅 B2C |");
  L.push("| quote | 全部仅 B2B |");
  L.push("| products | /products/reviews* 仅 B2C，其余 B2C+B2B |");
  L.push("| statistics | /statistics/order、/statistics/product/data 仅 B2C，其余 B2C+B2B |");
  L.push("| setting | /setting/shopInfo/base-B2B 仅 B2B；payment/trade/tax/country/shipping 相关页仅 B2C；其余 B2C+B2B |");
  L.push("");
  L.push("## 数据来源与生成");
  L.push("");
  L.push("1. 路由源：router/router/module/*.js（每个文件 = 一级菜单，children = 二级菜单页面）；");
  L.push("2. 一级菜单 name key 映射：products=product、quote=enquiry、order=order、customer=customer、shop=shop、finance=finance、addons=addon、discount=discount、setting=setting、statistics=data（ai_menu/themeConfig 无官方 key，保留中文）；");
  L.push("2. 页面 name key = 路由 name 字段（如 pending_audit_order）；");
  L.push("3. 语言包：site_lang_cn / site_lang_en / site_lang_tw.json → 简体/英文/繁体文本（缺失回退路由注释）。");
  L.push("");
  L.push("## 扩展约定");
  L.push("");
  L.push("- 模块介绍/使用分篇：docs/waimaoya/system/<identity>.md（手工维护，生成器不覆盖），约定见 system/README.md。");
  L.push("");
  return L.join("\n");
}

function buildSystemReadme() {
  const L = [];
  L.push("# docs/waimaoya/system/ 系统模块分篇目录");
  L.push("");
  L.push("本目录存放**可选**的系统模块介绍/使用分篇（手工维护），与自动生成的 system.json / system.md 分离。");
  L.push("");
  L.push("## 约定");
  L.push("");
  L.push("- 每个模块一篇：docs/waimaoya/system/<identity>.md（identity 见 system.json 的 key，如 products、order、setting）。");
  L.push("- 文件由人工编写，gen-waimaoya-docs.js 重跑时不会覆盖本目录任何文件。");
  L.push("- 当前尚未创建任何分篇；需要时按需新增。");
  L.push("");
  L.push("## 分篇模板");
  L.push("");
  L.push("```markdown");
  L.push("# <模块名>（<identity>）");
  L.push("");
  L.push("## 功能简介");
  L.push("");
  L.push("## 二级菜单");
  L.push("");
  L.push("| path | 菜单名称 |");
  L.push("|------|------|");
  L.push("");
  L.push("```");
  L.push("");
  return L.join("\n");
}
function buildPluginsMd(rows) {
  const byAddons = {}, byType = {};
  for (const r of rows) { byAddons[r.addons_type] = (byAddons[r.addons_type] || 0) + 1; byType[r.type] = (byType[r.type] || 0) + 1; }
  const typeKeys = Object.keys(byType).map(Number).sort((a, b) => a - b);
  const typeName = {
    1: '基础应用', 2: '功能增强', 3: '营销推广', 5: '同步工具',
    7: '模板', 8: '行业定制', 9: '收款支付', 10: '订单物流', 11: 'AI-人工智能'
  };
  const L = [];
  L.push('# WaiMaoYa 插件详情表（plugins.json 字段说明）');
  L.push('');
  L.push('> 数据文件：[plugins.json](plugins.json)（自动生成，勿手改）；入口：[waimaoya.md](../waimaoya.md)。');
  L.push('> 生成命令：node scripts/proxy/gen-waimaoya-docs.js <sql文件> --router=<addons路由目录> --menu=<菜单目录> --lang=<语言json目录>');
  L.push('');
  L.push('## 顶层结构');
  L.push('');
  L.push('顶层为对象，**key = 插件 identity**（与 `PLUGIN_TABLE_FROM_EXPORT.identity` 一致），共 ' + rows.length + ' 项（' + (byAddons[1] || 0) + ' 插件 + ' + (byAddons[2] || 0) + ' 模板类型）。');
  L.push('');
  L.push('## 字段说明');
  L.push('');
  L.push('| 字段 | 类型 | 说明 |');
  L.push('|------|------|------|');
  L.push('| identity | string | 插件标识（对象 key），对应 PLUGIN_TABLE_FROM_EXPORT.identity、API 路径 addons-<identity> 前缀 |');
  L.push('| name | string | 插件名称（简体中文，来自 PLUGIN_TABLE_FROM_EXPORT.name，i18n JSON 已解码） |');
  L.push('| addons_type | int | 1=插件，2=模板类型 |');
  L.push('| type | int | 插件类型编码（见下表） |');
  L.push('| description | string | 插件描述（PLUGIN_TABLE_FROM_EXPORT.description，i18n JSON 已解码） |');
  L.push('| is_b2c | bool | 是否支持 B2C 店铺（shop_type 含 10） |');
  L.push('| is_b2b | bool | 是否支持 B2B 店铺（shop_type 含 20） |');
  L.push('| pages | array | 页面列表（来自 addons 前端路由；无路由文件的插件无此字段） |');
  L.push('');
  L.push('## pages 子项');
  L.push('');
  L.push('| 字段 | 类型 | 说明 |');
  L.push('|------|------|------|');
  L.push('| path | string | 页面 URL（/addons/<identity>/...），来自路由文件 path |');
  L.push('| name | string / object | 页面名称（菜单名）。有菜单匹配时为多语言对象 {text, lang_params:{en,tw}}；未匹配菜单时为字符串回退 |');
  L.push('');
  L.push('## 编码说明');
  L.push('');
  L.push('### addons_type');
  L.push('');
  L.push('| 值 | 含义 | 数量 |');
  L.push('|---:|------|----:|');
  L.push('| 1 | 插件 | ' + (byAddons[1] || 0) + ' |');
  L.push('| 2 | 模板类型 | ' + (byAddons[2] || 0) + ' |');
  L.push('');
  L.push('### type');
  L.push('');
  L.push('| 值 | 含义（官方） | 数量 |');
  L.push('|---:|------|----:|');
  for (const k of typeKeys) L.push('| ' + k + ' | ' + (typeName[k] || '未知') + ' | ' + byType[k] + ' |');
  L.push('');
  L.push('## 数据来源与生成');
  L.push('');
  L.push('1. `PLUGIN_TABLE_FROM_EXPORT` 表（SQL dump）：identity / name / addons_type / type / description；');
  L.push('2. addons 前端路由（router/router/module/addons）：页面 path 与 perm；identity 判定 = 文件名归一化（去 .js/_addon、忽略大小写）命中优先，未命中按 perm 第一个点前前缀；');
  L.push('3. 菜单（menu/addons）：path → name key（页面名称翻译 key）；');
  L.push('4. 语言包（site_lang_cn / site_lang_en / site_lang_tw.json）：name key → 简体/英文/繁体文本。');
  L.push('');
  L.push('## 扩展约定');
  L.push('');
  L.push('- 可选扩展：如需为某插件补充介绍/使用，新建 docs/waimaoya/plugins/<identity>.md（如 plugins/google.md），目录约定见 plugins/README.md；此类手工分篇不会被生成器覆盖。当前尚无任何分篇，按需创建。');
  L.push('- 数据更新后重新生成（完整命令见文首）；不带 --menu/--lang 时页面 name 保持字符串。');
  L.push('');
  return L.join('\n');
}
function buildWaiMaoYaMd() {
  const lines = [];
  lines.push('# WaiMaoYa 系统功能介绍（问答知识库入口）');
  lines.push('');
  lines.push('> docs/waimaoya/ 为 **WaiMaoYa 系统说明书 / 知识库**：用于功能检索与商家端后台操作指引，无 API 操作（API 见 docs/api-index.md）。');
  lines.push('> **检索方式（推荐）**：先运行 `node scripts/proxy/waimaoya-doc-search.js` 拿摘要与分篇路径，需要细节才打开分篇，节省 token。');
  lines.push('');
  lines.push('## 功能查询流程');
  lines.push('');
  lines.push('```');
  lines.push('用户需求 → waimaoya-doc-search.js 检索 index.json → 定位分篇 → AI 读取相关内容 → 输出功能说明/操作路径/页面完整 URL');
  lines.push('```');
  lines.push('');
  lines.push('> 检索只读索引（摘要+路径），命中后再打开对应分篇，避免 AI 通读全部文档、降低 token 消耗。');
  lines.push('');
  lines.push('## 页面完整 URL');
  lines.push('');
  lines.push('分篇中列出的页面 path（如 `/addons/autocurrency/setting`）为商家端后台相对路径，**完整 URL = 店铺后台地址 + path**，例如：');
  lines.push('');
  lines.push('```');
  lines.push('https://your-domain.com/apimanager666 + /addons/autocurrency/setting');
  lines.push('= https://your-domain.com/apimanager666/addons/autocurrency/setting');
  lines.push('```');
  lines.push('');
  lines.push('检索时可用 `--base-url=<后台地址>` 让返回结果直接给出 `fullUrl`（缺省取当前会话绑定的站点地址）。');
  lines.push('');
  lines.push('## 快速检索');
  lines.push('');
  lines.push('```');
  lines.push('node scripts/proxy/waimaoya-doc-search.js --entity=<identity>   # 插件/模块详情（如 blockaccess）');
  lines.push('node scripts/proxy/waimaoya-doc-search.js --query=<关键词>       # 功能/难题检索（如 退款）');
  lines.push('node scripts/proxy/waimaoya-doc-search.js --b2c / --b2b         # 按店铺类型列出支持清单');
  lines.push('node scripts/proxy/waimaoya-doc-search.js --type=<n>             # 按插件类型（1/2/3/5/7/8/9/10/11）');
  lines.push('node scripts/proxy/waimaoya-doc-search.js --page=<url片段>       # 按页面 URL 反查所属插件/模块');
  lines.push('node scripts/proxy/waimaoya-doc-search.js --module=<模块>        # 系统模块');
  lines.push('node scripts/proxy/waimaoya-doc-search.js --list                 # 各分区条目统计');
  lines.push('node scripts/proxy/waimaoya-doc-search.js --query=<关键词> --snippet      # 附带文档片段，直接供 AI 归纳');
  lines.push('```');
  lines.push('');
  lines.push('## 内容分区');
  lines.push('');
  lines.push('| 功能 | 文档 | 说明 |');
  lines.push('|------|------|------|');
  lines.push('| 系统介绍 | [about.md](docs/waimaoya/about.md) | WaiMaoYa 系统整体介绍 |');
  lines.push('| 插件详情 | [plugins.json](docs/waimaoya/plugins.json) | 160 项插件/模板：identity/type/addons_type/is_b2c/is_b2b/pages（页面多语言名称） |');
  lines.push('| 插件分篇 | docs/waimaoya/plugins/<identity>.md | 插件功能简介/入口/操作步骤/常见问题 |');
  lines.push('| 插件字段说明 | [plugins.md](docs/waimaoya/plugins.md) | plugins.json 各字段/编码说明与数据来源 |');
  lines.push('| 系统后台菜单 | [system.json](docs/waimaoya/system.json) | 12 个一级模块 → 二级页面（path + 多语言名称 + B2C/B2B） |');
  lines.push('| 系统分篇 | docs/waimaoya/system/<module>.md | 系统模块功能简介/页面入口/操作步骤 |');
  lines.push('| 系统菜单字段说明 | [system.md](docs/waimaoya/system.md) | system.json 字段/模块清单/数据来源 |');
  lines.push('| 支付方式 | [misc/payment.md](docs/waimaoya/misc/payment.md) | 全部支付网关配置聚合 |');
  lines.push('| Cloudflare | [misc/cloudflare.md](docs/waimaoya/misc/cloudflare.md) | Cloudflare 配置/问题聚合 |');
  lines.push('| 运维部署 | docs/waimaoya/ops/ | 宝塔/支付/SSL/邮件/翻译API等 |');
  lines.push('| 模板开发 | docs/waimaoya/theme/ | Liquid 模板二次开发（WaiMaoYa-5.0） |');
  lines.push('| 其他 | docs/waimaoya/misc/ | FAQ/OpenAPI 简略/Webhook/系统配置等 |');
  lines.push('| 检索索引 | _index.json / _guide-mapping.json | 生成器自动产出 |');
  lines.push('');
  lines.push('## 扩展约定');
  lines.push('');
  lines.push('- 插件/系统分篇由官方文档归纳生成，可手工补充，生成器重跑不覆盖；目录约定见 plugins/README.md 与 system/README.md。');
  lines.push('- 数据更新：重跑 `gen-waimaoya-docs.js`（plugins/system 数据）+ `gen-waimaoya-guide.js`（官方文档归纳，源文档仅开发机存在，打包后无需）。');
  lines.push('- 分篇/索引为打包内容，运行时不依赖源文档目录。');
  lines.push('');
  return lines.join('\n');
}

function getArg(args, name) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.slice(name.length + 3) : '';
}

function main() {
  const args = process.argv.slice(2);
  const sqlPath = args.find((x) => !x.startsWith('--'));
  const routerDir = getArg(args, 'router');
  const menuDir = getArg(args, 'menu');
  const langDir = getArg(args, 'lang');
  const shopTypePath = getArg(args, 'shop-type');
  const systemRouter = getArg(args, 'system-router');
  if (!sqlPath) { console.error('用法: node scripts/proxy/gen-waimaoya-docs.js <sql文件路径> [--router=<addons路由目录>]'); process.exit(1); }
  if (!fs.existsSync(sqlPath)) { console.error('SQL 文件不存在: ' + sqlPath); process.exit(1); }
  const sql = fs.readFileSync(sqlPath, 'utf8');
  const rows = parseRows(sql);
  if (!rows.length) { console.error('未解析到 PLUGIN_TABLE_FROM_EXPORT 数据行'); process.exit(1); }
  const dup = rows.filter((r, i) => rows.findIndex((x) => x.identity === r.identity) !== i).map((r) => r.identity);
  if (dup.length) console.warn('⚠️ SQL identity 重复: ' + dup.join(', '));

  const idSet = new Set(rows.map((r) => r.identity));
  if (routerDir && !fs.existsSync(routerDir)) { console.error('❌ --router 目录不存在: ' + routerDir + '（禁止静默丢弃 pages）'); process.exit(2); }
  if (menuDir && !fs.existsSync(menuDir)) { console.error('❌ --menu 目录不存在: ' + menuDir); process.exit(2); }
  if (langDir && !fs.existsSync(langDir)) { console.error('❌ --lang 目录不存在: ' + langDir); process.exit(2); }
  let pagesMap = null, pageInfo = { total: 0, count: 0 };
  if (routerDir) {
    const nameMap = {};
    for (const r of rows) nameMap[r.identity] = r.name;
    const parsed = parseRouter(routerDir, idSet, nameMap);
    for (const w of parsed.warnings) console.warn('⚠️ ' + w);
    if (parsed.fatal.length) {
      console.error('❌ 路由 perm 前缀不在 plugins.json（exit 2）:');
      for (const f of parsed.fatal) console.error('   ' + f);
      process.exit(2);
    }
    pagesMap = parsed.pages;
    pageInfo = { total: parsed.total, count: Object.keys(parsed.pages).length };
    if (menuDir && langDir) {
      const enr = enrichPageNames(pagesMap, menuDir, langDir);
      pageInfo.lang = enr;
    }
  }

  if (systemRouter && !fs.existsSync(systemRouter)) { console.error('❌ --system-router 目录不存在: ' + systemRouter); process.exit(2); }
  const shopTypeMap = shopTypePath && fs.existsSync(shopTypePath) ? parseShopTypeMap(fs.readFileSync(shopTypePath, 'utf8')) : null;
  if (shopTypePath && !shopTypeMap) { console.error('shop-type SQL 不存在或解析为空: ' + shopTypePath); process.exit(2); }
  const dir = path.join(SKILL_ROOT, 'docs', 'waimaoya');
  fs.mkdirSync(dir, { recursive: true });
  require('../base/public-content').writePublicFile(path.join(SKILL_ROOT, 'docs', 'waimaoya.md'), buildWaiMaoYaMd(), 'utf8');
  require('../base/public-content').writePublicFile(path.join(dir, 'plugins.json'), buildPluginsJson(rows, pagesMap, shopTypeMap), 'utf8');
  require('../base/public-content').writePublicFile(path.join(dir, 'plugins.md'), buildPluginsMd(rows), 'utf8');
  fs.mkdirSync(path.join(dir, 'plugins'), { recursive: true });
  require('../base/public-content').writePublicFile(path.join(dir, 'plugins', 'README.md'), buildPluginsReadme(), 'utf8');
  if (systemRouter && langDir) {
    const cn = flattenLang(JSON.parse(fs.readFileSync(path.join(langDir, 'site_lang_cn.json'), 'utf8')));
    const en = flattenLang(JSON.parse(fs.readFileSync(path.join(langDir, 'site_lang_en.json'), 'utf8')));
    const tw = flattenLang(JSON.parse(fs.readFileSync(path.join(langDir, 'site_lang_tw.json'), 'utf8')));
    const sys = parseSystemRouter(systemRouter, cn, en, tw);
    require('../base/public-content').writePublicFile(path.join(dir, 'system.json'), buildSystemJson(sys.modules), 'utf8');
    require('../base/public-content').writePublicFile(path.join(dir, 'system.md'), buildSystemMd(sys.modules, sys.pageTotal), 'utf8');
    fs.mkdirSync(path.join(dir, 'system'), { recursive: true });
    require('../base/public-content').writePublicFile(path.join(dir, 'system', 'README.md'), buildSystemReadme(), 'utf8');
    console.log('   docs/waimaoya/system.json / system.md / system/README.md');
    console.log('   系统菜单: ' + Object.keys(sys.modules).length + ' 个模块，二级菜单 ' + sys.pageTotal + ' 页');
  }

  const byAddons = {}, byType = {};
  for (const r of rows) { byAddons[r.addons_type] = (byAddons[r.addons_type] || 0) + 1; byType[r.type] = (byType[r.type] || 0) + 1; }
  console.log('✅ 生成完成');
  console.log('   docs/waimaoya.md');
  console.log('   docs/waimaoya/plugins.json（' + Object.keys(JSON.parse(buildPluginsJson(rows, pagesMap))).length + ' 项）');
  console.log('   docs/waimaoya/plugins.md（字段说明）');
  console.log('   数据行: ' + rows.length + '（addons_type: ' + JSON.stringify(byAddons) + '，type: ' + JSON.stringify(byType) + '）');
  if (routerDir) console.log('   页面: ' + pageInfo.total + ' 条（覆盖 ' + pageInfo.count + ' 个 identity）');
  if (pageInfo.lang) console.log('   多语言: 命中菜单 ' + pageInfo.lang.hit + '，未命中 ' + pageInfo.lang.miss + '，三语有译 ' + pageInfo.lang.transl + ' 页');
  if (shopTypeMap) {
    let c10 = 0, c20 = 0;
    for (const r of rows) { const s = shopTypeMap[r.id] || new Set(); if (s.has(10)) c10++; if (s.has(20)) c20++; }
    console.log('   店铺类型: is_b2c=true ' + c10 + ' 个，is_b2b=true ' + c20 + ' 个');
  }
  const pt = rows.find((r) => r.identity === 'platform_theme');
  if (pt) console.log('   抽验 platform_theme name = ' + pt.name + ' | desc = ' + pt.description);
}

main();
