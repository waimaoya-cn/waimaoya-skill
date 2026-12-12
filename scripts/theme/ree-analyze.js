/**
 * ree-analyze.js — WaiMaoYa Theme Reverse Engineering 分析器
 *
 * 职责（无语义判断，只做机械提取）:
 *   1. Chrome headless 抓取目标站渲染 DOM
 *   2. Website Classification Score：按 classify-signals.json 加权信号打分 → 百分比 + hybrid
 *   3. Design System 提取：颜色 / 字体 / 间距 / 圆角 / 容器宽度（静态分析 style 与 link）
 *   4. 区块切片：header / hero / sections / footer 清单（含标题、图片、链接、目的线索）
 *   5. 图片清单（供 Phase 4 下载上传）
 *
 * 语义转换（DOM→Theme）由蓝图层（ree-blueprint.md）完成，本脚本不猜测。
 *
 * 用法:
 *   node scripts/theme/ree-analyze.js <url> [--out=<file>] [--chrome=<path>]
 *   输出: 分析 JSON（stdout 精简摘要；--out 写全量）
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const SIGNALS_FILE = path.join(SKILL_ROOT, 'docs', 'theme', 'classify-signals.json');

// ── Chrome 探测 ──
function resolveChrome() { return require('../base/platform-tools').requireBrowser(); }

// ── DOM 抓取 ──
function fetchDom(url, chrome) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ree-dom-'));
  const userData = path.join(tmpDir, 'profile');
  let dom = '';
  try {
    dom = execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--user-data-dir=' + userData, '--virtual-time-budget=15000', '--dump-dom', url],
      { windowsHide: true, encoding: 'utf8', timeout: 150000, maxBuffer: 120 * 1024 * 1024 });
  } catch (e) {
    if (e.stdout) dom = String(e.stdout);
  }
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  return dom;
}

// ── 工具 ──
function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function countOccurrences(text, patterns) {
  let n = 0;
  for (const p of patterns) {
    try {
      const re = new RegExp(p, 'gi');
      n += (text.match(re) || []).length;
    } catch (_) {}
  }
  return n;
}

function hexFrom(text) {
  const out = [];
  const re = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g;
  let m;
  while ((m = re.exec(text)) !== null) out.push(m[0].toUpperCase());
  return out;
}

function topByCount(arr, n) {
  const map = new Map();
  for (const v of arr) map.set(v, (map.get(v) || 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([v, c]) => ({ value: v, count: c }));
}

function extractStyleBlock(dom) {
  const blocks = [];
  const re = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(dom)) !== null) blocks.push(m[1]);
  return blocks.join('\n');
}

// ── 分类评分 ──
function classify(dom, signalsFile) {
  const signals = JSON.parse(fs.readFileSync(signalsFile, 'utf8')).signals;
  const text = stripTags(dom).toLowerCase();
  const scores = {};
  const matched = [];
  for (const s of signals) {
    const count = countOccurrences(text, s.patterns);
    if (count > 0) {
      scores[s.type] = (scores[s.type] || 0) + s.weight * Math.min(count, 3);
      matched.push({ type: s.type, label: s.label, count, weight: s.weight });
    }
  }
  const types = ['b2c', 'b2b', 'brand', 'content', 'marketplace', 'saas'];
  const total = types.reduce((sum, t) => sum + (scores[t] || 0), 0) || 1;
  const percentages = {};
  for (const t of types) percentages[t] = Math.round(((scores[t] || 0) / total) * 100);
  const ranked = types.filter((t) => scores[t]).sort((a, b) => scores[b] - scores[a]);
  const dominant = ranked[0] || 'brand';
  const hybrid = ranked.slice(1).filter((t) => percentages[t] >= 20);
  return { scores, percentages, dominant, hybrid, matched };
}

// 中性色过滤集（黑白灰不算品牌色）
const NEUTRAL_COLORS = new Set([
  '#FFF', '#FFFFFF', '#000', '#000000', '#333', '#333333', '#666', '#666666',
  '#999', '#999999', '#CCC', '#CCCCCC', '#EEE', '#EEEEEE', '#F5F5F5', '#F7F7F7',
  '#FAFAFA', '#F8F8F8', '#F0F0F0', '#D9D9D9', '#E5E5E5', '#1A1A1A', '#222222',
  '#2B2B2B', '#808080', '#A0A0A0', '#B0B0B0', '#C0C0C0', '#D0D0D0', '#E0E0E0',
]);

// ── 设计系统提取（静态）──
function extractDesign(dom) {
  const style = extractStyleBlock(dom);
  const colors = hexFrom(style + (dom.match(/style="[^"]*#[0-9a-fA-F]{3,6}[^"]*"/gi) || []).join(' '));
  const fonts = [];
  const fontRe = /font-family\s*:\s*([^;}\n]+)/gi;
  let m;
  while ((m = fontRe.exec(style)) !== null) {
    const fam = m[1].split(',')[0].replace(/['"]/g, '').trim();
    if (fam && !/inherit|initial|unset|sans|serif|mono/i.test(fam)) fonts.push(fam);
  }
  const googleFonts = [];
  const gfRe = /fonts\.googleapis\.com\/css2?\?family=([^"']+)/gi;
  while ((m = gfRe.exec(dom)) !== null) {
    const fams = decodeURIComponent(m[1]).split('|').map((f) => f.split(':')[0].replace(/\+/g, ' ').trim());
    fams.forEach((f) => f && googleFonts.push(f));
  }
  // 容器宽度：常见 max-width 值
  const widths = [];
  const wRe = /max-width\s*:\s*(\d{3,4})px/gi;
  while ((m = wRe.exec(style)) !== null) widths.push(parseInt(m[1]));
  const containerWidth = topByCount(widths, 3)[0] ? topByCount(widths, 3)[0].value : null;
  // 圆角：常见值
  const radii = [];
  const rRe = /border-radius\s*:\s*(\d{1,3})px/gi;
  while ((m = rRe.exec(style)) !== null) radii.push(parseInt(m[1]));
  // 过滤中性色（黑白灰），保留品牌色
  const brandColors = topByCount(colors, 60).map((c) => c.value).filter((v) => !NEUTRAL_COLORS.has(v));
  return {
    colors: brandColors.slice(0, 12),
    fonts: topByCount(fonts, 6).map((f) => f.value),
    googleFonts: [...new Set(googleFonts)],
    containerWidth,
    radiusTop: topByCount(radii, 5).map((r) => r.value),
  };
}

// ── 区块切片 ──
function guessPurpose(text) {
  const t = text.toLowerCase();
  if (/price|\\$\\s?\\d|buy now|add to cart|shop now/.test(t)) return 'product';
  if (/quote|inquiry|contact|request|rfq/.test(t)) return 'contact';
  if (/story|mission|about|since|founded/.test(t)) return 'brand';
  if (/review|testimonial|rating|star/.test(t)) return 'social-proof';
  if (/faq|question|help/.test(t)) return 'faq';
  if (/subscribe|newsletter|email/.test(t)) return 'newsletter';
  if (/blog|article|news|insight/.test(t)) return 'content';
  if (/factory|manufactur|certif|capabilit/.test(t)) return 'business';
  return 'generic';
}

function extractSection(html, selector, label) {
  const tagRe = new RegExp(`<${selector}[^>]*class="([^"]*)"[\\s\\S]{0,8000}?`, 'i');
  const m = html.match(tagRe);
  if (!m) return null;
  const seg = m[0];
  const text = stripTags(seg);
  const imgs = (seg.match(/<img[^>]*>/gi) || []).length;
  const links = (seg.match(/<a[^>]*>/gi) || []).length;
  const heading = (seg.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i) || [])[1];
  return {
    label,
    selector,
    class: m[1].slice(0, 120),
    heading: heading ? stripTags(heading).slice(0, 80) : '',
    text: text.slice(0, 120),
    images: imgs,
    links,
    guess: guessPurpose(text),
  };
}

function extractImages(dom) {
  const out = [];
  const seen = new Set();
  const re = /<img[^>]*>/gi;
  let m;
  while ((m = re.exec(dom)) !== null) {
    const tag = m[0];
    const attr = (name) => {
      const am = tag.match(new RegExp(name + '="([^"]+)"', 'i'));
      return am ? am[1] : '';
    };
    let src = attr('src') || attr('data-src') || '';
    if (!src) {
      const ss = attr('srcset') || '';
      if (ss) src = ss.split(',')[0].trim().split(' ')[0];
    }
    const alt = attr('alt');
    if (!src || src.startsWith('data:') || src.includes('placeholder')) continue;
    const key = src.split('?')[0];
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ src, alt: alt.slice(0, 80) });
    if (out.length >= 40) break;
  }
  const bgRe = /background(?:-image)?\s*:\s*url\(['"]?([^)'"]+)['"]?\)/gi;
  let bm;
  while ((bm = bgRe.exec(dom)) !== null && out.length < 40) {
    const src = bm[1];
    if (src.startsWith('data:') || src.startsWith('#')) continue;
    const key = src.split('?')[0];
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ src, alt: '(background)' });
  }
  return out;
}

// ── 主流程 ──
function main() {
  const args = process.argv.slice(2);
  const url = args[0];
  const outArg = args.find((a) => a.startsWith('--out='));
  const outFile = outArg ? outArg.split('=').slice(1).join('=') : null;
  if (!url || !/^https?:\/\//i.test(url)) {
    console.log('用法: node scripts/theme/ree-analyze.js <url> [--out=<file>] [--chrome=<path>]');
    process.exit(1);
  }
  const chrome = process.env.CHROME_PATH || resolveChrome();
  console.error(`[ree] 抓取 ${url} ...`);
  const dom = fetchDom(url, chrome);
  if (!dom || dom.length < 500) {
    console.error('❌ DOM 抓取失败（空或过小）。站点可能被反爬拦截，降级模式：请提供截图/页面清单。');
    process.exit(1);
  }
  console.error(`[ree] DOM ${(dom.length / 1024).toFixed(0)}KB`);

  const title = (dom.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '';
  const classification = classify(dom, SIGNALS_FILE);
  const design = extractDesign(dom);
  const components = [];
  for (const sel of ['header', 'footer']) {
    const c = extractSection(dom, sel, sel);
    if (c) components.push(c);
  }
  // 通用 section 切片
  const secRe = /<section[^>]*class="([^"]*)"[\s\S]{0,8000}?/gi;
  let sm, si = 0;
  const seenClass = new Set();
  while ((sm = secRe.exec(dom)) !== null && si < 25) {
    const cls = sm[1].slice(0, 120);
    if (seenClass.has(cls)) continue;
    seenClass.add(cls);
    const seg = sm[0];
    const text = stripTags(seg);
    const heading = (seg.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i) || [])[1];
    components.push({
      label: 'section',
      selector: 'section',
      class: cls,
      heading: heading ? stripTags(heading).slice(0, 80) : '',
      text: text.slice(0, 120),
      images: (seg.match(/<img[^>]*>/gi) || []).length,
      links: (seg.match(/<a[^>]*>/gi) || []).length,
      guess: guessPurpose(text),
    });
    si++;
  }
  const images = extractImages(dom);

  const result = {
    meta: { url, title, domSize: dom.length, fetchedAt: new Date().toISOString() },
    classification,
    design,
    components,
    images,
  };

  if (outFile) {
    fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
    fs.writeFileSync(outFile, JSON.stringify(result, null, 2), 'utf8');
    console.error(`✅ 全量分析已写入 ${outFile}`);
  }
  // 精简摘要
  const pct = result.classification.percentages;
  console.log(JSON.stringify({
    url,
    title,
    classification: {
      percentages: pct,
      dominant: result.classification.dominant,
      hybrid: result.classification.hybrid,
      signals: result.classification.matched.length,
    },
    design: {
      colors: result.design.colors.slice(0, 6),
      fonts: result.design.fonts.slice(0, 4),
      googleFonts: result.design.googleFonts.slice(0, 4),
      containerWidth: result.design.containerWidth,
    },
    components: result.components.length,
    images: result.images.length,
    outFile: outFile || null,
  }, null, 2));
}

main();
