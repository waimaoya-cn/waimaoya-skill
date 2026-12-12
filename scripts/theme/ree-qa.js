const { restoreRuntimeValues, RUNTIME_VALUES } = require('../base/runtime-protocol');
/**
 * ree-qa.js — 复刻 QA（三层验证）
 *
 * 层1 结构层（DOM）：section 数 / heading 层级 / 链接数 / 图片数 / 与源站对照
 * 层2 性能层：Lighthouse（--lighthouse 时仅调用已安装的本地依赖，不自动联网下载）
 * 层3 视觉层：三端截图（--shots=<dir>），供宿主原生视觉审查。
 * DOM 与每张截图各自使用新签名地址，并核对同次浏览器输出；不能替代真实交互 Chrome 验收。
 *
 * 用法:
 *   node scripts/theme/ree-qa.js <theme_id> [--source-url=<url>] [--shots=<dir>] [--lighthouse] [--chrome=<path>]
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const runtime = require('../base/runtime-context');
const { ensurePreviewReady, inspectPreview, previewStateFromHtml, redactPreviewUrl } = require('./preview-url');
const { captureSignedDom } = require('./browser-preview-capture');

function resolveChrome() { return require('../base/platform-tools').requireBrowser(); }

function fetchDom(url, chrome, capture = {}, execute = execFileSync) {
  const root = runtime.ensurePrivateDir(runtime.tempPath('theme-browser'));
  const tmp = fs.mkdtempSync(path.join(root, 'ree-qa-'));
  const ud = path.join(tmp, 'profile');
  try {
    const args = ['--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + ud, '--virtual-time-budget=20000', '--dump-dom'];
    // DOM 和截图必须来自同一个导航，不能用另一次 HTTP 请求的成功替代截图的校验。
    if (capture.file) args.push('--hide-scrollbars', `--window-size=${capture.width},${capture.height}`, '--screenshot=' + capture.file);
    args.push(url);
    const dom = execute(chrome, args, { windowsHide: true, encoding: 'utf8', timeout: 120000,
      maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    if (!dom || (capture.file && (!fs.existsSync(capture.file) || !fs.statSync(capture.file).size))) throw new Error('浏览器输出不完整。');
    return String(dom);
  } catch (_) {
    // 超时、截断、退出异常均失败；旧实现读取异常 stdout 会把未加载完整的页面误判成功。
    // 不输出包含命令行预览凭证的原始 Chrome 异常。
    throw new Error('浏览器抓取失败或输出不完整，不得作为验收通过。');
  } finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
  }
}

async function capturePreview(themeId, chrome, capture = {}, dependencies = {}) {
  const readDom = dependencies.fetchDom || captureSignedDom;
  return inspectPreview(themeId, null, '/', async url => {
    const captured = await readDom(url, chrome, capture);
    // 实际 CDP 直接读取 DOM 属性和标记，避免对脚本内包含 </head> 的页面做脆弱 HTML 推断。
    // 兼容注入的 DOM 测试/旧适配器时才用严格的 head 标记解析器。
    const state = typeof captured === 'string' ? { ...previewStateFromHtml(captured), html: captured } : captured;
    if (!state || !state.html) throw new Error('预览 DOM 证据不完整。');
    return { status: state.status, nonce: state.nonce, dom: state.html };
  }, {}, dependencies);
}

function stats(dom) {
  if (!dom) return null;
  const strip = (s) => s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const text = strip(dom);
  return {
    sections: (dom.match(/<section\b/gi) || []).length,
    h1: (dom.match(/<h1\b/gi) || []).length,
    h2: (dom.match(/<h2\b/gi) || []).length,
    h3: (dom.match(/<h3\b/gi) || []).length,
    links: (dom.match(/<a\b/gi) || []).length,
    images: (dom.match(/<img\b/gi) || []).length,
    textLen: text.length,
  };
}

function lighthouse(url, chrome) {
  const tmp = fs.mkdtempSync(path.join(runtime.ensurePrivateDir(runtime.tempPath('theme-browser')), 'ree-lh-'));
  const out = path.join(tmp, 'lh.json');
  try {
    const pkgFile = require.resolve('lighthouse/package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
    const binRel = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin && pkg.bin.lighthouse;
    if (!binRel) throw new Error('本地 Lighthouse 包未提供 CLI');
    execFileSync(process.execPath, [path.resolve(path.dirname(pkgFile), binRel), url, '--quiet', '--chrome-path=' + chrome, '--output=json', '--output-path=' + out, '--only-categories=performance,seo,accessibility,best-practices', '--chrome-flags=--headless=new'], {
      windowsHide: true, encoding: 'utf8', timeout: 300000, maxBuffer: 50 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'],
    });
    const data = JSON.parse(fs.readFileSync(out, 'utf8'));
    const cats = data.categories || {};
    return {
      performance: Math.round((cats.performance && cats.performance.score) * 100),
      seo: Math.round((cats.seo && cats.seo.score) * 100),
      accessibility: Math.round((cats.accessibility && cats.accessibility.score) * 100),
      bestPractices: Math.round((cats['best-practices'] && cats['best-practices'].score) * 100),
    };
  } catch (e) {
    return { error: '正式页面 Lighthouse 未完成，请检查本地依赖或浏览器；不得作为通过。' };
  } finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
  }
}

async function screenshot(themeId, outDir, chrome, dependencies = {}) {
  const sizes = [
    ['pc', 1440, 900],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
  ];
  // 默认产物进入当前会话 temp；禁止把截图写入 Skill 安装目录。
  outDir = runtime.assertExternalTemp(runtime.resolveRuntimePath(outDir));
  runtime.ensurePrivateDir(outDir);
  const shots = [];
  for (const [name, w, h] of sizes) {
    // 新文件名可避免 Chrome 失败时，把上一次遗留的截图当成本轮成果。
    const file = path.join(outDir, name + '-' + require('crypto').randomBytes(8).toString('hex') + '.png');
    try {
      await capturePreview(themeId, chrome, { file, width: w, height: h }, dependencies);
      shots.push(file);
    } catch (error) {
      try { fs.rmSync(file, { force: true }); } catch (_) {}
      throw error;
    }
  }
  return shots;
}

async function main() {
  const args = process.argv.slice(2);
  const themeId = args[0];
  const sourceUrl = (args.find((a) => a.startsWith('--source-url=')) || '').split('=').slice(1).join('=') || '';
  const shotsArg = args.find((a) => a.startsWith('--shots='));
  const shotsDir = shotsArg ? shotsArg.split('=').slice(1).join('=') : null;
  const runLighthouse = args.includes('--lighthouse');
  if (!themeId) {
    console.log('用法: node scripts/theme/ree-qa.js <theme_id> [--source-url=<url>] [--shots=<dir>] [--lighthouse]');
    process.exit(1);
  }
  if (!/^[1-9]\d*$/.test(themeId)) throw new Error('模版 ID 无效。');
  const chromeArg = args.find(a => a.startsWith('--chrome='));
  const chrome = chromeArg ? chromeArg.slice(9) : resolveChrome();
  const credential = await ensurePreviewReady();

  console.log('[qa] 使用当前店铺凭证检查复刻页');
  const captured = await capturePreview(themeId, chrome);
  const waimaoyaDom = captured.result.dom;
  const waimaoyaStats = stats(waimaoyaDom);
  let sourceStats = null;
  if (sourceUrl) {
    // 对照源站只做普通访问，绝不携带当前店铺凭证。
    const source = new URL(sourceUrl);
    if (!['http:', 'https:'].includes(source.protocol) || source.username || source.password
      || [...source.searchParams.keys()].some(name => name.toLowerCase().startsWith(RUNTIME_VALUES.previewPrefix))) throw new Error('源站地址无效或含预览凭证。');
    console.log('[qa] 抓取对照源站（普通地址）');
    sourceStats = stats(fetchDom(sourceUrl, chrome));
  }

  const report = { theme_id: themeId, page: redactPreviewUrl(captured.url), preview_status: 'active',
    evidence_scope: 'supplemental_browser_capture', waimaoya: waimaoyaStats };
  if (sourceStats) {
    report.source = sourceStats;
    report.diff = {
      sections: (waimaoyaStats.sections || 0) - (sourceStats.sections || 0),
      links: (waimaoyaStats.links || 0) - (sourceStats.links || 0),
      images: (waimaoyaStats.images || 0) - (sourceStats.images || 0),
      h1: waimaoyaStats.h1 || 0,
    };
  }
  if (runLighthouse) {
    console.log('[qa] Lighthouse...');
    // 性能和 SEO 衡量顾客实际访问的已发布页面；预览的 no-store/noindex 不能作为正式性能基线。
    // 这项普通地址测试只补充发布页证据，绝不替代上方 signed preview 验证。
    report.lighthouse = { scope: 'formal_public_url', ...lighthouse(credential.public_url, chrome) };
  }
  if (shotsDir) {
    report.shots = await screenshot(themeId, shotsDir, chrome);
  }

  console.log(JSON.stringify(report, null, 2));

  // 结论
  if (waimaoyaStats) {
    const issues = [];
    if (waimaoyaStats.h1 !== 1) issues.push(`h1 数量异常: ${waimaoyaStats.h1}`);
    if (report.diff && Math.abs(report.diff.sections) > 5) issues.push(`section 数与源站差异大: ${report.diff.sections}`);
    if (issues.length) console.log('\n⚠️ 结构层问题:\n  ' + issues.join('\n  '));
    else console.log('\n✅ 结构层通过（h1 唯一、section 数合理）');
  }
}

module.exports = { main, fetchDom, capturePreview, screenshot, stats };
if (require.main === module) main().catch(() => {
  console.error('复刻 QA 未完成：请检查预览接口、实际页面标记或浏览器；未修改商城缓存配置。');
  process.exitCode = 1;
});
