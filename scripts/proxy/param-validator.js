/**
 * param-validator.js — 请求参数校验（schema 驱动）
 *
 * 校验项：必填 / 类型 / 格式（format 预留），支持 products 分组（product/images/variants/options）递归校验。
 * 用法（模块内调用）：
 *   const { validateParams } = require('./param-validator');
 *   validateParams({ method, path, query, body }) → { valid, module, api, errors, warnings }
 *
 * CLI（独立调试）：
 *   node scripts/proxy/param-validator.js GET /api/skill/product-collection/list --query q.json
 *   node scripts/proxy/param-validator.js POST /api/skill/product/create --data body.json
 */

const fs = require('fs');
const path = require('path');

const registry = require('../base/api-registry');

function loadSchemaForPath(method, apiPath) {
  const api = registry.lookup(method, apiPath);
  return api ? { module: api.module, label: api.moduleLabel, api } : null;
}

function checkType(value, type) {
  const t = String(type || 'string').toLowerCase().trim();
  if (value === undefined || value === null) return true;
  if (/[|/]/.test(t)) return t.split(/[|/]/).some(part => checkType(value, part));
  if (t.endsWith('[]')) return checkType(value, 'array['+t.slice(0,-2)+']');
  if (t === 'int' || t === 'integer') return (typeof value === 'number' || typeof value === 'string') && /^-?\d+$/.test(String(value).trim()) && Number.isSafeInteger(Number(value));
  if (t === 'number' || t === 'float') return (typeof value === 'number' || typeof value === 'string') && String(value).trim() !== '' && Number.isFinite(Number(value));
  if (t === 'string') return typeof value === 'string' || typeof value === 'number';
  if (t === 'boolean') return typeof value === 'boolean' || value === 0 || value === 1;
  if (t === 'array' || t.includes('array')) {
    const member = t.match(/^array\[(.+)\]$/);
    return Array.isArray(value) && (!member || value.every(item => item != null && checkType(item, member[1])));
  }
  if (t === 'object') return typeof value === 'object' && value !== null && !Array.isArray(value);
  return true;
}

function checkFormat(value, format) {
  if (value === undefined || value === null || !format) return true;
  if (format === 'date' || format === 'datetime') {
    return /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}:\d{2})?$/.test(String(value));
  }
  return true;
}

function findNamedValues(value, key, result = [], location = 'body') {
  if (!value || typeof value !== 'object') return result;
  if (Array.isArray(value)) {
    value.forEach((item, index) => findNamedValues(item, key, result, `${location}[${index}]`));
    return result;
  }
  for (const [name, child] of Object.entries(value)) {
    const childLocation = `${location}.${name}`;
    if (name === key) result.push({ value: child, location: childLocation });
    findNamedValues(child, key, result, childLocation);
  }
  return result;
}

/**
 * 校验请求参数（含 products 分组递归校验）
 * @param {{method:string, path:string, query?:object, body?:object}} opts
 * @returns {{valid:boolean, module?:string, api?:string, errors:string[], warnings:string[]}}
 */
function validateParams({ method, path: apiPath, query = {}, body = {} }) {
  const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!isObject(query) || !isObject(body)) return { valid: false, errors: ['query/body 必须为 JSON object'], warnings: [] };
  const systemTranslationRequests = findNamedValues(body, 'translate_type')
    .concat(findNamedValues(query, 'translate_type', [], 'query'))
    .filter((item) => Number(item.value) !== 3);
  if (systemTranslationRequests.length > 0) {
    return {
      valid: false,
      errors: systemTranslationRequests.map((item) => `${item.location}=${item.value} 会调用 WaiMaoYa 系统翻译；AI 翻译铁律要求 translate_type=3`),
      warnings: []
    };
  }
  const found = loadSchemaForPath(method, apiPath);
  if (!found) {
    return { valid: false, errors: ['schema 中未找到该 API（' + method + ' ' + apiPath + '）'], warnings: [] };
  }
  const { api, module, label } = found;
  const errors = [];
  const warnings = [];
  if (apiPath === '/api/skill/product-review/add-review' && !body.product_id && !String(body.product_handle || '').trim()) errors.push('product_id/product_handle 至少提供一个；不得猜测关联商品');
  // query：空串视为缺失；body：空字符串是合法值（如 id="" 新建、翻译字段空值）
  const entries = Object.entries(api.params_query || {}).map(([k, v]) => [k, v, query[k], true])
    .concat(Object.entries({ ...(api.params || {}), ...Object.fromEntries(Object.entries(api.body_root || {}).filter(([,v])=>v && typeof v==='object')) }).map(([k, v]) => [k, v, body[k], false]));

  for (const [name, meta, value, emptyIsMissing] of entries) {
    const has = value !== undefined && value !== null && (emptyIsMissing ? value !== '' : true);
    if (meta && meta.required && !has) errors.push('缺少必填参数: ' + name);
    if (has && meta && meta.type && !checkType(value, meta.type)) {
      errors.push('参数类型错误: ' + name + ' 期望 ' + meta.type + '，实际 ' + (Array.isArray(value) ? 'array' : typeof value));
    }
    if (has && meta && meta.format && !checkFormat(value, meta.format)) errors.push('参数格式错误: ' + name + ' 期望 ' + meta.format);
    // 数组子项字段校验（schema 的 items 元数据）：如 product_translate[].lang_code
    if (has && meta && meta.items && Array.isArray(value)) {
      value.forEach((item, idx) => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
          errors.push('参数类型错误: ' + name + '[' + idx + '] 期望 object');
          return;
        }
        for (const [fk, fmeta] of Object.entries(meta.items)) {
          const fv = item[fk];
          // 必填 = 字段存在（key 存在）；空字符串是合法值（翻译 API 约定空翻译传 ""）
          const fHas = fv !== undefined && fv !== null;
          if (fmeta && fmeta.required && !fHas) errors.push('缺少必填参数: ' + name + '[' + idx + '].' + fk);
          if (fHas && fmeta && fmeta.type && !checkType(fv, fmeta.type)) errors.push('参数类型错误: ' + name + '[' + idx + '].' + fk + ' 期望 ' + fmeta.type);
        }
      });
    }
    // 嵌套 object 子字段校验（schema 的 meta.fields）：如 coupon.copywriting 的配色子字段
    if (has && meta && meta.fields && typeof value === 'object' && value !== null && !Array.isArray(value)) {
      for (const [fk, fmeta] of Object.entries(meta.fields)) {
        const fv = value[fk];
        const fHas = fv !== undefined && fv !== null && fv !== '';
        if (fmeta && fmeta.required && !fHas) errors.push('缺少必填参数: ' + name + '.' + fk);
        if (fHas && fmeta && fmeta.type && !checkType(fv, fmeta.type)) errors.push('参数类型错误: ' + name + '.' + fk + ' 期望 ' + fmeta.type);
      }
    }
  }

  // products 分组递归校验：body.product / body.images[] / body.variants[] / body.options[]
  const groups = {
    product: api.product_fields,
    images: api.images_fields,
    variants: api.variants_fields,
    options: api.options_fields,
  };
  for (const [gk, fields] of Object.entries(groups)) {
    if (!fields || !(gk in body)) continue;
    const isArr = Array.isArray(body[gk]);
    const items = isArr ? body[gk] : [body[gk]];
    items.forEach((item, idx) => {
      const loc = gk + (isArr ? '[' + idx + ']' : '');
      if (!item || typeof item !== 'object' || Array.isArray(item)) { errors.push('参数类型错误: ' + loc + ' 期望 object' + (isArr ? ' 数组项' : '')); return; }
      for (const [fk, meta] of Object.entries(fields)) {
        const val = item[fk];
        const has = val !== undefined && val !== null && val !== '';
        if (meta && meta.required && !has) errors.push('缺少必填参数: ' + loc + '.' + fk);
        if (has && meta && meta.type && !checkType(val, meta.type)) errors.push('参数类型错误: ' + loc + '.' + fk + ' 期望 ' + meta.type);
      }
    });
  }

  return { valid: errors.length === 0, module, api: api.id, errors, warnings };
}

// ---------- CLI 调试入口 ----------
if (require.main === module) {
  const method = (process.argv[2] || '').toUpperCase();
  const apiPath = process.argv[3] || '';
  let query = {};
  let body = {};
  const args = process.argv.slice(4);
  const qi = args.indexOf('--query');
  if (qi !== -1 && args[qi + 1]) query = JSON.parse(fs.readFileSync(args[qi + 1], 'utf8').replace(/^\uFEFF/, ''));
  const di = args.indexOf('--data');
  if (di !== -1 && args[di + 1]) body = JSON.parse(fs.readFileSync(args[di + 1], 'utf8').replace(/^\uFEFF/, ''));
  if (!method || !apiPath) {
    console.log('用法: node param-validator.js <METHOD> <PATH> [--query q.json] [--data body.json]');
    process.exit(1);
  }
  const report = validateParams({ method, path: apiPath, query, body });
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.valid ? 0 : 1);
}

module.exports = { validateParams, loadSchemaForPath, findNamedValues, checkType };
