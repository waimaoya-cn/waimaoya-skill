/**
 * fetch-site-images.js — 行业商城抓图补充图片源（⚠️ 已废弃，仅限用户逐字明确要求的测试/占位用途）
 *
 * ⛔ v4.5 起不再作为默认图片来源：图片数量多、逐张识别成本高、质量与可用性差。
 * 图片来源只有 AI 生图 或 本地图片文件夹；无来源时停下询问用户。
 * 仅当用户逐字明确要求"去某行业站找图"且书面确认测试/占位用途时才可执行。
 * 图片为测试占位,上线前必须替换为自有或授权图片。
 *
 * 职责:
 *   1. 关键词算法: 从商品描述提取核心品类词 + 场景词, 生成多组搜索关键词(防错词)
 *   2. 站点相关性确认: 抓取 DOM 后按品类词命中率给站点打分, 过滤不相关站
 *   3. 图片提取: img src/srcset(取最大档)/background-image, 过滤小图/logo/icon
 *   4. 下载: 标准并发(默认 4 站并行), UA + Referer, 超时重试, 失败站点降级跳过
 *   5. 输出: scan-local-images.js 兼容 JSON(path/width/height/format/sizeKb)
 *
 * 用法:
 *   node scripts/theme/fetch-site-images.js --product="<商品描述>"
 *        [--sites="https://a.com,https://b.com,..."]   # Agent web search 找到的候选站
 *        [--out-dir=temp/_remote-imgs/<kw>] [--min-width=1200] [--max-per-site=20]
 *        [--jobs=4] [--chrome=<path>] [--include-logo] [--site-timeout=90000]
 *
 * 与现有管线衔接:
 *   node scripts/theme/describe-local-images.js <out-dir>   # 宿主 AI 内容审查
 *   node scripts/theme/decorate-images.js <theme_id> --confirm --local-images=<out-dir> --product="..."
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile: _execFile } = require('child_process');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const execFile = (cmd, args, opts, cb) => {
  if (typeof opts === 'function') { cb = opts; opts = {}; }
  return _execFile(cmd, args, Object.assign({ windowsHide: true }, opts || {}), cb);
};

// ═══════════════════════════════════════════════════════════
// 1. 关键词算法
// ═══════════════════════════════════════════════════════════

/** 从商品描述提取核心品类词（中英混合） */
function extractCategoryWords(product) {
  // v7.23：数据驱动关键词提取——不内置任何品类词表（适配任意店铺品类）
  if (!product) return [];
  const words = new Set();
  const lower = product.toLowerCase();
  const STOP = new Set(['the','and','for','with','that','this','from','have','your','product','shop','store','online','new','best','buy','sale','free','shipping','outdoor']);
  const enWords = lower.match(/[a-z][a-z-]{2,}/g) || [];
  for (const w of enWords) { if (w.length >= 3 && !STOP.has(w)) words.add(w); if (words.size >= 20) break; }
  if (/[\u4e00-\u9fff]/.test(product)) {
    product.split(/[，。！？、；：\s]+/).map(s => s.trim()).filter(s => s.length >= 2).forEach(s => words.add(s));
  }
  return [...words];
}

function generateSearchKeywords(product) {
  const words = extractCategoryWords(product);
  const kw = new Set();
  for (const c of words) {
    kw.add(c);
    kw.add(c + ' shop');
    kw.add(c + ' online store');
  }
  const clean = product.replace(/[，。！？、；：""''（）()]/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length > 3 && clean.length < 80) kw.add(clean);
  return [...kw].slice(0, 12);
}

function resolveChrome() { return require('../base/platform-tools').requireBrowser(); }

/**
 * headless Chrome 抓取渲染 DOM，并滚动到底触发懒加载
 * 返回 { dom, title }
 */
async function fetchHtmlFast(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    if (!r.ok) return '';
    return await r.text();
  } catch {
    return '';
  } finally {
    clearTimeout(t);
  }
}

function fetchDomChrome(url, chrome, timeoutMs) {
  return new Promise((resolve) => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fetch-site-'));
    const userData = path.join(tmpDir, 'profile');
    const args = [
      '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
      '--disable-notifications', '--mute-audio', '--disable-extensions',
      '--blink-settings=imagesEnabled=false',
      '--user-data-dir=' + userData, '--virtual-time-budget=10000', '--dump-dom', url,
    ];
    const child = execFile(chrome, args, { encoding: 'utf8', timeout: timeoutMs, maxBuffer: 120 * 1024 * 1024 }, (err, stdout) => {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
      if (stdout && stdout.length > 500) resolve(stdout);
      else resolve(err && err.stdout ? String(err.stdout) : '');
    });
    child.on('error', () => {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
      resolve('');
    });
  });
}

/** 两级抓取：Node fetch 秒级 → Chrome 兜底（仅当 fetch 图片过少时） */
async function fetchDom(url, chrome, timeoutMs, minImgCount) {
  const fast = await fetchHtmlFast(url, Math.min(timeoutMs, 20000));
  if (fast && fast.length > 500) {
    const imgCount = (fast.match(/<img[^>]*>/gi) || []).length;
    if (imgCount >= (minImgCount || 5)) return fast;
  }
  // fetch 拿到的 HTML 图片过少（JS 渲染站），Chrome 兜底
  return fetchDomChrome(url, chrome, timeoutMs);
}

function stripTags(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ═══════════════════════════════════════════════════════════
// 3. 站点相关性确认
// ═══════════════════════════════════════════════════════════

function relevanceScore(dom, categoryWords) {
  const text = stripTags(dom).toLowerCase();
  const title = ((dom.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').toLowerCase();
  let hits = 0;
  for (const w of categoryWords) {
    const term = w.toLowerCase();
    if (term.length < 3) continue;
    if (title.includes(term)) hits += 3;
    if (text.includes(term)) hits += 1;
  }
  return hits;
}

// ═══════════════════════════════════════════════════════════
// 4. 图片提取（大图优先）
// ═══════════════════════════════════════════════════════════

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

/** 从 srcset 取最大档 */
function pickSrcset(srcset) {
  if (!srcset) return '';
  const parts = srcset.split(',').map(s => s.trim()).filter(Boolean);
  let best = '';
  let bestW = 0;
  for (const p of parts) {
    const [u, size] = p.split(/\s+/);
    const w = parseInt(size) || 0;
    if (w > bestW) { bestW = w; best = u; }
  }
  return best || (parts[0] ? parts[0].split(/\s+/)[0] : '');
}

/** 从 URL 参数推测宽度（shopify ?width=、unsplash ?w= 等） */
function urlHintWidth(src) {
  const m = src.match(/[?&](?:width|w|size)=(\d{3,5})/i);
  return m ? parseInt(m[1]) : 0;
}

function isSmallAsset(src, alt) {
  const s = (src + ' ' + alt).toLowerCase();
  return /logo|icon|sprite|avatar|flag|badge|favicon|thumbnail|thumb|emoji|arrow|star|quote|pin|social|payment|paypal|visa|mastercard|loading|spinner|placeholder/i.test(s);
}

/** 图片 URL 规范化：相对路径/协议相对 → 绝对 URL；无效返回 null */
function normalizeUrl(src, siteUrl) {
  if (!src) return null;
  let s = src.trim();
  if (!s) return null;
  if (s.startsWith('//')) s = 'https:' + s;
  if (!/^https?:\/\//i.test(s)) {
    try {
      s = new URL(s, siteUrl).href;
    } catch {
      return null;
    }
  }
  try {
    const u = new URL(s);
    if (!/^https?:$/.test(u.protocol)) return null;
    return u.href;
  } catch {
    return null;
  }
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
      src = pickSrcset(attr('srcset')) || pickSrcset(attr('data-srcset')) || '';
    } else if (attr('srcset')) {
      // src 存在但 srcset 更全时，取 srcset 最大档
      const ss = pickSrcset(attr('srcset'));
      if (ss) src = ss;
    }
    const alt = attr('alt');
    if (!src || src.startsWith('data:') || src.startsWith('blob:')) continue;
    const key = src.split('?')[0];
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ src, alt: alt.slice(0, 120), hintW: urlHintWidth(src) });
    if (out.length >= 60) break;
  }
  const bgRe = /background(?:-image)?\s*:\s*url\(['"]?([^)'"]+)['"]?\)/gi;
  let bm;
  while ((bm = bgRe.exec(dom)) !== null && out.length < 60) {
    const src = bm[1];
    if (src.startsWith('data:') || src.startsWith('#')) continue;
    const key = src.split('?')[0];
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ src, alt: '(background)', hintW: urlHintWidth(src) });
  }
  return out;
}

// ═══════════════════════════════════════════════════════════
// 5. 下载（标准并发）
// ═══════════════════════════════════════════════════════════

async function download(url, outFile, referer, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
        Referer: referer || '',
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      },
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const ct = (r.headers.get('content-type') || '').toLowerCase();
    if (ct && !ct.includes('image')) throw new Error('not image: ' + ct);
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 1024) throw new Error('too small ' + buf.length + 'B');
    fs.writeFileSync(outFile, buf);
    return buf.length;
  } finally {
    clearTimeout(t);
  }
}

async function fetchWithRetry(url, outFile, referer, retries) {
  for (let i = 0; i <= retries; i++) {
    try {
      return await download(url, outFile, referer, 20000);
    } catch (e) {
      if (i === retries) throw e;
      await new Promise(r => setTimeout(r, 800 * (i + 1)));
    }
  }
}

/** 并发池：同时最多 jobs 个任务 */
async function runPool(tasks, jobs, fn) {
  const results = new Array(tasks.length).fill(null);
  let cursor = 0;
  const worker = async () => {
    while (cursor < tasks.length) {
      const i = cursor++;
      try { results[i] = await fn(tasks[i], i); } catch (e) { results[i] = { error: e.message }; }
    }
  };
  const pool = [];
  for (let i = 0; i < Math.min(jobs, tasks.length); i++) pool.push(worker());
  await Promise.all(pool);
  return results;
}

// ═══════════════════════════════════════════════════════════
// 6. 图片尺寸探测（魔数，复用 scan-local-images 逻辑）
// ═══════════════════════════════════════════════════════════

function readImageSize(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(64);
    fs.readSync(fd, buf, 0, 64, 0);
    fs.closeSync(fd);
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if (buf[0] === 0xFF && buf[1] === 0xD8) {
      const readJpegDims = (b, limit) => {
        let i = 2;
        while (i < limit) {
          if (b[i] !== 0xFF) { i++; continue; }
          if (b[i + 1] === 0x00) { i += 2; continue; }
          if (b[i + 1] === 0xC0 || b[i + 1] === 0xC2) {
            return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
          }
          if (b[i + 1] === 0xD9 || b[i + 1] === 0xDA) break;
          const segLen = b.readUInt16BE(i + 2);
          if (segLen < 2) break;
          i += 2 + segLen;
        }
        return null;
      };
      let result = readJpegDims(buf, Math.min(buf.length - 9, 8192));
      if (!result) {
        const bigBuf = Buffer.alloc(8192);
        try {
          const bigFd = fs.openSync(filePath, 'r');
          fs.readSync(bigFd, bigBuf, 0, 8192, 0);
          fs.closeSync(bigFd);
          result = readJpegDims(bigBuf, 8192 - 9);
        } catch { return null; }
      }
      return result;
    }
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      if (buf.length < 30) return null;
      if (buf.toString('ascii', 12, 16) === 'VP8 ' && buf.length >= 30)
        return { width: buf.readUInt16LE(26) & 0x3FFF, height: buf.readUInt16LE(28) & 0x3FFF };
      if (buf.toString('ascii', 12, 16) === 'VP8L' && buf.length >= 25) {
        const b1 = buf[21], b2 = buf[22], b3 = buf[23], b4 = buf[24];
        return { width: 1 + ((b2 & 0x3F) << 8 | b1), height: 1 + ((b4 & 0x0F) << 10 | b3 << 2 | (b2 & 0xC0) >> 6) };
      }
      if (buf.toString('ascii', 12, 16) === 'VP8X' && buf.length >= 30)
        return { width: (buf[0x18] | (buf[0x19] << 8) | (buf[0x1A] << 16)) + 1, height: (buf[0x1B] | (buf[0x1C] << 8) | (buf[0x1D] << 16)) + 1 };
      return null;
    }
    if (buf.length >= 10) {
      const sig = buf.toString('ascii', 0, 6);
      if (sig === 'GIF89a' || sig === 'GIF87a')
        return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
    }
    return null;
  } catch { return null; }
}

// ═══════════════════════════════════════════════════════════
// 主流程
// ═══════════════════════════════════════════════════════════

function main() {
  const args = process.argv.slice(2);
  const product = args.find(a => a.startsWith('--product='))?.split('=').slice(1).join('=') || '';
  const sitesArg = args.find(a => a.startsWith('--sites='))?.split('=').slice(1).join('=') || '';
  const outDirArg = args.find(a => a.startsWith('--out-dir='))?.split('=').slice(1).join('=') || '';
  const minWidth = parseInt(args.find(a => a.startsWith('--min-width='))?.split('=')[1] || '1200') || 1200;
  const maxPerSite = parseInt(args.find(a => a.startsWith('--max-per-site='))?.split('=')[1] || '40') || 40;
  // 装修所需图片数（Agent 先跑 decorate-images --dry-run 统计；默认 30 与 AI 上限对齐）
  const need = parseInt(args.find(a => a.startsWith('--need='))?.split('=')[1] || '30') || 30;
  const jobs = parseInt(args.find(a => a.startsWith('--jobs='))?.split('=')[1] || '4') || 4;
  const includeLogo = args.includes('--include-logo');
  const sites = sitesArg.split(',').map(s => s.trim()).filter(s => /^https?:\/\//i.test(s));

  if (!product) {
    console.log('用法: node scripts/theme/fetch-site-images.js --product="商品描述" [--sites="url1,url2"] [--out-dir=...]');
    console.log('  --min-width=1200   只保留宽度 >= 该值的图 (banner 优先; 小图仍下载供小尺寸卡片匹配)');
    console.log('  --max-per-site=40  每站最多下载张数 (默认 40，保证图量充足)');
    console.log('  --need=30          装修所需图片数 (建议先 decorate-images --dry-run 统计)');
    console.log('  --jobs=4           并发站点数 (标准并发，建议 10 站)');
    process.exit(1);
  }

  // ── Step 1: 关键词生成 ──
  const cats = extractCategoryWords(product);
  const keywords = generateSearchKeywords(product);
  console.log('\n[1/5] 关键词算法');
  console.log('  商品描述:', product);
  console.log('  核心品类词:', cats.join(' | '));
  console.log('  搜索关键词候选:', keywords.join(' | '));
  if (!cats.length) {
    console.log('  ⚠️ 未从描述提取到品类词，请补充 --product 中的品类词');
  }

  if (!sites.length) {
    console.log('\n[2/5] 未提供站点 URL');
    console.log('  → 请 Agent 用 web search 按上方关键词搜索行业商城（目标 10 个），');
    console.log('    再以 --sites="https://a.com,https://b.com,..." 重新运行本脚本。');
    console.log('  建议搜索词:', keywords.slice(0, 5).join(' / '));
    return;
  }

  // ── Step 2/3: 抓取 + 相关性确认 ──
  const chrome = process.env.CHROME_PATH || resolveChrome();
  const absOut = outDirArg
    ? path.resolve(outDirArg)
    : require('../base/runtime-context').tempPath('_remote-imgs', product.replace(/[^\w\u4e00-\u9fa5-]+/g, '_').slice(0, 30));
  fs.mkdirSync(absOut, { recursive: true });

  console.log(`\n[2/5] 抓取 ${sites.length} 个站点 (并发 ${jobs})，输出 → ${absOut}`);

  // 站点级并发抓取
  const siteResults = [];
  const siteTasks = sites.map((url, i) => ({ url, i }));
  (async () => {
    const siteTimeout = parseInt(args.find(a => a.startsWith('--site-timeout='))?.split('=')[1] || '90000') || 90000;
    const results = await runPool(siteTasks, jobs, async ({ url }) => {
      const dom = await fetchDom(url, chrome, siteTimeout, 5);
      if (!dom || dom.length < 500) return { url, ok: false, error: 'DOM 抓取失败(可能反爬/超时)' };
      const title = ((dom.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').trim();
      const score = relevanceScore(dom, cats);
      const imgs = extractImages(dom).filter(x => !isSmallAsset(x.src, x.alt) || includeLogo);
      return { url, ok: true, title: title.slice(0, 120), score, domSize: dom.length, images: imgs };
    });

    // ── Step 4: 相关性确认（个别低分告警保留，全部低分才拒绝）──
    // 评分依据：品类词在 title/正文命中。非英文站（如中文站）可能为 0，
    // 但 Agent web search 已人工确认相关性 → 低分仅告警，不硬性过滤。
    const scoreOk = results.filter(r => r && r.ok && r.score >= 2);
    const scoreLow = results.filter(r => r && r.ok && r.score < 2);
    const skipped = results.filter(r => r && !r.ok);
    console.log(`\n[3/5] 相关性确认 (品类词命中 ≥2 视为强相关)`);
    for (const r of results) {
      if (!r) continue;
      const mark = !r.ok ? '❌' : (r.score >= 2 ? '✅' : '⚠️');
      console.log(`  ${mark} ${r.url}  score=${r.score || 0}  ${r.title || r.error || ''}`);
    }
    if (scoreLow.length) {
      console.log(`  ⚠️ ${scoreLow.length} 个站点评分偏低（可能为小语种站/品牌词站），已保留；请 Agent 复核域名相关性`);
    }
    if (!scoreOk.length && !scoreLow.length) {
      console.log('\n  ⚠️ 全部站点抓取失败或评分极低。');
      console.log('  → 请 Agent 换一组关键词重新搜索，或改用免费图库(Unsplash 实测可用)兜底。');
      console.log('  → 或提供用户指定的站点: --sites=...');
      return;
    }
    const relevant = [...scoreOk, ...scoreLow];

    // 收集所有图片（每站限 maxPerSite，先按 hintW 降序）
    const allImgs = [];
    for (const r of relevant) {
      const imgs = (r.images || []).sort((a, b) => (b.hintW || 0) - (a.hintW || 0)).slice(0, maxPerSite);
      imgs.forEach(img => allImgs.push({ ...img, siteUrl: r.url }));
    }
    // 候选去重（跨站同名资源只保留一次）
    const seenCandidate = new Set();
    const dedupImgs = [];
    for (const img of allImgs) {
      const key = (img.src.split('?')[0] || '').toLowerCase();
      if (!key || seenCandidate.has(key)) continue;
      seenCandidate.add(key);
      dedupImgs.push(img);
    }
    console.log(`\n[4/5] 候选图片 ${dedupImgs.length} 张（去重后；URL 尺寸提示 ≥${minWidth} 优先），开始下载...`);
    if (dedupImgs.length < need) {
      console.log(`  ⚠️ 候选图 (${dedupImgs.length}) 少于装修需求 (${need})，建议：`);
      console.log('    ① 增加站点数量（目标 10 个行业商城）');
      console.log(`    ② 降低 --min-width（当前 ${minWidth}）以纳入更多图`);
      console.log('    ③ 补充 --sites 换站重试');
    }

    // 下载任务（站内也受并发池控制）
    const dlTasks = [];
    const seenDl = new Set();
    for (const img of dedupImgs) {
      const abs = normalizeUrl(img.src, img.siteUrl);
      if (!abs) continue;
      const key = abs.split('?')[0];
      if (seenDl.has(key)) continue;
      seenDl.add(key);
      const ext = path.extname(new URL(abs).pathname).toLowerCase();
      const safeExt = IMAGE_EXTS.has(ext) ? ext : '.jpg';
      const name = `site${String(dlTasks.length).padStart(3, '0')}${safeExt}`;
      dlTasks.push({ img: { ...img, src: abs }, idx: dlTasks.length, outFile: path.join(absOut, name) });
    }

    const dlResults = await runPool(dlTasks, jobs * 2, async ({ img, idx, outFile }) => {
      try {
        const bytes = await fetchWithRetry(img.src, outFile, img.siteUrl, 1);
        const dims = readImageSize(outFile);
        return { idx, ok: true, bytes, width: dims?.width || 0, height: dims?.height || 0, src: img.src.slice(0, 120), outFile };
      } catch (e) {
        try { if (fs.existsSync(outFile)) fs.unlinkSync(outFile); } catch {}
        return { idx, ok: false, error: e.message.slice(0, 80), src: img.src.slice(0, 120) };
      }
    });

    // ── Step 5: 输出 JSON（scan-local-images 兼容） ──
    const okDl = dlResults.filter(r => r && r.ok);
    const bigImages = okDl.filter(r => r.width >= minWidth);
    const smallImages = okDl.filter(r => r.width > 0 && r.width < minWidth);
    const failed = dlResults.filter(r => r && !r.ok);

    const manifest = {
      generatedAt: new Date().toISOString(),
      product,
      keywords,
      categoryWords: cats,
      sites: relevant.length,
      sitesSkipped: skipped.length,
      downloaded: okDl.length,
      bigImages: bigImages.length,
      smallImages: smallImages.length,
      failed: failed.length,
      minWidth,
      need,
      // 充足性评估：成功下载 × 宿主 AI 内容审查保留率(约60%) 估算"装修可用图数"
      // （小图也能匹配 icon/专辑卡等小尺寸任务，故用全部成功下载数，而非仅大图）
      estimatedUsable: Math.round(okDl.length * 0.6),
      bigCount: bigImages.length,
      sufficient: okDl.length * 0.6 >= need,
      images: okDl.map(r => ({
        path: path.join(absOut, path.basename(r.outFile || '')),
        relPath: path.basename(r.outFile || ''),
        width: r.width,
        height: r.height,
        format: path.extname(r.outFile || '').replace('.', ''),
        sizeKb: Math.round((r.bytes || 0) / 1024),
        source: r.src,
      })).sort((a, b) => b.width - a.width),
    };
    const manifestFile = path.join(absOut, '_manifest.json');
    fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2), 'utf8');

    const estUsable = Math.round(okDl.length * 0.6);
    const sufficient = estUsable >= need;
    console.log(`\n[5/5] 完成`);
    console.log(`  下载成功: ${okDl.length}  大图(≥${minWidth}px): ${bigImages.length}  小图: ${smallImages.length}  失败: ${failed.length}`);
    console.log(`  装修需求: ${need} 张 | 预计可用(成功×60% 过滤损耗): ${estUsable} 张 | 其中大图 ${bigImages.length} 张`);
    if (sufficient) {
      console.log('  ✅ 图片量充足，可继续 qwen 过滤 + 装修');
      if (bigImages.length < Math.ceil(need * 0.4)) {
        console.log(`  ⚠️ 但大图(banner/slider 用)偏少（${bigImages.length} 张 < 需求×40%=${Math.ceil(need * 0.4)}），建议补 1-2 个站点提高 banner 图占比`);
      }
    } else {
      console.log(`  ❌ 图片量可能不足（缺约 ${Math.max(0, need - estUsable)} 张），建议继续抓图：`);
      console.log('    ① 增加行业商城站点（目标 10 个）后重跑');
      console.log(`    ② 降低 --min-width 或提高 --max-per-site`);
      console.log('    ③ 换站/换关键词重试');
    }
    console.log(`  清单: ${manifestFile}`);
    console.log('\n  后续步骤:');
    console.log(`  1) 宿主 AI 内容审查: node scripts/theme/describe-local-images.js "${absOut}"`);
    console.log(`  2) 模版装修: node scripts/theme/decorate-images.js <theme_id> --confirm --local-images="${absOut}" --product="${product}"`);
    console.log('  🚨 图片为测试/占位用途，上线前必须替换为自有或授权图片');

    if (failed.length) {
      console.log(`\n  ⚠️ ${failed.length} 张下载失败（超时/防盗链/格式），可接受；必要时换站重试`);
    }
  })().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
}

main();
