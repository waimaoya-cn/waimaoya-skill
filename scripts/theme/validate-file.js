/**
 * validate-file.js — 本地校验模版文件（JSON / Liquid），保存前必做（铁律 G.38）
 *
 * 用法: node scripts/theme/validate-file.js --file=<path>
 * JSON:  JSON.parse + templates/*.json 结构检查（sections↔order 同步、cardID 匹配、block_order 匹配）
 * Liquid: 标签配对（if/for/unless/case/capture/schema/style...）、引号/花括号平衡、{% schema %} JSON 解析
 * 输出: { valid, type, errors[], warnings[] }
 */

const fs = require('fs');
const path = require('path');

function readArgs() {
  const args = process.argv.slice(2);
  const f = args.find((a) => a.startsWith('--file='));
  return f ? f.split('=').slice(1).join('=') : (args[0] || '');
}

// ---------- JSON 校验 ----------
function validateJson(text, filePath) {
  const errors = [];
  const warnings = [];
  let obj;
  try { obj = JSON.parse(text); }
  catch (e) { return { valid: false, errors: ['JSON 解析失败: ' + e.message], warnings }; }

  const base = path.basename(filePath);
  const isTemplate = /^(home|product|collection|page|search|blog|cart|contact|list|index|404|password|article|gift_card|account|addresses|order|customers|blog_article|blog_collection)\.json$/.test(base) || base.includes('.json');
  if (obj && typeof obj === 'object' && ('sections' in obj) && ('order' in obj)) {
    const sections = obj.sections || {};
    const order = obj.order || [];
    const secKeys = Object.keys(sections);
    const missingInOrder = secKeys.filter((k) => !order.includes(k));
    const missingInSections = order.filter((k) => !(k in sections));
    if (missingInOrder.length) errors.push('sections 中存在但 order 缺失: ' + missingInOrder.join(', '));
    if (missingInSections.length) errors.push('order 中存在但 sections 缺失: ' + missingInSections.join(', '));
    for (const [sk, sec] of Object.entries(sections)) {
      if (sec && sec.settings && typeof sec.settings === 'object' && 'cardID' in sec.settings && String(sec.settings.cardID) !== String(sk)) {
        errors.push('section ' + sk + ' 的 settings.cardID (' + sec.settings.cardID + ') 与 key 不一致');
      }
      if (sec && sec.blocks && typeof sec.blocks === 'object' && sec.block_order) {
        const bkeys = Object.keys(sec.blocks);
        const miss = bkeys.filter((k) => !sec.block_order.includes(k));
        const orphan = sec.block_order.filter((k) => !(k in sec.blocks));
        if (miss.length) errors.push('section ' + sk + ' blocks 存在但 block_order 缺失: ' + miss.join(', '));
        if (orphan.length) errors.push('section ' + sk + ' block_order 存在但 blocks 缺失: ' + orphan.join(', '));
      }
    }
  }
  return { valid: errors.length === 0, errors, warnings };
}

// ---------- Liquid 校验 ----------
const PAIRS = {
  if: 'endif', unless: 'endunless', for: 'endfor', case: 'endcase',
  capture: 'endcapture', schema: 'endschema', style: 'endstyle',
  javascript: 'endjavascript', form: 'endform', paginate: 'endpaginate',
  comment: 'endcomment',
};

function validateLiquid(text) {
  const errors = [];
  const warnings = [];
  const stack = [];
  const lines = text.split(/\r?\n/);

  // 去除 {% comment %} 块（简化配对，避免误报）
  const stripped = text.replace(/\{%\s*comment\s*%\}[\s\S]*?\{%\s*endcomment\s*%\}/g, '');

  const tagRe = /\{%-?\s*([a-zA-Z_]+)[\s\S]*?-?%\}/g;
  let m;
  while ((m = tagRe.exec(stripped)) !== null) {
    const tag = m[1];
    if (PAIRS[tag]) stack.push({ tag, line: stripped.slice(0, m.index).split('\n').length });
    const endTags = Object.entries(PAIRS).filter(([, e]) => e === tag).map(([s]) => s);
    if (endTags.length) {
      const idx = [...stack].reverse().findIndex((x) => endTags.includes(x.tag));
      if (idx === -1) errors.push('多余的结束标签 {% ' + tag + ' %}（第 ' + stripped.slice(0, m.index).split('\n').length + ' 行）');
      else stack.splice(stack.length - 1 - idx, 1);
    }
  }
  for (const s of stack) errors.push('缺少配对结束标签: {% ' + s.tag + ' %}（第 ' + s.line + ' 行附近）');

  // 引号/花括号平衡
  lines.forEach((line, i) => {
    const noComment = line.replace(/\{%\s*comment\s*%\}.*/g, '');
    let q = 0;
    for (let j = 0; j < noComment.length; j++) {
      if (noComment[j] === '"' && (j === 0 || noComment[j - 1] !== '\\')) q++;
    }
    if (q % 2 !== 0) warnings.push('第 ' + (i + 1) + ' 行双引号数量为奇数（可能未闭合）');
  });

  // {% schema %} 内 JSON 解析
  const schemaMatch = stripped.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
  if (schemaMatch) {
    try { JSON.parse(schemaMatch[1]); }
    catch (e) { errors.push('{% schema %} 内不是合法 JSON: ' + e.message); }
  } else if (/schema\s*%}/.test(stripped) && !/endschema/.test(stripped)) {
    errors.push('存在 {% schema %} 但缺少 {% endschema %}');
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ---------- 入口 ----------
const file = readArgs();
if (!file || !fs.existsSync(file)) {
  console.log(JSON.stringify({ valid: false, errors: ['文件不存在或未指定: ' + (file || '--file=<path>')], warnings: [] }));
  process.exit(1);
}
const text = fs.readFileSync(file, 'utf8');
const ext = path.extname(file).toLowerCase();
const type = ext === '.json' ? 'json' : (ext === '.liquid' ? 'liquid' : 'auto');
const result = type === 'json' ? validateJson(text, file)
  : type === 'liquid' ? validateLiquid(text)
  : (text.trim().startsWith('{') || text.trim().startsWith('[')) ? validateJson(text, file) : validateLiquid(text);
const out = { valid: result.valid, type, file, errors: result.errors, warnings: result.warnings };
console.log(JSON.stringify(out, null, 2));
process.exit(out.valid ? 0 : 1);
