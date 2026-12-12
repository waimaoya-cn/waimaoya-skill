/* eslint-disable */
/**
 * 首页数据选择器硬门禁 v2（v6.70，rules #116/#117/#118）
 *
 * 校验主题 home.json（--all 时全部 templates）中所有数据选择器：
 *   1) section_item_type 必须属于规范集合（见 data-select.js CANONICAL_TYPES），
 *      出现通用 'collection'/空类型 → exit 2；
 *   2) 精选商品网格卡（featured-collection）强制 product_collection_products，
 *      专辑列表卡（collection-list）强制 product_collection；
 *   3) section_item_param.id 非空且真实存在于实体列表（专辑/商品/博客专辑）；
 *   4) collection/product 选择器 handle 必填且与实体一致（博客 handle 缺失仅 warning）；
 *   5) section_item_data 必须存在且为字符串（"" 允许），undefined/null → exit 2。
 *
 * 用法：node scripts/theme/check-home-selectors.js <theme_id> [--all]
 * 退出码：0=通过 | 1=参数错误 | 2=存在违规
 */
'use strict';
const path = require('path');
const fs = require('fs');
const nativeContact = require('./native-contact-selector');
const api = require('../base/api-client');
const tf = require('./theme-file');
const ds = require('./data-select');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

async function fetchAll(listPath, pageSize) {
  const out = [];
  let page = 1, total = null;
  while (true) {
    const r = await api.request('GET', listPath + '&pageNum=' + page + '&pageSize=' + pageSize);
    if (r.code !== 200) break;
    const d = r.data || {};
    const list = d.list || d.data || [];
    out.push(...list);
    total = d.total != null ? d.total : out.length;
    if (out.length >= total || list.length === 0) break;
    page += 1;
  }
  return out;
}

/** 按 section 收集数据选择器节点（携带 section 类型上下文） */
function collectSelectors(section, sectionType, pathStr, out) {
  const walk = (obj, p, relativePath) => {
    if (!obj || typeof obj !== 'object') return;
    if (obj.section_item_type) {
      const param = obj.section_item_param || {};
      out.push({
        path: p,
        relativePath: relativePath,
        raw: obj,
        sectionType: sectionType,
        type: String(obj.section_item_type),
        id: param.id !== undefined && param.id !== null && param.id !== '' ? String(param.id) : '',
        title: param.title || '',
        handle: param.handle || '',
        data: obj.section_item_data
      });
    }
    for (const [k, v] of Object.entries(obj)) {
      if (v && typeof v === 'object') walk(v, p + '.' + k, relativePath.concat(k));
    }
  };
  walk(section, pathStr, []);
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = (args.find((a) => !/^--/.test(a)) || '').trim();
  if (!/^\d+$/.test(themeId)) {
    console.error('用法: node scripts/theme/check-home-selectors.js <theme_id> [--all]');
    process.exit(1);
  }
  const allTemplates = args.includes('--all');

  // 实体列表（含 handle）
  const collMap = new Map();
  const prodMap = new Map();
  const blogMap = new Map();
  try {
    for (const c of await fetchAll('/api/skill/product-collection/list?', 100)) {
      collMap.set(String(c.id), { title: c.title || c.name || '', handle: c.handle || '' });
    }
  } catch (_) {}
  try {
    for (const p of await fetchAll('/api/skill/product/list?', 100)) {
      prodMap.set(String(p.id), { title: p.title || '', handle: p.handle || '' });
    }
  } catch (_) {}
  try {
    const r = await api.post('/api/skill/blog-collection/list', { pageNum: 1, pageSize: 100 });
    for (const b of (r.data && (r.data.list || r.data.records)) || []) {
      blogMap.set(String(b.id), { title: b.title || b.name || '', handle: b.handle || '' });
    }
  } catch (_) {}

  const files = [['templates', 'home.json']];
  if (allTemplates) {
    try {
      const tree = await api.get('/api/skill/theme-liquid/get-file-tree?theme_id=' + themeId);
      const dev = tree.data && tree.data.tree && tree.data.tree.develop_tree;
      for (const f of (dev && dev.templates) || []) {
        const fn = typeof f === 'string' ? f : (f && (f.file_name || f.name));
        if (fn && fn.endsWith('.json') && !files.some((x) => x[1] === fn)) files.push(['templates', fn]);
      }
    } catch (_) {}
  }

  const problems = [];
  const warnings = [];
  const checked = [];
  const nativeEvidenceCache = new Map();
  let nativeThemeIdentity, nativeContactSource;
  async function nativeEvidence(sectionType) {
    if (!/^[a-z0-9-]+$/.test(sectionType)) throw new Error('Invalid section type');
    if (!nativeEvidenceCache.has(sectionType)) {
      if (!nativeThemeIdentity) {
        const response = await api.get('/api/skill/theme/get-shop-theme-list');
        const theme = (response.data || []).find(t => String(t.id) === String(themeId));
        if (!theme || !['new_default_theme', 'new_default_theme_b2b'].includes(theme.identity)) throw new Error('Native contact theme family unavailable');
        nativeThemeIdentity = theme.identity;
      }
      const schemaFile = path.resolve(__dirname, '../../docs/theme/schemas', nativeThemeIdentity, require('../base/runtime-protocol').schemaFileStem(sectionType) + '.json');
      const familySchema = require('../base/runtime-protocol').readRuntimeJson(schemaFile);
      const sectionSource = await tf.read(Number(themeId), 'sections', sectionType + '.liquid');
      if (nativeContactSource === undefined) nativeContactSource = await tf.read(Number(themeId), 'assets', 'contact.js');
      nativeEvidenceCache.set(sectionType, {identity:nativeThemeIdentity, familySchema, runtimeSchema:nativeContact.parseSchema(sectionSource), sectionSource, contactSource:nativeContactSource});
    }
    return nativeEvidenceCache.get(sectionType);
  }


  for (const [dir, file] of files) {
    let content;
    try {
      content = await tf.read(Number(themeId), dir, file);
    } catch (e) {
      problems.push(file + ': 读取失败 ' + String(e.message || e).slice(0, 120));
      continue;
    }
    let obj;
    try { obj = JSON.parse(content); } catch (e) { problems.push(file + ': JSON 解析失败'); continue; }
    for (const [sk, sec] of Object.entries(obj.sections || {})) {
      const sType = String((sec && sec.type) || '');
      const selectors = [];
      collectSelectors(sec, sType, file + '.sections.' + sk, selectors);
      for (const s of selectors) {
        const rec = { path: s.path, sectionType: s.sectionType, type: s.type, id: s.id, handle: s.handle, hasData: typeof s.data === 'string' };
        checked.push(rec);

        // Native contact is valid only at its schema-declared field and with a real native form source.
        if (s.type === 'selector_contact_us') {
          let nativeProblems;
          try {
            nativeProblems = nativeContact.validateNativeContactSelector(s, await nativeEvidence(s.sectionType));
          } catch (e) {
            nativeProblems = [s.path + ': native contact evidence unavailable: ' + String(e.message || e).slice(0, 160)];
          }
          problems.push(...nativeProblems);
          rec.validation = nativeProblems.length ? 'native-contact-invalid' : 'native-contact';
          continue;
        }
        // 1) 类型规范
        if (!ds.isCanonicalType(s.type)) {
          problems.push(s.path + ': 非规范 section_item_type="' + s.type + '"（规范集合: ' + ds.CANONICAL_TYPES.join('/') + '）');
          continue;
        }
        // 2) 分区类型约束
        if (s.sectionType === 'featured-collection' && s.type !== 'product_collection_products') {
          problems.push(s.path + ': featured-collection 必须使用 product_collection_products（当前 ' + s.type + '）');
        }
        if (s.sectionType === 'collection-list' && s.type !== 'product_collection') {
          problems.push(s.path + ': collection-list 必须使用 product_collection（当前 ' + s.type + '）');
        }
        // 3) id 非空 + 存在
        if (!s.id) {
          problems.push(s.path + ': 数据选择器未绑定（id 为空，type=' + s.type + '）');
          continue;
        }
        let entity = null;
        if (s.type === 'product_collection' || s.type === 'product_collection_products') entity = collMap.get(s.id);
        else if (s.type === 'product') entity = prodMap.get(s.id);
        else if (s.type === 'blog_collection_articles' || s.type === 'blog_collection') entity = blogMap.get(s.id);
        if (entity === undefined) {
          problems.push(s.path + ': 数据选择器 id=' + s.id + ' 不存在于实体列表（type=' + s.type + '）');
          continue;
        }
        // 4) handle 一致性（collection/product 必填；blog warning）
        if (s.type === 'product_collection' || s.type === 'product_collection_products' || s.type === 'product') {
          if (!s.handle) {
            problems.push(s.path + ': collection/product 选择器缺少 handle（实体 handle=' + (entity.handle || '') + '）');
          } else if (entity.handle && s.handle !== entity.handle) {
            problems.push(s.path + ': handle 不一致（配置=' + s.handle + '，实体=' + entity.handle + '）');
          }
        } else if (s.type === 'blog_collection_articles' || s.type === 'blog_collection') {
          if (!s.handle && entity.handle) warnings.push(s.path + ': 博客选择器缺少 handle（建议补 ' + entity.handle + '）');
        }
        // 5) data 必须为字符串
        if (typeof s.data !== 'string') {
          problems.push(s.path + ': section_item_data 缺失或非字符串（typeof=' + typeof s.data + '，应为 ""）');
        }
      }
    }
  }

  const ok = problems.length === 0;
  const out = {
    themeId,
    ok,
    checked: checked.length,
    nativeContactSelectors: checked.filter(s => s.validation === 'native-contact').length,
    typeViolations: problems.filter((p) => p.includes('非规范') || p.includes('必须使用')).length,
    emptyOrInvalid: problems.filter((p) => p.includes('未绑定') || p.includes('不存在于')).length,
    handleViolations: problems.filter((p) => p.includes('handle')).length,
    dataViolations: problems.filter((p) => p.includes('section_item_data')).length,
    problems,
    warnings,
    note: '装修/发布前必须通过：目录实体选择器须为规范类型、真实 id、一致 handle 与字符串 data；原生联系选择器另须通过同族及运行时 schema、原生表单结构与提交源校验'
  };
  console.log(JSON.stringify(out, null, 2));
  process.exit(ok ? 0 : 2);
}

main().catch((e) => { console.error('FATAL: ' + e.message); process.exit(1); });
