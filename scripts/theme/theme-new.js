/**
 * theme-new.js — 模版装修·全自动一站式入口
 *
 * 一条命令完成: 创建模版 → 应用模板 → 填充文案 → 生成图片 → 翻译 → 刷新缓存
 *
 * 用法:
 *   # 标准模式: 第一步: 不带 --confirm → 生成 token + 输出确认模板
 *   node scripts/theme/theme-new.js --product="水上遥控船模" [options]
 *   # 模板库模式: 从模板库导入
 *   node scripts/theme/theme-new.js --center-theme=1006 --product="商品描述" [options]
 *   # 第二步: 带 --confirm --token=<token> → 验证 token 后全自动执行
 *   node scripts/theme/theme-new.js --product="商品描述" --confirm --brand="品牌" --token=xxx [options]
 *
 *   🛑 不带 --confirm → 生成确认 token + 输出确认模板后退出
 *   🔒 不带有效的 --token → 即使有 --confirm 也拒绝执行
 *   ✅ 带 --confirm + 有效 token → 全自动执行
 *
 * 选项:
 *   --product="描述"       必填: 商品描述
 *   --brand="品牌名"        必填: 品牌名（用户确认后填入）
 *   --center-theme=<id>    可选: 模板库模版ID（模板库模式，跳过本地sample匹配）
 *   --template="<示例模板名>" 可选: 示例模板名(默认自动匹配，与--center-theme互斥)
 *   --local-images="path"  可选: 本地图片文件夹
 *   --image-map="file"     可选: 显式图片映射文件
 *   --translate=force       可选: 强制翻译(默认不翻译)
 *   --confirm              必填: 用户已确认（需配合 --token）
 *   --token=<token>         必填: 第一步生成的确认 token（有效期 10 分钟）
 *   --strict                可选: 验证不通过 exit 2
 *
 * 退出码: 0=成功 | 1=错误 | 2=未确认或验证失败
 */

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { ensureTempDir } = require('../base/exec-helper');
const { execNodeSync } = require('../base/process-runner');
const { tempPath, atomicWriteJson } = require('../base/runtime-context');
const { ensureRenderPreview, printResult: printCacheGateResult } = require('./ensure-render-preview');
const sampleStore = require('./sample-store');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
function runThemeScript(name, args = [], options = {}) {
  const layout = process.argv.find(v => v.startsWith('--layout-plan='));
  if (layout && ['verify-theme.js','decorate-images.js','check-image-parity.js','check-text-parity.js'].includes(name)) args = [...args, layout];
  return execNodeSync(path.join(SKILL_ROOT, 'scripts', 'theme', name), args, {
    cwd: SKILL_ROOT,
    stdio: 'inherit',
    ...options,
  });
}
const TOKEN_FILE = tempPath('theme', '_confirm_token.json');
const TOKEN_TTL_MS = 10 * 60 * 1000; // 10 分钟有效期

function resolveCreatedThemeId(before, after, response, identity) {
  if (!Array.isArray(before) || !Array.isArray(after)) throw Error('Valid before/after shop theme lists required');
  const validId=v=>(typeof v==='number' && Number.isSafeInteger(v) && v>0) || (typeof v==='string' && /^[1-9]\d*$/.test(v) && Number.isSafeInteger(Number(v)));
  if ([...before,...after].some(t=>!t || !validId(t.id))) throw Error('Invalid shop theme list IDs');
  const previous=new Set(before.map(t=>String(t.id)));
  const added=after.filter(t=>!previous.has(String(t.id)) && t.identity===identity);
  const returned=response?.data?.shop_theme_id;
  if (validId(returned)) {
    if (!added.some(t=>String(t.id)===String(returned))) throw Error('Returned new theme ID not verified in fresh list');
    return Number(returned);
  }
  if (added.length!==1) throw Error('Ambiguous creation outcome: reconcile before continuing; never guess maximum ID or recreate');
  return Number(added[0].id);
}

async function main() {
  const args = process.argv.slice(2);
  const product = args.find(a => a.startsWith('--product='))?.split('=').slice(1).join('=') || '';
  const template = args.find(a => a.startsWith('--template='))?.split('=')[1] || '';
  const centerThemeId = parseInt(args.find(a => a.startsWith('--center-theme='))?.split('=')[1]) || 0;
  const localImages = args.find(a => a.startsWith('--local-images='))?.split('=').slice(1).join('=') || '';
  const imageMap = args.find(a => a.startsWith('--image-map='))?.split('=').slice(1).join('=') || '';
  const nativeResults = args.find(a => a.startsWith('--native-results='))?.split('=').slice(1).join('=') || '';
  const translate = args.find(a => a.startsWith('--translate='))?.split('=')[1] || '';
  const brand = (args.find(a => a.startsWith('--brand='))?.split('=')[1] || '').trim();
  const promos = args.find(a => a.startsWith('--promos='))?.split('=').slice(1).join('=') || ''; // v6.46: scrolling promotion messages A|B|C // v6.9：用户未提供品牌则不使用品牌
  const confirmed = args.includes('--confirm');
  const token = args.find(a => a.startsWith('--token='))?.split('=')[1] || '';
  const strict = args.includes('--strict');
  const isCenterTheme = centerThemeId > 0;

  // ═══ 参数名校验: 防止 typos 静默忽略 ═══
  const VALID_ARGS = ['--assets=', '--layout-plan=', '--product=', '--template=', '--center-theme=', '--local-images=', '--image-map=', '--native-results=', '--translate=', '--brand=', '--promos=', '--confirm', '--token=', '--strict'];
  for (const a of args) {
    if (a.startsWith('--') && !VALID_ARGS.some(v => a.startsWith(v))) {
      console.log(`⚠️ 未知参数: ${a.split('=')[0]}`);
      const candidates = VALID_ARGS.filter(v => {
        const d1 = a.split('=')[0];
        const d2 = v.split('=')[0];
        // 简单相似度: 共有的非-前缀字符数 / 较短者长度
        const short = d1.length < d2.length ? d1 : d2;
        const long = d1.length >= d2.length ? d1 : d2;
        let matches = 0;
        for (let i = 2; i < short.length; i++) {
          if (short[i] === long[i] || long.includes(short[i])) matches++;
        }
        return matches >= Math.min(3, short.length - 2);
      });
      if (candidates.length) console.log(`   💡 你是想用: ${candidates.map(c => c.split('=')[0]).join(' / ')} 吗?`);
    }
  }

  if (!product) {
    console.log('❌ 缺少 --product="商品描述"');
    process.exit(1);
  }

  if (isCenterTheme && template) {
    console.log('❌ --center-theme 与 --template 互斥，只能选其一');
    process.exit(1);
  }

  const defaultLanguage = await require('../base/shop-language').getBaseLanguage();
  console.log('默认店铺语言: ' + defaultLanguage.code + '（不会使用聊天语言或默认英文替代）');

  // 进入二段式提交前检查预览凭证，不修改店铺缓存设置。
  // 第一步和确认执行都会复查；验证失败会抛错并阻断装修。
  const cacheApiClient = require('../base/api-client');
  const cacheGate = await ensureRenderPreview(cacheApiClient);
  printCacheGateResult(cacheGate);

  // ═══ 门禁: 没有 --confirm → 生成 token + 输出确认指引 ═══
  if (!confirmed) {
    // 生成一次性确认 token
    const confirmToken = crypto.randomBytes(16).toString('hex');
    const tokenData = {
      token: confirmToken,
      product,
      createdAt: Date.now(),
      ttlMs: TOKEN_TTL_MS,
    };
    ensureTempDir();
    atomicWriteJson(TOKEN_FILE, tokenData);

    // ?? 根据模式选择对应的确认模板
    // 标准模式: theme-confirm.md（含示例模版 Top3 + 装修模式选择）
    // 模板库模式: theme-confirm-theme-center.md（跳过示例模版 + 装修模式选择）
    const promptFile = isCenterTheme ? 'theme-confirm-theme-center.md' : 'theme-confirm.md';
    const tmpl = fs.readFileSync(path.join(SKILL_ROOT, 'prompts', promptFile), 'utf8');

    // 提取第一段：模式选择 + 多语言翻译 + 本地图片（直接展示给用户）
    const m1 = tmpl.match(/## 第一段[：:][\s\S]*?```\n([\s\S]*?)```/);
    const section1 = m1 ? m1[1].trim() : '';

    // 提取第二段：AI 确认计划（Agent 填充后展示）
    const m2 = tmpl.match(/## 第二段[：:][\s\S]*?```\n([\s\S]*?)```/);
    const section2 = m2 ? m2[1].trim() : '';

    const modeText = isCenterTheme
      ? `📚 模板库模式: 从模板库 #${centerThemeId} 导入成品模版 → 只换文字/图片，不改卡片结构`
      : '⭐ 默认模式: 新建空白模版 → 匹配本地示例模板 → 装修';
    console.log('🛑 装修技术两步 — 以下是展示材料指引，token 不代表用户已批准业务方案');
    console.log('智能建站：先按 docs/workflows/site-builder/detailed-confirmation.md 和 prompts/site-builder-confirm.md 给详细报告；普通精简卡不能代替。');
    console.log('明确数据依据、完整菜单/专辑/内容、真实模板预览与需改能力、首页商品布局、图片/联系/SEO-GEO、具体变更、验收和本轮决策。');
    console.log('模板单项选择只确认模板；风格/图片等未决项保持待定。已获同范围授权不重复询问，原缓存/API/QA/发布门禁照常执行。');
    console.log('');
    console.log('═══ 模式 ═══');
    console.log(modeText);
    console.log('');
    if (!isCenterTheme) {
      console.log('═══ 第一段：直接展示给用户 ═══');
      console.log(section1);
      console.log('');
    }
    console.log('═══ 第二段：Agent 填充后展示 ═══');
    console.log(`  已知: 商品 = ${product}`);
    if (localImages) console.log(`  已知: 本地图片 = ${localImages}`);
    if (isCenterTheme) console.log(`  已知: 模板库ID = ${centerThemeId}`);
    if (template) console.log(`  已知: 模板 = ${template}`);
    if (isCenterTheme) {
      console.log('  需补: 品类细化、客群、卖点、场景、关键词、品牌名、配色');
      console.log('  📚 注意: 模板库模式 → 跳过示例模版匹配和装修模式选择');
    } else {
      console.log('  需补: 品类细化、客群、卖点、场景、关键词、Top3模板及实际适配依据；配色/品牌等如未定则标注待定');
    }
    console.log('');
    console.log(section2);
    console.log('');
    const centerFlag = isCenterTheme ? ` --center-theme=${centerThemeId}` : '';
    console.log('具体装修执行范围已获用户确认或已有明确授权后，执行（仅选模板不足以授权本命令）:');
    console.log(`  node scripts/theme/theme-new.js --product="${product}"${centerFlag} --confirm --token=${confirmToken}${brand ? ` --brand="${brand}"` : ''}${localImages ? ` --local-images="${localImages}"` : ''}${imageMap ? ` --image-map="${imageMap}"` : ''}${template ? ` --template="${template}"` : ''}${translate ? ` --translate=${translate}` : ''}`);
    process.exit(2);
  }

  // ═══ 品牌校验(v6.9): 用户未提供品牌时不使用品牌，不拒绝执行 ═══
  if (confirmed && !brand) {
    console.log('ℹ️ 未提供品牌名，装修将不生成品牌相关文案（可后续由用户补充后重跑）');
  }

  // ═══ Token 验证: 有 --confirm 但没有有效 token → 拒绝 ═══
  if (!token) {
    console.log('🛑 拒绝执行: 提供了 --confirm 但缺少 --token=<token>');
    console.log('   二段式提交要求: 先不带 --confirm 获取 token，再带 --confirm --token=<token> 执行');
    process.exit(2);
  }

  if (!fs.existsSync(TOKEN_FILE)) {
    console.log('🛑 拒绝执行: 未找到确认 token 文件。请先运行一次不带 --confirm 的命令。');
    process.exit(2);
  }

  const tokenData = JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf8'));
  const tokenAge = Date.now() - tokenData.createdAt;

  if (tokenData.token !== token) {
    console.log('🛑 拒绝执行: token 不匹配。请重新运行不带 --confirm 的命令获取新 token。');
    process.exit(2);
  }

  if (tokenAge > TOKEN_TTL_MS) {
    console.log(`🛑 拒绝执行: token 已过期 (${Math.round(tokenAge / 60000)} 分钟前，有效期 ${TOKEN_TTL_MS / 60000} 分钟)。请重新运行不带 --confirm 的命令。`);
    process.exit(2);
  }

  const creationCheckpoint = tempPath('theme', '_creation_checkpoint.json');
  if (fs.existsSync(creationCheckpoint)) {
    const prior = JSON.parse(fs.readFileSync(creationCheckpoint, 'utf8'));
    if (prior.status !== 'resolved') throw Error('A prior theme creation is unresolved; inspect its checkpoint and reconcile the shop list. Do not repeat creation.');
  }

  // ✅ Token 验证通过，清除已有 token（一次性使用）
  try { fs.unlinkSync(TOKEN_FILE); } catch (_) {}

  // 品牌加入 product context 供 fill-text 使用
  const productCtx = brand ? `${brand.toUpperCase()} ${product}` : product;
  console.log('=== WaiMaoYa 模版装修·全自动 ===');
  console.log(`商品: ${productCtx}`);
  if (localImages) console.log(`本地图片: ${localImages}`);
  if (imageMap) console.log(`图片映射: ${imageMap}`);
  if (template) console.log(`模板: ${template}`);
  console.log('');

  // ═══ Step 1: 创建模版 ═══
  console.log(isCenterTheme ? '[1/5] 从模板库导入...' : '[1/6] 创建新模版...');
  const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));
  let themeId;

  // 🔑 检测店铺类型，确定 identity 和 samples 路径
  const initR = await api.get('/api/skill/base/init');
  const shopType = initR.code === 200 ? Number(initR.data?.shop_type) : null;
  if (![10,20].includes(shopType)) throw Error('Cannot verify shop type; no theme has been created');
  const IDENTITY = shopType === 20 ? 'new_default_theme_b2b' : 'new_default_theme';
  console.log(`  店铺类型: ${shopType === 20 ? 'B2B (birox)' : shopType === 10 ? 'B2C (mirox)' : '未知'} → ${IDENTITY}`);

  const beforeR = await api.get('/api/skill/theme/get-shop-theme-list');
  if (beforeR.code !== 200 || !Array.isArray(beforeR.data)) throw Error('Cannot snapshot themes before creation');
  const checkpoint = {status:'creating',identity:IDENTITY,language:defaultLanguage.code,before_ids:beforeR.data.map(t=>t.id),
    center_theme_id:centerThemeId||null,createdAt:new Date().toISOString()};
  atomicWriteJson(creationCheckpoint, checkpoint);
  const addR = isCenterTheme
    ? await api.post('/api/skill/theme/center-add-theme-to-shop', {theme_id:centerThemeId})
    : await api.post('/api/skill/theme/shop-add-theme', {theme_identity:IDENTITY});
  atomicWriteJson(creationCheckpoint, {...checkpoint,status:'needs_reconciliation',response:addR});
  if (addR.code !== 200) throw Error('Theme creation did not return success; reconcile before retry');
  const afterR = await api.get('/api/skill/theme/get-shop-theme-list');
  if (afterR.code !== 200) throw Error('Cannot read back newly created theme; reconcile checkpoint');
  themeId = resolveCreatedThemeId(beforeR.data, afterR.data, addR, IDENTITY);
  atomicWriteJson(creationCheckpoint, {...checkpoint,status:'resolved',theme_id:themeId});
  console.log('  ✅ 已核实新主题 ID: ' + themeId);

  atomicWriteJson(tempPath('theme-decoration', String(themeId), 'created-theme.json'), {theme_id:themeId, identity:IDENTITY, createdAt:new Date().toISOString(), next:'Resume existing theme; never recreate for missing assets'});

  // 验证 identity 必须 new_ 开头
  {
    const verifyR = await api.get('/api/skill/theme/get-shop-theme-list');
    const t = (verifyR.data || []).find(t => Number(t.id) === themeId);
    if (!t || !t.identity || t.identity !== IDENTITY) {
      console.log('❌ 该模版不是新架构模版，不支持 AI 模版装修');
      process.exit(1);
    }
  }

  // 重命名
  const shortName = product.split(/[,，]/)[0].trim();
  const themeBrand = brand ? brand.toUpperCase().replace(/\s+/g, '_').substring(0, 20) : shortName.toUpperCase().replace(/\s+/g, '_').substring(0, 20);
  await api.post('/api/skill/theme/rename-theme', {
    theme_id: themeId, new_name: `${shortName} - ${themeBrand}`
  });
  console.log(`  名称: ${shortName} - ${themeBrand}`);

  // ═══ Step 2: 应用模板 ═══
  // 📚 模板库模式跳过本步（导入的模版已有完整卡片）
  const actualTmpl = isCenterTheme ? null : await (async () => {
    console.log('[2/6] 应用模板...');
    // 动态解析模板：显式指定 → 不存在时自动取 samples 中第一个可用模板（不硬编码模板名）
    // v6.25: 未指定时优先 normal 推荐模版，跳过 recommend_level="low" 的复杂模版（main/boutique/parade）
    const sampleDataFile = sampleStore.familyMetaFile(IDENTITY, 'sample_data.json');
    const lowRecommend = new Set();
    try {
      const sampleData = JSON.parse(fs.readFileSync(sampleDataFile, 'utf8'));
      for (const item of sampleData) if (item.recommend_level === 'low') lowRecommend.add(item.identity);
    } catch (_) {}
    const resolveTemplate = (name) => {
      if (name) {
        if (sampleStore.listTemplates(IDENTITY).includes(name)) return name;
        throw Error('The explicitly selected sample does not exist; do not silently substitute: ' + name);
      }
      try {
        const tpls = sampleStore.listTemplates(IDENTITY);
        if (tpls.length) {
          const normal = tpls.filter((t) => !lowRecommend.has(t));
          if (normal.length) return normal[0];
          console.log('  ⚠️ 默认模版为复杂模版（recommend_level=low）: ' + tpls[0]);
          return tpls[0];
        }
      } catch (_) {}
      return null; // v7.23：不再硬编码示例模板名（无可用模板时交由调用方报错退出）
    };
    const a = resolveTemplate(template);
    if (!a) { console.error('❌ 无可用示例模板（samples 目录缺失或为空）'); process.exit(1); }
    const tmplDir = sampleStore.materialize(IDENTITY, a);
    const files = [
      { dir: 'config', file: 'settings_data.json', data: fs.readFileSync(path.join(tmplDir, 'config', 'settings_data.json'), 'utf8') },
      { dir: 'templates', file: 'home.json', data: fs.readFileSync(path.join(tmplDir, 'templates', 'home.json'), 'utf8') },
    ];
    try { files.push({ dir: 'sections', file: 'header-group.json', data: fs.readFileSync(path.join(tmplDir, 'sections', 'header-group.json'), 'utf8') }); } catch {}
    try { files.push({ dir: 'sections', file: 'footer-group.json', data: fs.readFileSync(path.join(tmplDir, 'sections', 'footer-group.json'), 'utf8') }); } catch {}
    try { files.push({ dir: 'templates', file: 'collection.json', data: fs.readFileSync(path.join(tmplDir, 'templates', 'collection.json'), 'utf8') }); } catch {}
    try { files.push({ dir: 'templates', file: 'product.json', data: fs.readFileSync(path.join(tmplDir, 'templates', 'product.json'), 'utf8') }); } catch {}
    // Resolve every file before the first template write, not halfway through
    // applying a multi-file sample when the attachment service is unavailable.
    for (const f of files) f.data = await require('../base/delivery-payload').prepareDeliveryPayload(f.data, api);
    for (const f of files) {
      const r = await api.post('/api/skill/theme-liquid/save-file-content', {
        theme_id: themeId, dir_name: f.dir, file_name: f.file, file_content: f.data
      });
      if (r.code !== 200) throw Error('Template write failed: ' + f.file + ': ' + r.message);
    }
    console.log(`  ✅ 模板 ${a} 已应用`);
    return a;
  })();

  // 🚨 v5.3: header 子卡片净化（rules #69：应用模版后必须移除巨型菜单子卡片，仅保留 topbar）
  try {
    const { sanitizeHeaderBlocks } = require(path.join(SKILL_ROOT, 'scripts/theme/sanitize-header-blocks.js'));
    await sanitizeHeaderBlocks(themeId);
  } catch (e) {
    console.log('  ⚠️ header 子卡片净化异常: ' + (e.message || '').slice(0, 100));
  }

  const stepOffset = isCenterTheme ? 0 : 1; // center-theme: skip step 2, renumber
  const S = (n) => `[${n}/${isCenterTheme ? 5 : 6}]`;

  // ═══ Step 3: 填充文案 ═══
  console.log(`${S(3 - stepOffset)} 填充文案...`);
  try {
    const verifyArgs = [themeId, '--fix', '--product=' + productCtx, '--identity=' + IDENTITY];
    if (brand) verifyArgs.push('--brand=' + brand);
    if (promos) verifyArgs.push('--promos=' + promos);
    if (actualTmpl) verifyArgs.push('--template=' + actualTmpl);
    runThemeScript('verify-theme.js', verifyArgs);
  } catch (e) {
    console.log('❌ 文案检查未通过；保留当前主题，仅修复/续跑本步骤:', e.message?.slice(0, 100));
    process.exit(2);
  }

  // ═══ Step 4: 生成图片 ═══
  console.log(`${S(4 - stepOffset)} 生成图片...`);
  const imageArgs = [themeId, '--confirm', '--product=' + productCtx, '--identity=' + IDENTITY];
  if (isCenterTheme) imageArgs.push('--images-only');
  const assetArg = args.find(v => v.startsWith('--assets='));
  if (assetArg) imageArgs.push(assetArg);
  if (localImages) imageArgs.push('--local-images=' + localImages);
  if (imageMap) imageArgs.push('--image-map=' + imageMap);
  if (nativeResults) imageArgs.push('--native-results=' + nativeResults);
  if (actualTmpl) imageArgs.push('--template=' + actualTmpl);
  let imageStepFailed = false;
  try {
    runThemeScript('decorate-images.js', imageArgs, { timeout: 600000 });
  } catch (e) {
    if (Number(e.status || e.code) === 3) {
      console.log('图片任务已生成；记录当前 theme_id 并完成参考生图/WebP/审核，然后只续跑该主题的 decorate-images 与剩余校验，不重新运行创建。智能建站继续其他独立任务。');
      process.exit(3);
    }
    imageStepFailed = true;
    console.log('❌ 图片生成失败，停止后续主题验收，避免交付半成品。');
    process.exit(2);
  }
  try {
    runThemeScript('check-image-value-objects.js', [themeId]);
  } catch (_) {
    console.log('❌ 图片对象结构校验失败，停止后续主题验收。');
    process.exit(2);
  }

  // ═══ Step 5: 翻译(可选)═══
  if (translate === 'force' || translate === 'smart') {
    const mode = translate === 'force' ? 'force' : 'smart';
    const label = translate === 'force' ? '强制翻译' : '智能翻译';
    console.log(`${S(5 - stepOffset)} ${label}(收集文本)...`);
    try {
      runThemeScript('translate-text.js', [themeId, '--mode=' + mode], { timeout: 30000 });
      console.log(`  ⚠️ ${label}文本已收集到 temp/_translate_texts.json,需手动翻译后执行:`);
      console.log(`     node scripts/theme/translate-text.js ${themeId} --apply`);
    } catch (e) {
      console.log(`  ⚠️ ${label}收集异常:`, e.message?.slice(0, 100));
    }
  } else {
    console.log(`${S(5 - stepOffset)} 跳过翻译 (加 --translate=force 或 --translate=smart 启用)`);
  }

  // ═══ Step 6: 验证 + 刷新缓存 ═══
  console.log(`${S(6 - stepOffset)} 验证...`);
  try {
    const strictArgs = [themeId, '--strict', '--identity=' + IDENTITY];
    if (actualTmpl) strictArgs.push('--template=' + actualTmpl);
    runThemeScript('verify-theme.js', strictArgs);
  } catch (e) {
    console.log('❌ 验证未通过；不得以缺外部生图 Key 或未加 --strict 放行'); process.exit(2);
  }
  // ═══ Step 6.2: 默认模式硬门禁 — 图片/文字与示例模版保持一致（v6.103）═══
  if (actualTmpl) {
    console.log(`${S(6 - stepOffset)} 示例一致性硬门禁（图片/文字）...`);
    try {
      runThemeScript('check-image-parity.js', [themeId, '--template=' + actualTmpl, '--identity=' + IDENTITY]);
    } catch (e) {
      console.log('❌ 图片与示例模版不一致（默认模式：示例未配置的图不得新增，示例已配置的图必须替换且本地化）');
      process.exit(2);
    }
    try {
      runThemeScript('check-text-parity.js', [themeId, '--template=' + actualTmpl, '--identity=' + IDENTITY]);
    } catch (e) {
      console.log('❌ 文字长度与示例模版不一致（需落在示例字长 0.5x~2.0x，请按 content-quality.md 调整）');
      process.exit(2);
    }
    try {
      runThemeScript('check-content-quality.js', [themeId]);
    } catch (e) {
      console.log('❌ 内容质量未达标（营销词密集或同 section 卡片相似度过高，请按 content-quality.md 差异化重写）');
      process.exit(2);
    }
  }
  // ═══ Step 6.5: 相邻背景交替间距检查 + 插件配色同步 ═══
  console.log(`${S(6 - stepOffset)} 间距归一化 + 间距检查（硬门禁）+ 插件配色同步...`);
  try {
    runThemeScript('normalize-section-padding.js', [themeId], { timeout: 60000 });
  } catch (e) {
    console.log('⚠️ 间距归一化失败:', String((e && e.message) || e).slice(0, 120));
  }
  try {
    runThemeScript('theme-spacing-check.js', [themeId], { timeout: 60000 });
  } catch (e) {
    console.log('❌ 装修卡片间距检查未通过（相邻衔接需 ≤120px、不同背景衔接两侧 ≥40px），请按提示修复 padding 后复查');
    process.exit(2);
  }
  try {
    runThemeScript('theme-plugins.js', [themeId, '--sync'], { timeout: 120000 });
  } catch (e) {
    console.log('⚠️ 插件配色同步异常:', e.message?.slice(0, 100));
  }

  // ═══ Step 6.6: 浏览器真实加载检查硬门禁（v6.106，rules #111）═══
  console.log(`${S(6 - stepOffset)} 浏览器真实加载检查（Chrome 加载预览地址 + 截图 + 布局/视觉）...`);
  try {
    runThemeScript('qa-rendered-visual.js', [themeId], { timeout: 300000 });
  } catch (e) {
    console.log('❌ 浏览器真实加载检查未通过（PC/平板/手机均须完成实际验收，适配器评分仅辅助；见 temp/site-builder/qa/' + themeId + '/qa-report.json 与截图），请按 ui-issue 找原因→修复→重跑 qa-rendered-visual.js 重新评分（≤10 轮）；客观原因无法提升时记录 objectiveExit 交用户决策');
    process.exit(2);
  }

  // 装修预览已逐次绕过两个渲染缓存，无需为每轮查看效果自动刷新全店/CDN。
  // 正式发布后的缓存刷新由发布工作流按既有授权单独处理。

  // ═══ 完成 ═══
  if (imageStepFailed) {
    console.log(`\n⚠️ 装修完成，但图片生成部分失败，请检查上方图片日志后重试。`);
  } else {
    console.log(`\n✅ 装修完成!`);
  }
  // 每次浏览前重新生成，避免重复使用此前的 CDN 响应；报告不保存短期凭证。
  console.log(`查看效果前生成新地址: node scripts/theme/preview-url.js --path=/ --theme-id=${themeId}`);
}
module.exports = { resolveCreatedThemeId };
if (require.main === module) main().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
