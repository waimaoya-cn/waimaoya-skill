/**
 * ree-generate.js — 蓝图驱动生成器（机械执行，无语义决策）
 *
 * 前置门禁：蓝图必须通过 ree-blueprint-check.js --require-approved（status=approved）
 * 流程：
 *   1. 校验蓝图（exec 校验器）
 *   2. 读取 analysis JSON（--analysis，供 content_map auto/download 提取）
 *   3. 按蓝图 pages.homepage.sections 实例化 section：
 *      - settings/blocks 默认值从 schemas JSON 生成（零硬编码）
 *      - content_map：auto → 从 analysis 按路径取值；download → URL 图片方式二直传回填（img_url）；manual → 跳过并告警
 *   4. 写入 home.json（sections + order）→ 保存 → 回读验证
 *
 * 用法:
 *   node scripts/theme/ree-generate.js <theme_id> <blueprint.json> [--analysis=<analysis.json>] [--identity=<id>]
 */

const fs = require('fs');
const path = require('path');
const { execNodeSync } = require('../base/process-runner');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require('../base/api-client');
const fileCache = require('../base/file-cache');
const { uploadImage } = require('../base/upload-image');

const CHECKER = path.join(SKILL_ROOT, 'scripts', 'theme', 'ree-blueprint-check.js');

// ── schema 默认值生成（零硬编码，按 {% schema %} settings 类型）──
function defaultForSetting(s) {
  switch (s.type) {
    case 'language_input':
      return typeof s.default === 'string' && s.default ? { text: s.default, lang_params: [] } : { text: '', lang_params: [] };
    case 'image_picker':
      return { src: '', alt: { text: '', lang_params: [] }, width: '', height: '', ratio: '', type: '' };
    case 'url':
      return { url_type: '', url_value: '', object_id: '', object_title: '' };
    case 'checkbox':
      return !!s.default;
    default:
      return s.default !== undefined && s.default !== null ? s.default : '';
  }
}

function buildSettings(settingsDef) {
  const out = {};
  for (const s of settingsDef || []) {
    if (s.id) out[s.id] = defaultForSetting(s);
  }
  return out;
}

function buildBlocks(blocksDef, preset) {
  const blocks = {};
  const order = [];
  const defs = (preset && preset.blocks && preset.blocks.length) ? preset.blocks : (blocksDef || []).slice(0, 3).map((b) => ({ type: b.type }));
  defs.forEach((d, i) => {
    const bk = `block_${i + 1}`;
    const def = (blocksDef || []).find((b) => b.type === d.type);
    const settings = {};
    for (const s of (def && def.settings) || []) {
      if (s.id) settings[s.id] = defaultForSetting(s);
    }
    blocks[bk] = {
      name: def && def.name ? { text: (def.name.text || ''), lang_params: { en: ((def.name.lang_params || {}).en || '') } } : { text: '', lang_params: {} },
      type: d.type,
      settings,
    };
    order.push(bk);
  });
  return { blocks, order };
}

// ── 路径取值（analysis JSON）──
function getByPath(obj, p) {
  const parts = String(p).split('.').flatMap((s) => (s.includes('[') ? s.replace(/\]/g, '').split('[') : [s]));
  let cur = obj;
  for (const part of parts) {
    if (cur == null) return null;
    cur = cur[part];
  }
  return cur;
}

const ALLOWED_IMG_EXT = new Set(['.gif', '.jfif', '.jpe', '.jpeg', '.jpg', '.pjp', '.pjpeg', '.png', '.webp', '.avif']);

function randomSuffix() {
  return Math.random().toString(36).slice(2, 8);
}

// ── 主流程 ──
async function main() {
  const args = process.argv.slice(2);
  const themeId = args[0];
  const bpFile = args.find((a, i) => i > 0 && !a.startsWith('--'));
  const analysisArg = args.find((a) => a.startsWith('--analysis='));
  const identityArg = args.find((a) => a.startsWith('--identity='));
  const identity = identityArg ? identityArg.split('=').slice(1).join('=') : 'new_default_theme';
  if (!themeId || !bpFile) {
    console.log('用法: node scripts/theme/ree-generate.js <theme_id> <blueprint.json> [--analysis=<file>] [--identity=<id>]');
    process.exit(1);
  }

  // 门禁：校验器（require-approved）
  try {
    execNodeSync(CHECKER, [path.resolve(bpFile), '--require-approved'], { stdio: 'inherit', timeout: 30000 });
  } catch (e) {
    console.error('🛑 蓝图未 approved 或校验失败，拒绝生成');
    process.exit(1);
  }

  const bp = JSON.parse(fs.readFileSync(bpFile, 'utf8'));
  const analysis = analysisArg ? JSON.parse(fs.readFileSync(analysisArg.split('=').slice(1).join('='), 'utf8')) : null;
  const schemasRoot = path.join(SKILL_ROOT, 'docs', 'theme', 'schemas', identity);

  const hr = await fileCache.getFresh(themeId, 'templates', 'home.json');
  const home = JSON.parse(hr.content);
  const report = [];
  const skippedManual = [];

  const homepage = bp.pages.homepage;
  if (!homepage) {
    console.error('❌ 蓝图缺少 pages.homepage（初版仅支持 homepage 生成）');
    process.exit(1);
  }

  for (const sec of homepage.sections) {
    if (sec.type === '__new__') {
      report.push({ id: sec.id, type: '__new__', action: '跳过：需按 component-development.md 新开发后重新生成' });
      continue;
    }
    const schemaFile = path.join(schemasRoot, require('../base/runtime-protocol').schemaFileStem(sec.type) + '.json');
    if (!fs.existsSync(schemaFile)) {
      report.push({ id: sec.id, type: sec.type, action: '跳过：无 schema' });
      continue;
    }
    const schema = require('../base/runtime-protocol').readRuntimeJson(schemaFile);
    const key = sec.type + '-' + randomSuffix();
    const settings = buildSettings(schema.settings);
    const { blocks, order: blockOrder } = buildBlocks(schema.blocks, (schema.presets || [])[0]);

    // 应用 config（非内容配置直写）
    for (const [k, v] of Object.entries(sec.config || {})) {
      if (k in settings) settings[k] = v;
    }
    settings.cardID = key;
    settings.visibility = true; // 系统默认隐藏逻辑：undefined 视为隐藏，必须显式开启
    home.sections[key] = {
      type: sec.type,
      blocks,
      block_order: blockOrder,
      settings,
      name: schema.name || { text: sec.type, lang_params: {} },
    };

    // 蓝图 blocks（可选）：覆盖默认 blocks
    let applied = [];
    let usedBlocks = blocks;
    let usedBlockOrder = blockOrder;
    if (Array.isArray(sec.blocks) && sec.blocks.length) {
      const nb = {};
      const no = [];
      const blocksDef = schema.blocks || [];
      for (const [bi, sb] of sec.blocks.entries()) {
        const bk = sb.id || 'block_' + (bi + 1);
        const def = blocksDef.find((b) => b.type === sb.type);
        const bs = {};
        for (const s of (def && def.settings) || []) if (s.id) bs[s.id] = defaultForSetting(s);
        for (const [f, m] of Object.entries(sb.content_map || {})) {
          if (!(f in bs)) continue;
          if (m.mode === 'value') {
            if (bs[f] && typeof bs[f] === 'object' && 'text' in bs[f]) bs[f].text = String(m.value);
            else bs[f] = m.value;
            applied.push(`${bk}.${f}←value`);
          } else if (m.mode === 'download') {
            let src = m.from || '';
            if (/^\/\//.test(src)) src = 'https:' + src;
            if (src && /^https?:/i.test(src)) {
              const ext = '.' + (src.split('?')[0].split('.').pop() || '').toLowerCase();
              if (ALLOWED_IMG_EXT.has(ext)) {
                try {
                  // v6.95：URL 图片一律方式二（img_url 直传），禁止先下载再 base64 上传
                  const up = await uploadImage({ src, groupType: 'diy' });
                  if (bs[f] && typeof bs[f] === 'object' && 'src' in bs[f]) bs[f].src = up;
                  else bs[f] = { src: up };
                  applied.push(`${bk}.${f}←download`);
                } catch (e) { skippedManual.push(`${sec.id}.${bk}.${f}（图片上传失败 ${e.message.slice(0, 40)}）`); }
              }
            }
          }
        }
        nb[bk] = {
          name: def && def.name ? { text: (def.name.text || ''), lang_params: { en: ((def.name.lang_params || {}).en || '') } } : { text: '', lang_params: {} },
          type: sb.type,
          settings: bs,
        };
        no.push(bk);
      }
      usedBlocks = nb;
      usedBlockOrder = no;
    }
    home.sections[key].blocks = usedBlocks;
    home.sections[key].block_order = usedBlockOrder;

    // 应用 content_map
    for (const [field, m] of Object.entries(sec.content_map || {})) {
      if (!(field in settings)) continue;
      if (m.mode === 'manual') {
        if (!m.from) skippedManual.push(`${sec.id}.${field}`);
        continue;
      }
      if (m.mode === 'value') {
        if (settings[field] && typeof settings[field] === 'object' && 'text' in settings[field]) {
          settings[field].text = String(m.value);
        } else {
          settings[field] = m.value;
        }
        applied.push(`${field}←value`);
        continue;
      }
      let value = null;
      if (m.from && analysis) value = getByPath(analysis, m.from);
      if (m.mode === 'auto') {
        if (typeof value === 'string' && value) {
          if (settings[field] && typeof settings[field] === 'object' && 'text' in settings[field]) {
            settings[field].text = value;
          } else {
            settings[field] = value;
          }
          applied.push(`${field}←auto`);
        }
      } else if (m.mode === 'download') {
        const src = (typeof m.from === 'string' && /^https?:/i.test(m.from)) ? m.from : (value || '');
        if (src && /^\/\//.test(src)) src = 'https:' + src;
        if (src && /^https?:/i.test(src)) {
          const ext = '.' + (src.split('?')[0].split('.').pop() || '').toLowerCase();
          if (!ALLOWED_IMG_EXT.has(ext)) {
            skippedManual.push(`${sec.id}.${field}（图片格式不支持: ${ext}）`);
            continue;
          }
          try {
            // v6.95：URL 图片一律方式二（img_url 直传），禁止先下载再 base64 上传
            const uploaded = await uploadImage({ src, groupType: 'diy' });
            if (settings[field] && typeof settings[field] === 'object' && 'src' in settings[field]) {
              settings[field].src = uploaded;
            } else {
              settings[field] = { src: uploaded };
            }
            applied.push(`${field}←download(${uploaded.slice(0, 30)}…)`);
          } catch (e) {
            skippedManual.push(`${sec.id}.${field}（下载失败 ${e.message.slice(0, 50)}）`);
          }
        } else {
          skippedManual.push(`${sec.id}.${field}（无有效图片来源）`);
        }
      }
    }

    home.order.push(key);
    report.push({ id: sec.id, key, type: sec.type, applied });
  }

  const save = await api.post('/api/skill/theme-liquid/save-file-content', {
    theme_id: themeId, dir_name: 'templates', file_name: 'home.json', file_content: JSON.stringify(home),
  });
  console.log(`保存 home.json: ${save.code === 200 ? '成功' : '失败 ' + save.message}`);

  console.log('\n===== 生成报告 =====');
  console.log(JSON.stringify(report, null, 2));
  if (skippedManual.length) {
    console.log(`\n⚠️ manual/失败跳过（${skippedManual.length}）：`);
    skippedManual.forEach((s) => console.log('  ' + s));
  }
  // 验收时再领取凭证，不把临时凭证写入生成报告，也不输出旧的无凭证链接。
  console.log(`\n查看效果前生成新地址: node scripts/theme/preview-url.js --path=/ --theme-id=${themeId}`);
}

main().catch((e) => {
  console.error('FATAL:', e.message);
  process.exit(1);
});
