/**
 * Iconify 图标模块 — 搜索 + 下载 PNG（透明背景 + 可定制颜色 + 精确尺寸补齐）
 */

let _resvgWarned = false;
function getResvg() {
  try { return require('@resvg/resvg-js'); } catch (_) {
    if (!_resvgWarned) { console.warn('[iconify] @resvg/resvg-js 不可用（平台二进制缺失，请在 skill 根目录 npm install）——图标渲染跳过'); _resvgWarned = true; }
    return null;
  }
}
const fs = require('fs');
const zlib = require('zlib');

// ════════════════════════════════════════════════════════════════
// 关键词提取 — 噪声过滤 + 多策略选词（不同 item 用不同关键词）
// ════════════════════════════════════════════════════════════════
const NOISE = new Set(['the','a','an','is','are','was','were','be','been','in','on','at','to','for','of','with','and','or','but','if','so','no','not','it','this','that','we','you','he','she','they','me','my','your','our','their','its','all','every','each','any','some','just','also','then','now','very','really','only','much','most','many','more','few','other','same','such','both','from','into','over','under','about','after','before','between','through','during','without','within','along','around','since','until','while','how','what','which','who','where','when','why','here','there','get','can','will','may','one','two','three','new','like','make','use','see','know','take','come','give','go','say','need','want','find','try','keep','let','set','put','run','using','doing','going','having','being','does','has','had','do','did','done','been','were','was','best','premium','quality','great','good','excellent','top','perfect','ultimate','advanced','professional','modern','classic','original','special','unique','smart','intelligent','powerful','elegant','stunning','beautiful','gorgeous','amazing','awesome','fantastic','wonderful']);
const FIXUPS = { 'quiet':'silent','fast':'speed','earn':'star','money':'payment','guarantee':'shield','baby':'child','clip':'content','trim':'content' };

/**
 * 从 title 提取搜索关键词。
 * @param {string} title — block 标题文本
 * @param {number} wordIdx — 第几个实义词（0=首词, 1=第二个, …），用于同 section 内不同 item 走不同关键词
 * @param {Set<string>} usedKws — 已使用的关键词集合（同 section 内去重）
 */
function searchKW(title, wordIdx = 0, usedKws) {
  if (!title) return ''; // v6.99：无标题不搜 circle 占位，链路转 AI/本地/留空
  const t = title.toLowerCase().trim().replace(/\s+\d+$/,'').replace(/[^\w\s]/g,' ');
  const words = t.split(/\s+/).filter(w => w.length > 1 && !NOISE.has(w));
  if (words.length === 0) return ''; // v6.99：无实义词不搜 circle 占位

  // 按 wordIdx 选取不同的实义词（idx 超出则回绕到首词）
  let raw = words[wordIdx % words.length];
  // 如果选中的词纯数字或以数字开头（如"5000pa"等），跳到下一个词
  let attempt = 0;
  while (/^\d/.test(raw) && attempt < words.length) {
    attempt++;
    raw = words[(wordIdx + attempt) % words.length];
  }
  let query = FIXUPS[raw] || raw;

  // 同 section 去重：如果该词已被用过且 words 还有别的，换下一个
  if (usedKws && usedKws.has(query) && words.length > 1) {
    for (let i = 1; i < words.length; i++) {
      const alt = FIXUPS[words[(wordIdx + i) % words.length]] || words[(wordIdx + i) % words.length];
      if (!usedKws.has(alt)) { query = alt; break; }
    }
  }
  if (usedKws) usedKws.add(query);
  return query;
}

// ════════════════════════════════════════════════════════════════
// 读取 PNG IHDR 获取宽高（纯 buffer 操作，零依赖）
// ════════════════════════════════════════════════════════════════
function readPngSize(buf) {
  if (buf.length < 24) return null;
  // IHDR 在偏移 16 处（8 签名 + 4 长度 + 4 'IHDR'）
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  return { width: w, height: h };
}

// ════════════════════════════════════════════════════════════════
// 将 PNG 补齐到 targetW×targetH（居中，透明填充）
// ════════════════════════════════════════════════════════════════
function padPngToSize(pngBuf, targetW, targetH) {
  const src = readPngSize(pngBuf);
  if (!src || (src.width === targetW && src.height === targetH)) return pngBuf;

  // 解压原始像素数据
  const sig = pngBuf.slice(0, 8);
  let rawPixels = null;
  let idatData = Buffer.alloc(0);

  // 简易 PNG 解析：收集所有 IDAT 块（避免依赖 pngjs）
  let pos = 8;
  while (pos < pngBuf.length) {
    const len = pngBuf.readUInt32BE(pos);
    const type = pngBuf.slice(pos + 4, pos + 8).toString('ascii');
    if (type === 'IHDR') {
      // 记住色彩类型 (byte 25, offset 17+8=25) — colorType 6 = RGBA
    } else if (type === 'IDAT') {
      idatData = Buffer.concat([idatData, pngBuf.slice(pos + 8, pos + 8 + len)]);
    }
    pos += 12 + len;
  }

  // 解压像素数据
  try {
    rawPixels = zlib.inflateSync(idatData);
  } catch (e) {
    return pngBuf;
  }

  const srcBytesPerRow = 1 + src.width * 4; // filter byte + RGBA
  const rows = [];
  for (let y = 0; y < src.height; y++) {
    const off = y * srcBytesPerRow;
    const filter = rawPixels[off];
    const row = rawPixels.slice(off + 1, off + srcBytesPerRow);
    // filter=0 (None) — no unfiltering needed for most PNGs
    // For safety, just copy RGBA bytes
    if (filter === 0) {
      rows.push(Buffer.from(row));
    } else {
      // Simple unfilter
      const unfiltered = Buffer.alloc(src.width * 4);
      for (let x = 0; x < src.width * 4; x++) {
        const a = filter === 1 ? (x >= 4 ? unfiltered[x - 4] : 0) :
                  filter === 2 ? (y > 0 ? rows[y - 1][x] : 0) :
                  filter === 3 ? ((x >= 4 ? unfiltered[x - 4] : 0) + (y > 0 ? rows[y - 1][x] : 0)) / 2 :
                  filter === 4 ? paethPredictor(x >= 4 ? unfiltered[x - 4] : 0, y > 0 ? rows[y - 1][x] : 0, x >= 4 && y > 0 ? rows[y - 1][x - 4] : 0) : 0;
        unfiltered[x] = (row[x] + Math.floor(a)) & 0xFF;
      }
      rows.push(unfiltered);
    }
  }

  // 构建目标像素数据（平移居中，透明填充）
  const offsetX = Math.floor((targetW - src.width) / 2);
  const offsetY = Math.floor((targetH - src.height) / 2);
  const dstBytesPerRow = 1 + targetW * 4;
  const dstRaw = Buffer.alloc(dstBytesPerRow * targetH, 0);

  for (let y = 0; y < targetH; y++) {
    const rowOff = y * dstBytesPerRow;
    dstRaw[rowOff] = 0; // filter = None
    if (y >= offsetY && y < offsetY + src.height) {
      const srcY = y - offsetY;
      const srcRow = rows[srcY];
      for (let x = 0; x < targetW; x++) {
        if (x >= offsetX && x < offsetX + src.width) {
          const srcX = (x - offsetX) * 4;
          const dstOff = rowOff + 1 + x * 4;
          dstRaw[dstOff] = srcRow[srcX];       // R
          dstRaw[dstOff + 1] = srcRow[srcX + 1]; // G
          dstRaw[dstOff + 2] = srcRow[srcX + 2]; // B
          dstRaw[dstOff + 3] = srcRow[srcX + 3]; // A
        } else {
          // 透明填充（RGBA 全 0 = 全透明）
        }
      }
    }
  }

  // 压缩 + 写 PNG
  const newIdat = zlib.deflateSync(dstRaw, { level: 9 });

  // 构建新 PNG
  function pngChunk(type, data) {
    const buf = Buffer.alloc(8 + data.length);
    buf.writeUInt32BE(data.length, 0);
    buf.write(type, 4, 4, 'ascii');
    data.copy(buf, 8);
    // CRC32
    const crcData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = crc32(crcData);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc, 0);
    return Buffer.concat([buf, crcBuf]);
  }

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(targetW, 0);
  ihdrData.writeUInt32BE(targetH, 4);
  ihdrData[8] = 8;  // bit depth
  ihdrData[9] = 6;  // color type RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace

  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdrData),
    pngChunk('IDAT', newIdat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

// CRC32 table (lazy init)
let crcTable;
function crc32(buf) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c;
    }
  }
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) crc = crcTable[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// ════════════════════════════════════════════════════════════════
// 图标评分 — 从搜索结果中智能优选（电商独立站场景）
// ════════════════════════════════════════════════════════════════

// 优质图标集（专业、现代、适合电商）
const QUALITY_SETS = new Set([
  'material-symbols','material-symbols-light','ic',       // Material Design
  'ph',                                                      // Phosphor (modern, versatile)
  'carbon',                                                  // IBM Carbon
  'tabler',                                                  // Tabler Icons
  'lucide','lucide-lab',                                     // Lucide
  'mdi',                                                     // Material Design Icons (comprehensive)
  'mingcute',                                                // MingCute (clean, good coverage)
  'icon-park-outline','icon-park-solid','icon-park-twotone', // IconPark
  'heroicons','heroicons-solid','heroicons-outline',         // Tailwind Heroicons
  'ri',                                                      // Remix Icons
  'flowbite',                                                // Flowbite
  'solar',                                                   // Solar Icons
  'circum',                                                  // Circum Icons
]);

// 不适合电商图标的命名模式（品牌logo/国旗/表情/人像等）
const BAD_PATTERNS = [
  'brand-','brand_','-brand','logo','flag-','-flag',
  'emoji','sticker','face-','faces-','person-','people-',
  'char-','mascot','animal-','creature',
  'nsfw','adult','18','gambling','casino',
];

/**
 * 从 title 提取所有实义词（用于图标名匹配评分）
 */
function extractTitleWords(title) {
  if (!title) return [];
  const t = title.toLowerCase().trim().replace(/\s+\d+$/,'').replace(/[^\w\s]/g,' ');
  return t.split(/\s+/).filter(w => w.length > 1 && !NOISE.has(w));
}

/**
 * 对单个图标评分（越高越适合当前上下文）
 */
function scoreIcon(iconFullName, searchKw, titleWords) {
  const name = iconFullName.toLowerCase();
  const [prefix] = iconFullName.split(':');
  let score = 0;

  // 1. 图标集质量 (+3 per quality set)
  if (QUALITY_SETS.has(prefix)) score += 3;

  // 2. 图标名包含搜索关键词 (+8 — 最强信号)
  const kwParts = searchKw.replace(/[-_]/g, '');
  if (name.includes(searchKw) || name.replace(/[-_]/g,'').includes(kwParts)) score += 8;

  // 3. 图标名包含标题其他词 (+3 each)
  for (const w of titleWords) {
    if (w === searchKw) continue;
    if (w.length >= 3 && name.includes(w)) score += 3;
  }

  // 4. 惩罚不合适的图标 (-15 each)
  for (const p of BAD_PATTERNS) {
    if (name.includes(p)) { score -= 15; break; }
  }

  // 5. 填充风格微调：outline > filled (电商图标偏简洁)
  if (name.includes('-fill') || name.includes('-filled') || name.includes('-solid')) score -= 1;

  return score;
}

/**
 * 搜索并返回带评分的图标列表
 */
async function searchAndScore(kw, titleWords, limit = 20) {
  try {
    const sr = await fetch(
      `https://api.iconify.design/search?query=${encodeURIComponent(kw)}&limit=${limit}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!sr.ok) return [];
    const sd = await sr.json();
    if (!sd.icons || sd.icons.length === 0) return [];
    return sd.icons.map(icon => ({
      icon,
      score: scoreIcon(icon, kw, titleWords),
    })).sort((a, b) => b.score - a.score);
  } catch (e) {
    return [];
  }
}

/**
 * 获取备用关键词（title 中的次选词 → FIXUPS 同义词列表）
 */
function getFallbackKeywords(title, skipKw) {
  const words = extractTitleWords(title);
  const kws = [];
  for (const w of words) {
    if (/^\d/.test(w)) continue; // 跳过数字前缀词（如 "5000pa"）
    const kw = FIXUPS[w] || w;
    if (kw !== skipKw && !kws.includes(kw)) kws.push(kw);
  }
  // 如果所有词都被跳过（极端情况），至少返回非数字的词
  if (kws.length === 0) {
    for (const w of words) {
      const kw = FIXUPS[w] || w;
      if (kw !== skipKw && !kws.includes(kw)) kws.push(kw);
    }
  }
  return kws;
}

// ════════════════════════════════════════════════════════════════
// 主入口 — 搜索图标 + 智能优选 + SVG下载(带重试) + 着色 + 渲染 + 尺寸补齐
// ════════════════════════════════════════════════════════════════
async function generateIcon(title, width, outFile, color, height, wordIdx, usedKws) {
  try {
    const targetW = width || 200;
    const targetH = height || targetW;

    // 1. 提取关键词 + 标题词汇
    const titleWords = extractTitleWords(title);
    const kw = searchKW(title, wordIdx, usedKws);
    if (!kw) return false; // v6.99：无有效关键词 → 不生成图标（禁止 circle 几何占位），由上层走 AI/本地/留空

    // 2. 首次搜索 + 评分
    let allResults = await searchAndScore(kw, titleWords, 20);

    // 3. 如果最佳评分太低（< 3），尝试用备用关键词重新搜索
    if (allResults.length === 0 || allResults[0].score < 3) {
      const fallbackKws = getFallbackKeywords(title, kw).slice(0, 2);
      for (const fbk of fallbackKws) {
        if (fbk === kw) continue;
        const fbResults = await searchAndScore(fbk, titleWords, 10);
        if (fbResults.length > 0 && (allResults.length === 0 || fbResults[0].score > allResults[0].score)) {
          allResults = fbResults;
          break;
        }
      }
    }

    // 4. 如果仍然无结果，用 geometric fallback
    if (allResults.length === 0) throw new Error('no icons found');

    // 5. 在 TOP 评分中按 index 轮转选不同的图标（同一 section 不同 item）
    const numSuffix = parseInt(title.match(/\d+$/)?.[0]);
    const topN = Math.min(allResults.length, Math.max(1, Math.ceil(allResults.length / 3)));
    const pickIdx = isNaN(numSuffix) ? 0 : Math.min(topN - 1, numSuffix % topN);

    // 6. 下载 SVG + 渲染 + 补齐（从 pickIdx 开始尝试，失败则试下一个，最多 3 次）
    const colorHex = color || '666';
    const renderSize = Math.min(targetW, targetH); // 🔴 用 min 不是 max：确保不超出目标尺寸
    const maxDownloadAttempts = Math.min(3, allResults.length);

    for (let attempt = 0; attempt < maxDownloadAttempts; attempt++) {
      const selIdx = (pickIdx + attempt) % topN;
      const { icon } = allResults[selIdx];
      const [prefix, name] = icon.split(':');

      try {
        const sv = await fetch(
          `https://api.iconify.design/${prefix}/${name}.svg?color=%23${colorHex}`,
          { signal: AbortSignal.timeout(10000) }
        );
        if (!sv.ok) continue;
        const svg = await sv.text();

        const rv = getResvg();
        if (!rv) throw new Error('resvg unavailable');
        const resvg = new rv.Resvg(svg, { fitTo: { mode: 'width', value: renderSize } });
        let pngBuffer = resvg.render().asPng();

        // 补齐到精确尺寸（透明居中）
        const rendered = readPngSize(pngBuffer);
        if (rendered && (rendered.width !== targetW || rendered.height !== targetH)) {
          pngBuffer = padPngToSize(pngBuffer, targetW, targetH);
        }

        fs.writeFileSync(outFile, pngBuffer);
        return fs.statSync(outFile).size > 50;
      } catch (e) {
        // 下载/渲染失败 → 尝试下一个图标
        continue;
      }
    }

    // 所有尝试都失败
    throw new Error('all download attempts failed');
  } catch (e) {
    return false;
  }
}

module.exports = { generateIcon, searchKW };
