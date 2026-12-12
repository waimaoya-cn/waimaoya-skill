/* eslint-disable */
/**
 * 智能建站-图片来源规划（用户指定网址采集(site) > 本地图(local) > AI 生图(ai) > 无图(skip)）
 * 输入：
 *   temp/site-builder/site-data.json（店铺数据）
 *   --site-dir=<采集输出根目录>  用户指定网址采集目录（collect-site-images.js 输出，递归扫描分类子文件夹）
 *   --local-dir=<本地图文件夹>   本地图片文件夹（递归扫描）
 *   --ai=0/1 强制开关
 *   --plan=temp/site-builder/framework-plan.json（规划专辑/页面目标）
 * AI 检测：config/image-ai-config.json（默认 provider + enabled）+ 外部密钥文件（apiKeys）
 * 输出：temp/site-builder/assets-plan.json（每张图的来源 site/local/ai/skip、目标与提示词）
 * 用法：node scripts/builder/site-assets.js [--site-dir="temp/site-builder/collected"] [--local-dir="<image-directory>"] [--ai=1] [--mode=site|local|ai]
 * --mode：按采集计划确认的图片模式锁定首选来源（site=网站下载 > 本地 > AI；local=本地优先；ai=仅 AI 生图），无图时降级下一级
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const { resolveLobsterAIDir } = require(path.join(SKILL_ROOT, 'scripts/base/site-config'));

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function aiConfigured() {
  try {
    const { checkConfigReady } = require(path.join(SKILL_ROOT, 'scripts/image-gen/image-client'));
    return !!checkConfigReady().ok;
  } catch (_) { return false; }
}

/** 递归扫描图片文件夹（兼容采集输出的分类子文件夹），返回带相对分类路径的清单 */
function scanImages(rootDir) {
  const out = [];
  if (!rootDir || !fs.existsSync(rootDir)) return out;
  const absRoot = path.resolve(rootDir);
  function walk(dir, rel) {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const fp = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name === "rejected") continue; walk(fp, path.join(rel, e.name)); continue; }
      if (!e.isFile()) continue;
      if (!/\.(png|jpe?g|webp|gif|avif)$/i.test(e.name)) continue;
      const relPath = path.join(rel, e.name);
      out.push({ path: fp, relPath, category: rel });
    }
  }
  walk(absRoot, '');
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const siteDir = getArg(args, 'site-dir', '');
  const localDir = getArg(args, 'local-dir', '');
  const planArg = getArg(args, 'plan', '');
  const aiArg = getArg(args, 'ai', '');
  const modeArg = getArg(args, 'mode', '');
  const aiEnabled = aiArg === '1' ? true : aiArg === '0' ? false : aiConfigured();
  const dataFile = require('../base/runtime-context').tempPath('site-builder', 'site-data.json');
  const data = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : { products: [], collections: [] };

  // 递归扫描：用户指定网址采集目录优先于本地文件夹
  const siteFiles = scanImages(siteDir);
  const localFiles = scanImages(localDir);
  const totalSite = siteFiles.length;
  const totalLocal = localFiles.length;
  const plan = [];

  // 目标用途 → 采集分类子文件夹关键词（按优先级）
  const TYPE_CATEGORY_HINTS = {
    banner: ['hero-banner', 'homepage', 'carousel'],
    collection: ['custom_page', 'section-banner'],
    page: ['custom_page', 'hero-banner', 'homepage'],
    product: ['custom_page', 'section-banner'],
    blog: ['blog_cover', 'blog_content', 'blog'],
  };
  function pickByCategory(files, type) {
    if (!files.length) return null;
    const hints = TYPE_CATEGORY_HINTS[type] || [];
    if (hints.length) {
      for (const h of hints) {
        const hit = files.find(x => String(x.category || '').replace(/\\/g, '/').toLowerCase().includes(h.toLowerCase()));
        if (hit) return hit;
      }
    }
    return files[0];
  }

  const add = (target, type, prompt) => {
    let source = 'skip';
    let localFile = '';
    // --mode=site|local|ai：按采集计划确认的图片模式锁定首选来源，无图时按原链降级（P6）
    const chain = modeArg === 'ai' ? [] : modeArg === 'local' ? [localFiles, siteFiles] : [siteFiles, localFiles];
    const names = modeArg === 'local' ? ['local', 'site'] : ['site', 'local'];
    for (let i = 0; i < chain.length; i++) {
      if (chain[i].length) {
        const hit = pickByCategory(chain[i], type);
        if (hit) { source = names[i]; localFile = hit.path; chain[i].splice(chain[i].indexOf(hit), 1); break; }
      }
    }
    if (source === 'skip' && aiEnabled) source = 'ai'; // mode=ai 时若无 AI 配置则 skip（确认点已校验，脚本兜底）
    plan.push({ target, type, source, localFile, prompt: source === 'ai' ? prompt : '' });
  };

  add('home_banner', 'banner', (data.shop && data.shop.shopName || 'brand') + ' homepage hero banner, ecommerce, clean product showcase, no text');
  for (const c of (data.collections || []).slice(0, 12)) {
    if (c.image) continue; // v5.1：已有专辑图不覆盖，只补缺图（与商品一致）
    add('collection_' + c.id, 'collection', c.title + ' category banner, ecommerce, product category, no text');
  }
  // v6.11 铁律：商品无图 = 商品数据异常；禁止用采集/场景图占位回填，仅记录缺图清单供商家补图
  const productMissingImages = [];
  for (const p of (data.products || [])) { if (!p.image) productMissingImages.push({ id: p.id, title: p.title }); }

  // 规划对象（阶段 3 框架确定后传入）：新增专辑/页面目标
  if (planArg && fs.existsSync(planArg)) {
    const planData = JSON.parse(fs.readFileSync(planArg, 'utf8').replace(/^\uFEFF/, ''));
    const slug = (t) => String(t || 'item').replace(/\s+/g, '_').replace(/[^\w\-\u4e00-\u9fa5]/g, '').slice(0, 40) || 'item';
    for (const c of (planData.collections || []).slice(0, 30)) {
      add('collection_new_' + slug(c.title), 'collection', c.title + ' category banner, ecommerce, product category, no text');
    }
    for (const pg of (planData.pages || []).slice(0, 30)) {
      add('page_new_' + slug(pg.title), 'page', pg.title + ' page hero, ecommerce, clean, no text');
    }
  }

  const out = {
    generatedAt: new Date().toISOString(),
    siteDir: siteDir || null,
    localDir: localDir || null,
    aiEnabled,
    strategy: modeArg === 'ai' && !aiEnabled ? 'ai-requested-no-config' : modeArg ? (modeArg + '-first') : totalSite ? 'site-first' : totalLocal ? 'local-first' : aiEnabled ? 'ai-first' : 'no-image',
    mode: modeArg || 'auto',
    siteAvailable: totalSite,
    localAvailable: totalLocal,
    productMissingImages,
    items: plan,
    summary: {
      site: plan.filter((x) => x.source === 'site').length,
      local: plan.filter((x) => x.source === 'local').length,
      ai: plan.filter((x) => x.source === 'ai').length,
      skip: plan.filter((x) => x.source === 'skip').length,
    },
  };
  const outFile = require('../base/runtime-context').tempPath('site-builder', 'assets-plan.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
  console.log(JSON.stringify({ strategy: out.strategy, siteAvailable: totalSite, localAvailable: totalLocal, summary: out.summary, outFile }, null, 2));
}

main();
