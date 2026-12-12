/* eslint-disable */
/**
 * 智能建站-行业关键词 / 五类长尾 / 搜索 Query 生成（v11）
 * 输入：site-data.json + --brief 用户描述（可选 --profile 结构化九维画像 JSON）
 * 输出：temp/site-builder/keywords.json
 *   旧字段兼容：industry / keywords / sampleProducts / seo
 *   新字段：briefProfile / coreKeywords / attributeKeywords / commercialKeywords / demandKeywords /
 *          longtailByType（purchase/procurement/scenario/question/comparison 五类）/ searchQueries / excludeSites
 * 用法：node scripts/builder/generate-keywords.js --brief="女性时尚商城" [--profile-file=temp/site-builder/profile.json]（推荐，避免 shell 吞引号）或 --profile="{...}"
 * B2B/B2C：按 shop.shopType 生成专属搜索词与排除词（22.txt §3），输出 searchStrategy
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');

function tokenize(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ' ').split(/\s+/).filter(Boolean);
}

function topWords(products) {
  const freq = {};
  const stop = new Set(['the', 'and', 'for', 'with', 'from', 'your', 'you', 'new', 'hot', 'sale', 'best', 'free', 'buy', 'men', 'women', 'kids', 'set', 'style', 'size', 'color', 'theme', 'shop']);
  const demoVendors = new Set(['minimog', 'foxecom', 'shopify', 'baige', 'skyvue', 'theme']);
  for (const p of products) {
    for (const w of tokenize(p.title)) { if (w.length >= 3 && !stop.has(w)) freq[w] = (freq[w] || 0) + 1; }
    for (const w of tokenize(p.vendor)) { if (w.length >= 2 && !stop.has(w) && !demoVendors.has(w)) freq[w] = (freq[w] || 0) + 1; }
  }
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 40).map((x) => x[0]);
}

// 属性/场景/意图词表：内置为通用种子，AI 通过 profile.features / profile.attributes / profile.scenes 按行业动态覆盖（服装/手表/工厂零件等行业各自传入）
const ATTR_WORDS = ['stainless', 'leather', 'gold', 'silver', 'pearl', 'cotton', 'lace', 'denim', 'cashmere', 'knit', 'linen', 'suede', 'silk', 'velvet', 'luxury', 'fashion', 'classic', 'minimal', 'elegant', 'trendy', 'comfortable', 'waterproof', 'lightweight', 'straw'];
const SCENE_WORDS = ['office', 'work', 'wedding', 'bridal', 'party', 'evening', 'daily', 'everyday', 'summer', 'winter', 'travel', 'gift', 'casual', 'formal', 'outdoor', 'home'];
const COMMERCIAL_WORDS = ['supplier', 'wholesale', 'private label', 'manufacturer', 'factory', 'brand', 'bulk', 'distributor', 'boutique'];
const INTENT_WORDS = ['best', 'affordable', 'elegant', 'trendy', 'comfortable', 'stylish', 'high quality', 'cheap', 'luxury'];

function main() {
  const args = process.argv.slice(2);
  const getArg = (n) => { const a = args.find((x) => x.startsWith('--' + n + '=')); return a ? a.split('=').slice(1).join('=') : null; };
  const brief = getArg('brief') || '';
  const profileRaw = getArg('profile') || '';
  const profileFile = getArg('profile-file') || '';
  const dataFile = getArg('data') || require('../base/runtime-context').tempPath('site-builder', 'site-data.json');
  if (!fs.existsSync(dataFile)) { console.error('未找到 ' + dataFile + '，请先运行 collect-site-data.js'); process.exit(1); }
  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

  // 分析样本：优先用 collect-site-data 生成的随机样本（默认 200 个）；旧基线缺样本时回退前 200 个
  const analysisSample = (data.sampleProducts && data.sampleProducts.length)
    ? data.sampleProducts
    : (data.products || []).slice(0, 200);

  // 用户九维画像（AI 结构化传入，可缺省）
  let profile = {};
  // 优先读 profile 文件（规避 PowerShell 吞 JSON 引号问题），其次 --profile 直接传
  if (profileFile && fs.existsSync(profileFile)) { try { profile = JSON.parse(fs.readFileSync(profileFile, 'utf8').replace(/^\uFEFF/, '')); } catch (_) {} }
  else if (profileRaw) { try { profile = JSON.parse(profileRaw); } catch (_) {} }
  const briefProfile = {
    industry: profile.industry || brief,
    products: profile.products || '',
    market: profile.market || '',
    country: profile.country || '',
    customer: profile.customer || '',
    positioning: profile.positioning || '',
    features: profile.features || '',
  };

  const briefWords = tokenize(brief + ' ' + Object.values(briefProfile).join(' ')).filter((w) => w.length >= 2);
  const productWords = topWords(analysisSample);
  const seoWords = tokenize((data.seo && (data.seo.seo_title + ' ' + data.seo.seo_keywords)) || '').filter((w) => w.length >= 3);
  const keywords = [];
  for (const w of [...briefWords, ...productWords, ...seoWords]) { if (!keywords.includes(w)) keywords.push(w); }

  // 四类种子词
  const englishAll = keywords.filter((w) => /^[a-z]/.test(w));
  const profileWords = tokenize(briefProfile.products).filter((w) => /^[a-z]/.test(w) && w.length >= 3);
  const coreRaw = [...profileWords.slice(0, 8), ...englishAll.slice(0, 8), ...keywords.filter((w) => !/^[a-z]/.test(w)).slice(0, 4)];
  const coreKeywords = [...new Set(coreRaw)].slice(0, 12);
  const profileAttr = tokenize((briefProfile.features || '') + ' ' + (profile.attributes || '')).filter((w) => /^[a-z]/.test(w) && w.length >= 3);
  const attributeKeywords = profileAttr.slice(0, 8);
  for (const p of analysisSample) {
    const t = String(p.title || '').toLowerCase();
    for (const a of ATTR_WORDS) { if (t.includes(a) && !attributeKeywords.includes(a)) attributeKeywords.push(a); }
  }
  const commercialKeywords = [];
  for (const c of coreKeywords) {
    for (const w of COMMERCIAL_WORDS) { const t = c + ' ' + w; if (!commercialKeywords.includes(t)) commercialKeywords.push(t); }
  }
  const demandKeywords = [];
  for (const c of coreKeywords.slice(0, 6)) {
    for (const i of INTENT_WORDS) { const t = i + ' ' + c; if (!demandKeywords.includes(t)) demandKeywords.push(t); }
  }

  // 五类长尾（Product + Feature + Usage + Intent + Audience + Location）
  const englishSeeds = coreKeywords.filter((w) => /^[a-z]/.test(w)).slice(0, 8);
  const seeds = englishSeeds.length >= 4 ? englishSeeds : coreKeywords.slice(0, 8);
  const attrs = attributeKeywords.slice(0, 8);
  const profileScenes = (profile.scenes || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
  const scenes = profileScenes.length ? profileScenes.slice(0, 8) : SCENE_WORDS.slice(0, 8);
  const pushU = (arr, t) => { const wc = String(t || '').split(/\s+/).length; if (t && wc >= 4 && wc <= 8 && !arr.includes(t)) arr.push(t); };
  const purchase = [];
  for (const c of seeds) { for (const i of INTENT_WORDS.slice(0, 4)) { for (const s of scenes.slice(0, 4)) { pushU(purchase, i + ' ' + c + ' for ' + s); } } }
  const procurement = [];
  const pushP = (arr, t) => { const wc = String(t || '').split(/\s+/).length; if (t && wc >= 2 && wc <= 5 && !arr.includes(t)) arr.push(t); };
  for (const c of seeds.slice(0, 5)) { for (const w of COMMERCIAL_WORDS.slice(0, 5)) { pushP(procurement, c + ' ' + w); } }
  const scenario = [];
  for (const c of seeds.slice(0, 5)) { for (const s of scenes) { pushU(scenario, c + ' for ' + s); } }
  for (const a of attrs.slice(0, 4)) { for (const c of seeds.slice(0, 4)) { pushU(scenario, a + ' ' + c + ' for everyday'); } }
  const question = [];
  for (const c of seeds.slice(0, 5)) { pushU(question, 'how to choose a ' + c); pushU(question, 'how to match ' + c + ' with outfits'); }
  for (const a of attrs.slice(0, 4)) { pushU(question, 'best materials for ' + a + ' ' + (seeds[0] || 'products')); }
  const comparison = [];
  for (let i = 0; i < Math.min(attrs.length, 5); i++) { for (let j = i + 1; j < Math.min(attrs.length, 6); j++) { pushU(comparison, attrs[i] + ' vs ' + attrs[j] + ' ' + (seeds[0] || 'products')); } }
  pushU(comparison, 'different types of ' + (seeds[0] || 'products'));
  pushU(comparison, 'best ' + (seeds[0] || 'products') + ' materials comparison');

  // 搜索 Query（4-8 词，含属性+意图）
  const searchQueries = [];
  for (const arr of [procurement, purchase, scenario, question, comparison]) { for (const q of arr.slice(0, 3)) { if (searchQueries.length < 12) searchQueries.push(q); } }
  let queryAttempts = 0;
  while (searchQueries.length < 8 && queryAttempts < 30) {
    queryAttempts += 1;
    for (const c of seeds) { pushU(searchQueries, c + ' supplier for boutiques'); }
    if (queryAttempts > 5) { for (const c of seeds) { pushU(searchQueries, 'best ' + c + ' online shop'); } }
    if (queryAttempts > 10) { for (const c of seeds) { pushU(searchQueries, 'where to buy ' + c + ' online'); } }
  }

  // B2B/B2C 搜索策略（22.txt §3：按 shopType 分流生成专属搜索词与排除词）
  const shopType = Number(data.shop && data.shop.shopType);
  const b2b = shopType === 20;
  const typePositive = b2b ? ['manufacturer', 'factory', 'supplier', 'wholesale', 'OEM', 'ODM', 'industrial'] : ['brand', 'online store', 'ecommerce shop', 'official store', 'shop', 'store'];
  const typeNegative = b2b ? ['boutique', 'consumer fashion shop', 'online store for consumers', 'retail shop for individuals'] : ['factory', 'manufacturer', 'supplier', 'wholesale', 'OEM', 'ODM', 'industrial supplier', 'bulk'];
  const typeQueries = [];
  for (const s of seeds.slice(0, 6)) {
    for (const p of typePositive.slice(0, 6)) {
      const t = s + ' ' + p;
      if (!typeQueries.includes(t)) typeQueries.push(t);
    }
  }
  const finalSearchQueries = [...typeQueries.slice(0, 8), ...searchQueries].slice(0, 16);
  const searchStrategy = {
    mode: b2b ? 'b2b' : 'b2c',
    shopType,
    positiveTerms: typePositive,
    negativeTerms: typeNegative,
    typeQueries: typeQueries.slice(0, 20),
  };

  // 排除站点（平台/百科/社交）
  const excludeSites = ['amazon', 'ebay', 'wikipedia', 'youtube', 'facebook', 'instagram', 'pinterest', 'twitter', 'tiktok', 'aliexpress', 'taobao', 'tmall', 'walmart', 'etsy', 'wish', 'shein', 'temu'];

  const out = {
    industry: brief || (data.shop && data.shop.shopName) || '',
    keywords: keywords.slice(0, 40),
    sampleProducts: analysisSample.slice(0, 200).map((p) => ({ id: p.id, title: p.title, vendor: p.vendor, price: p.price })),
    seo: data.seo,
    briefProfile,
    coreKeywords,
    attributeKeywords: attributeKeywords.slice(0, 15),
    commercialKeywords: commercialKeywords.slice(0, 15),
    demandKeywords: demandKeywords.slice(0, 15),
    longtailByType: {
      purchase: purchase.slice(0, 10),
      procurement: procurement.slice(0, 10),
      scenario: scenario.slice(0, 10),
      question: question.slice(0, 10),
      comparison: comparison.slice(0, 10),
    },
    searchQueries: finalSearchQueries,
    searchStrategy,
    excludeSites,
  };
  const outFile = require('../base/runtime-context').tempPath('site-builder', 'keywords.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
  console.log(JSON.stringify({
    industry: out.industry, keywordCount: out.keywords.length,
    longtail: Object.fromEntries(Object.entries(out.longtailByType).map(([k, v]) => [k, v.length])),
    searchQueries: out.searchQueries.length, outFile,
  }, null, 2));
}

main();
