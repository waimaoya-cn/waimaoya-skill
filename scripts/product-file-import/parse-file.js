#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — parse-file.js（格式探测 / 编码解码 / 流式解析）
 *
 * 用法:
 *   node scripts/product-file-import/parse-file.js <文件>
 *        [--encoding=auto|utf-8|gbk|gb18030|big5|shift_jis|utf-16le|utf-16be|latin1]
 *        [--format=auto|table|json|xml|yaml|sql|text]
 *        [--sheet=N|名称]
 *        [--out=temp/_parsed.ndjson]
 *
 * 输出（NDJSON）:
 *   首行 meta: {"type":"meta","format":...,"headers":[...],...}
 *   后续行:    {"type":"row","_row":N,"values":{...}}
 *
 * 说明:
 *   - 表格类（CSV/TSV/XLS/XLSX/ODS）统一为 table 通道，输出结构一致
 *   - 文本类（TXT/MD/HTML/YAML）输出原文段落，由 AI 识别
 *   - JSON/XML/SQL 为结构化通道（best-effort），解析失败标记待审查
 *   - 大文件流式处理，不整文件载入内存（JSON/XML 除外，见内文说明）
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const readline = require('readline');
const { spawn, spawnSync } = require('child_process');

const SKILL_DIR = path.resolve(__dirname, '..', '..');
const ALIASES = JSON.parse(fs.readFileSync(path.join(__dirname, 'field-aliases.json'), 'utf8'));
const _aliasNorm = (s) => String(s).toLowerCase().replace(/[（(].*?[)）]/g, '').replace(/\s+/g, ' ').trim();
const _aliasSet = new Set();
for (const arr of Object.values(ALIASES)) for (const a of arr) _aliasSet.add(_aliasNorm(a));
// 第二表头行判定（如 WaiMaoYa CSV 的中文表头第二行）：
// 仅针对首个数据行：非空≥5、无 URL、无纯数字/价格、无字母数字码（如 SKU），即视为表头说明行
function looksLikeSecondHeader(cells) {
  const nonEmpty = cells.map((c) => String(c).trim()).filter(Boolean);
  if (nonEmpty.length < 5) return false;
  for (const c of nonEmpty) {
    if (/^https?:/i.test(c)) return false;
    if (/^[0-9]+(\.[0-9]+)?$/.test(c)) return false;
    if (/^[A-Za-z0-9][A-Za-z0-9\-_]*$/.test(c) && /[0-9]/.test(c)) return false;
  }
  return true;
}
const HELPER = path.join(__dirname, 'pfi_helper.py');
const TEMP_DIR = require('../base/runtime-context').tempPath('pfi');

// ═══════════════════════════════════════════════════════
// 1. 参数解析
// ═══════════════════════════════════════════════════════

function parseArgs(argv) {
  const args = { encoding: 'auto', format: 'auto', sheet: null, maxRows: null };
  const positional = [];
  for (const a of argv) {
    if (a.startsWith('--encoding=')) args.encoding = a.slice('--encoding='.length);
    else if (a.startsWith('--format=')) args.format = a.slice('--format='.length);
    else if (a.startsWith('--sheet=')) args.sheet = a.slice('--sheet='.length);
    else if (a.startsWith('--out=')) args.out = a.slice('--out='.length);
    else if (a.startsWith('--max-rows=')) args.maxRows = parseInt(a.slice('--max-rows='.length), 10) || null;
    else positional.push(a);
  }
  args.file = positional[0];
  return args;
}

function resolvePython() {
  const candidates = [
    process.env.PFI_PYTHON,
    process.env.PYTHON_BIN,
    process.env.PYTHON,
    'python',
    'python3',
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      const r = spawnSync(c, ['-c', 'import sys; print(sys.version_info[0])'], { encoding: 'utf8', timeout: 8000, windowsHide: true });
      if (r.status === 0 && parseInt((r.stdout || '').trim(), 10) >= 3) return c;
    } catch (_) { /* 尝试下一个 */ }
  }
  return null;
}

function runPython(py, scriptArgs) {
  return new Promise((resolve, reject) => {
    const child = spawn(py, [HELPER].concat(scriptArgs), { windowsHide: true });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (e) => reject(new Error('无法启动 Python: ' + e.message)));
    child.on('close', (code) => {
      if (code !== 0) {
        let msg = stderr.trim() || 'Python 辅助脚本执行失败';
        try { const j = JSON.parse(stdout.trim()); if (j.error) msg = j.error; } catch (_) { /* 保持原样 */ }
        return reject(new Error(msg));
      }
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch (e) {
        reject(new Error('Python 输出解析失败: ' + e.message + '\n' + stdout.slice(0, 500)));
      }
    });
  });
}

// ═══════════════════════════════════════════════════════
// 2. 格式探测
// ═══════════════════════════════════════════════════════

const EXT_FORMAT = {
  '.csv': 'csv', '.tsv': 'tsv', '.xlsx': 'table', '.xls': 'table', '.ods': 'table',
  '.json': 'json', '.ndjson': 'ndjson', '.jsonl': 'ndjson', '.xml': 'xml',
  '.yaml': 'yaml', '.yml': 'yaml', '.sql': 'sql', '.md': 'md', '.html': 'html', '.htm': 'html',
  '.txt': 'text',
};

function sniffFormat(file, ext) {
  let head = '';
  try {
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(4096);
    const n = fs.readSync(fd, buf, 0, 4096, 0);
    fs.closeSync(fd);
    head = buf.slice(0, n).toString('latin1').replace(/^\uFEFF/, '');
  } catch (_) { /* 读取失败按扩展名 */ }
  const t = head.trimStart();
  if (t.startsWith('<') && !EXT_FORMAT[ext]) return t.startsWith('<!doctype') || /<(html|table|products)/i.test(t) ? 'html' : 'xml';
  if ((t.startsWith('{') || t.startsWith('[')) && !EXT_FORMAT[ext]) return 'json';
  if (ext === '.txt' && /INSERT\s+INTO/i.test(head)) return 'sql';
  return EXT_FORMAT[ext] || 'text';
}

// ═══════════════════════════════════════════════════════
// 3. 编码解码（Python 辅助）
// ═══════════════════════════════════════════════════════

function decodeFile(py, file, encoding) {
  const outTxt = path.join(TEMP_DIR, '_decoded_' + Date.now() + '_' + Math.floor(Math.random() * 100000) + '.txt');
  const args = ['decode', file, outTxt];
  if (encoding !== 'auto') args.push('--encoding', encoding);
  return runPython(py, args).then((meta) => ({ meta, outTxt }));
}

// ═══════════════════════════════════════════════════════
// 4. CSV/TSV 解析（流式）
// ═══════════════════════════════════════════════════════

// RFC4180 兼容：引号仅在字段开头生效，字段中间的引号视为字面量（容错未转义 HTML 属性等）
function parseCSVLine(line, delim) {
  const out = [];
  let cur = '';
  let inQ = false;
  let atFieldStart = true;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = false;
      } else cur += ch;
    } else if (ch === '"' && atFieldStart) {
      inQ = true;
    } else if (ch === delim) {
      out.push(cur); cur = ''; atFieldStart = true;
    } else if (ch === '\r') {
      /* 忽略 */
    } else {
      cur += ch; atFieldStart = false;
    }
  }
  out.push(cur);
  return out;
}

function countDelims(line) {
  const counts = { ',': 0, ';': 0, '\t': 0 };
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"') inQ = false;
    } else if (ch === '"') {
      inQ = true;
    } else if (counts[ch] !== undefined) {
      counts[ch]++;
    }
  }
  return counts;
}

function detectDelimiter(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '').slice(0, 5);
  let best = ',';
  let bestCount = -1;
  for (const d of [',', ';', '\t']) {
    let c = 0;
    for (const l of lines) c += countDelims(l)[d];
    if (c > bestCount) { bestCount = c; best = d; }
  }
  return best;
}

function streamCSV(decodedPath, delim, headers, writeMeta, writeRow, maxRows, metaExtra) {
  return new Promise((resolve, reject) => {
    const stream = fs.createReadStream(decodedPath, { encoding: 'utf8' });
    let buf = '';
    let first = true;
    let rowNo = 0;
    let written = 0;
    let mismatches = 0;
    let qState = { inQ: false, atFieldStart: true };
    let firstData = true;
    let secondHeaderRow = false;

    const processLine = (line) => {
      if (line.trim() === '') return;
      const cells = parseCSVLine(line, delim);
      if (first) {
        first = false;
        const h = cells.map((c, i) => (c.trim() === '' ? 'col' + (i + 1) : c.trim()));
        headers.push(...h);
        writeMeta(Object.assign({ format: 'table', headers: h, delim, headerRow: 1 }, metaExtra || {}));
        return;
      }
      // 双表头模板（如 WaiMaoYa CSV：英文表头 + 中文表头第二行）：仅首个数据行做第二表头判定
      if (firstData) {
        firstData = false;
        if (headers.length > 0 && looksLikeSecondHeader(cells)) {
          secondHeaderRow = true;
          return;
        }
      }
      rowNo++;
      const values = {};
      let nonEmpty = 0;
      for (let i = 0; i < headers.length; i++) {
        const v = cells[i] !== undefined ? cells[i].trim() : '';
        if (v !== '') nonEmpty++;
        values[headers[i]] = v;
      }
      if (nonEmpty === 0) return;
      writeRow(rowNo + 1, values);
      written++;
      let effective = cells.length;
      while (effective > 1 && cells[effective - 1] === '') effective--;
      if (headers.length > 1 && effective > headers.length) mismatches++;
    };

    // 在引号外查找行结束符（跨行引号字段安全；引号仅在字段开头生效）
    const findLineEnd = (s, state) => {
      let inQ = state.inQ;
      let atFieldStart = state.atFieldStart !== false;
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (inQ) {
          if (ch === '"') {
            if (s[i + 1] === '"') i++;
            else inQ = false;
          }
        } else if (ch === '"' && atFieldStart) {
          inQ = true;
        } else if (ch === '\n') {
          state.inQ = inQ;
          state.atFieldStart = atFieldStart;
          return i;
        } else if (ch === delim) {
          atFieldStart = true;
        } else if (ch !== '\r') {
          atFieldStart = false;
        }
      }
      state.inQ = inQ;
      state.atFieldStart = atFieldStart;
      return -1;
    };

    stream.on('data', (chunk) => {
      buf += chunk;
      let idx;
      while ((idx = findLineEnd(buf, qState)) >= 0) {
        const line = buf.slice(0, idx);
        buf = buf.slice(idx + 1);
        processLine(line);
        if (maxRows && written >= maxRows) {
          stream.destroy();
          return;
        }
      }
    });
    stream.on('close', () => {
      if (buf.trim() !== '') processLine(buf);
      resolve({ mismatches, totalRows: written, secondHeaderRow });
    });
    stream.on('error', reject);
  });
}

// ═══════════════════════════════════════════════════════
// 5. 结构化格式（JSON/XML/SQL/NDJSON）与文本
// ═══════════════════════════════════════════════════════

function parseJSON(file, metaNote) {
  return new Promise((resolve, reject) => {
    fs.stat(file, (err, st) => {
      if (err) return reject(err);
      if (st.size > 300 * 1024 * 1024) {
        return reject(new Error('JSON 文件过大（>300MB），请转存为 CSV/Excel 表格后导入'));
      }
      fs.readFile(file, 'utf8', (e, text) => {
        if (e) return reject(e);
        let data;
        try { data = JSON.parse(text); } catch (ex) { return reject(new Error('JSON 解析失败: ' + ex.message)); }
        let records = data;
        if (!Array.isArray(records)) {
          const arrs = [];
          for (const k of Object.keys(data)) if (Array.isArray(data[k])) arrs.push(data[k]);
          if (arrs.length === 1) records = arrs[0];
          else if (arrs.length > 1) return reject(new Error('JSON 含多个数组，无法确定商品集合，请整理后导入'));
          else records = [data];
        }
        const headers = [];
        for (const r of records) if (r && typeof r === 'object') for (const k of Object.keys(r)) if (!headers.includes(k)) headers.push(k);
        const rows = records.map((r, i) => {
          if (r && typeof r === 'object') return { _row: i + 1, values: r };
          return { _row: i + 1, values: { value: r } };
        });
        resolve({ headers, rows, note: metaNote });
      });
    });
  });
}

function parseXML(file) {
  return new Promise((resolve, reject) => {
    fs.stat(file, (err, st) => {
      if (err) return reject(err);
      if (st.size > 100 * 1024 * 1024) return reject(new Error('XML 文件过大（>100MB），请转存为 CSV/Excel 表格后导入'));
      fs.readFile(file, 'utf8', (e, text) => {
        if (e) return reject(e);
        const tags = {};
        const re = /<([A-Za-z_][\w-]*)[^>]*>/g;
        let m;
        while ((m = re.exec(text))) tags[m[1]] = (tags[m[1]] || 0) + 1;
        let recTag = null;
        let max = 0;
        for (const k of Object.keys(tags)) if (tags[k] > max) { max = tags[k]; recTag = k; }
        if (!recTag || max < 2) {
          return resolve({ headers: [], rows: [], note: 'XML 未识别到重复的记录节点，标记待审查' });
        }
        const rows = [];
        const reRec = new RegExp('<\\s*' + recTag + '[^>]*>([\\s\\S]*?)<\\s*/\\s*' + recTag + '\\s*>', 'g');
        let i = 0;
        let rm;
        while ((rm = reRec.exec(text)) && rows.length < 100000) {
          const inner = rm[1];
          const values = {};
          const reChild = /<([A-Za-z_][\w-]*)[^>]*>([\s\S]*?)<\/\1>/g;
          let cm;
          while ((cm = reChild.exec(inner))) {
            values[cm[1]] = cm[2].replace(/<[^>]+>/g, '').trim();
          }
          rows.push({ _row: ++i, values });
        }
        const headers = [];
        for (const r of rows) for (const k of Object.keys(r.values)) if (!headers.includes(k)) headers.push(k);
        resolve({ headers, rows, note: 'XML 简易解析（识别节点 <' + recTag + '>），建议抽样核对' });
      });
    });
  });
}

function parseSQL(file) {
  return new Promise((resolve, reject) => {
    fs.stat(file, (err, st) => {
      if (err) return reject(err);
      if (st.size > 200 * 1024 * 1024) return reject(new Error('SQL 文件过大（>200MB），请导出为 CSV/Excel 后导入'));
      fs.readFile(file, 'utf8', (e, text) => {
        if (e) return reject(e);
        const rows = [];
        const reIns = /INSERT\s+INTO\s+[`"\[\]]?([\w.]+)[`"\[\]]?\s*(?:\(([^)]*)\))?\s*VALUES\s*(.*?);/gis;
        let m;
        let i = 0;
        while ((m = reIns.exec(text))) {
          const table = m[1];
          const cols = (m[2] || '').split(',').map((c) => c.trim().replace(/^[`"[\]]+|[`"[\]]+$/g, '')).filter(Boolean);
          const tuples = splitSQLTuples(m[3]);
          for (const tup of tuples) {
            const vals = splitSQLValues(tup);
            rows.push({ _row: ++i, values: { _table: table, _columns: cols, _values: vals } });
          }
        }
        const note = rows.length ? '' : 'SQL 未解析到 INSERT 语句，标记待审查';
        resolve({ headers: ['_table', '_columns', '_values'], rows, note });
      });
    });
  });
}

function splitSQLTuples(s) {
  const out = [];
  let cur = '';
  let depth = 0;
  let inQ = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQ) {
      cur += ch;
      if (ch === '\\' && inQ === "'" && s[i + 1]) { cur += s[++i]; continue; }
      if (ch === inQ) { if (s[i + 1] === inQ) { cur += s[++i]; } else inQ = null; }
      continue;
    }
    if (ch === "'" || ch === '"') { inQ = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((t) => t.trim()).filter(Boolean);
}

function splitSQLValues(s) {
  const out = [];
  let cur = '';
  let inQ = null;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQ) {
      cur += ch;
      if (ch === '\\' && inQ === "'" && s[i + 1]) { cur += s[++i]; continue; }
      if (ch === inQ) { if (s[i + 1] === inQ) { cur += s[++i]; } else inQ = null; }
      continue;
    }
    if (ch === "'" || ch === '"') { inQ = ch; cur += ch; continue; }
    if (ch === ',') { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  const vals = out.map((v) => v.trim());
  // 去掉元组首尾括号（splitSQLTuples 按顶层逗号切分，首段带 "("、末段带 ")"）
  if (vals.length) {
    if (vals[0].startsWith('(')) vals[0] = vals[0].slice(1);
    if (vals[vals.length - 1].endsWith(')')) vals[vals.length - 1] = vals[vals.length - 1].slice(0, -1);
  }
  return vals.map((v) => {
    v = v.trim();
    if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1).replace(/''/g, "'");
    if (v === 'NULL' || v === 'null') return '';
    return v;
  });
}

function splitParagraphs(text) {
  return text.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter((p) => p.length > 0);
}

function stripHTML(text) {
  return text.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi, ' $1 ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

// ═══════════════════════════════════════════════════════
// 6. 主流程
// ═══════════════════════════════════════════════════════

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    console.error('用法: node scripts/product-file-import/parse-file.js <文件> [--encoding=auto|utf-8|gbk|...] [--format=auto|table|json|xml|yaml|sql|text] [--sheet=N|名称] [--max-rows=N] [--out=temp/_parsed.ndjson]');
    process.exit(1);
  }
  const file = path.resolve(args.file);
  if (!fs.existsSync(file)) {
    console.error('文件不存在: ' + file);
    process.exit(1);
  }
  ensureDir(TEMP_DIR);
  const ext = path.extname(file).toLowerCase();
  const format = args.format !== 'auto' ? args.format : sniffFormat(file, ext);
  const outPath = args.out ? path.resolve(args.out) : require('../base/runtime-context').tempPath('_parsed.ndjson');
  ensureDir(path.dirname(outPath));

  let py = null;
  let meta = null;
  const headers = [];
  const rows = [];
  let jsonLike = null;
  let out = null;
  let metaWritten = false;
  out = fs.createWriteStream(outPath, { encoding: 'utf8' });

  const writeMeta = (m) => {
    meta = Object.assign({ type: 'meta', format, source: file }, m);
    if (!metaWritten && out) {
      out.write(JSON.stringify(meta) + '\n');
      metaWritten = true;
    }
  };
  const writeRow = (rowNo, values) => {
    if (out) out.write(JSON.stringify({ type: 'row', _row: rowNo, values }) + '\n');
    else rows.push({ type: 'row', _row: rowNo, values });
  };

  if (format === 'csv' || format === 'tsv') {
    py = resolvePython();
    if (!py) { console.error('未找到 Python3（编码解码需要），请设置 PFI_PYTHON 环境变量'); process.exit(1); }
    const { meta: decMeta, outTxt } = await decodeFile(py, file, args.encoding);
    const fd = fs.openSync(outTxt, 'r');
    const b = Buffer.alloc(8192);
    const n = fs.readSync(fd, b, 0, 8192, 0);
    fs.closeSync(fd);
    const delim = format === 'tsv' ? '\t' : detectDelimiter(b.slice(0, n).toString('utf8'));
    const csvStat = await streamCSV(outTxt, delim, headers, writeMeta, writeRow, args.maxRows, {
      encoding: decMeta.encoding, encodingConfidence: decMeta.encodingConfidence,
      decodeErrors: decMeta.decodeErrors, repaired: decMeta.repaired,
      garbled: decMeta.garbled, garbledSamples: decMeta.garbledSamples,
    });
    if (csvStat.secondHeaderRow) meta.secondHeaderRow = true;
    if (args.maxRows) meta.note = '已限制解析前 ' + args.maxRows + ' 行（预览模式）';
    const csvRatio = csvStat.totalRows ? csvStat.mismatches / csvStat.totalRows : 0;
    if (csvRatio > 0.02) {
      out.write(JSON.stringify({ type: 'warn', code: 'csv_field_count_mismatch', message: 'CSV 存在字段数多于表头的行（可能引号错位导致拼接），共 ' + csvStat.mismatches + '/' + csvStat.totalRows + ' 行，建议人工核对或重新导出', mismatchRows: csvStat.mismatches, totalRows: csvStat.totalRows }) + '\n');
    }

    fs.unlink(outTxt, () => {});
  } else if (format === 'table') {
    py = resolvePython();
    if (!py) { console.error('未找到 Python3（表格解析需要 openpyxl/pandas），请设置 PFI_PYTHON 环境变量'); process.exit(1); }
    const tmp = path.join(TEMP_DIR, '_table_' + Date.now() + '.ndjson');
    const helperArgs = ['table', file, tmp];
    if (args.sheet) helperArgs.push('--sheet', args.sheet);
    if (args.maxRows) helperArgs.push('--max-rows', String(args.maxRows));
    const m = await runPython(py, helperArgs);
    writeMeta(m);
    const rlTmp = readline.createInterface({ input: fs.createReadStream(tmp, { encoding: 'utf8' }), crlfDelay: Infinity });
    let firstTmp = true;
    await new Promise((res2, rej2) => {
      rlTmp.on('line', (l) => { if (!l.trim()) return; if (firstTmp) { firstTmp = false; return; } out.write(l + '\n'); });
      rlTmp.on('close', res2);
      rlTmp.on('error', rej2);
    });
    fs.unlink(tmp, () => {});
  } else if (format === 'ndjson') {
    const rl = readline.createInterface({ input: fs.createReadStream(file, { encoding: 'utf8' }), crlfDelay: Infinity });
    let n = 0;
    await new Promise((res, rej) => {
      rl.on('line', (l) => {
        if (!l.trim()) return;
        try {
          const j = JSON.parse(l);
          if (j.type === 'meta') { writeMeta(Object.assign({}, j, { format: 'ndjson' })); }
          else rows.push({ type: 'row', _row: ++n, values: j.values || j });
        } catch (_) { /* 坏行跳过 */ }
      });
      rl.on('close', res); rl.on('error', rej);
    });
    writeMeta({ headers: headers.length ? headers : undefined, note: 'NDJSON 直通' });
  } else if (format === 'json') {
    jsonLike = await parseJSON(file, '');
  } else if (format === 'xml') {
    jsonLike = await parseXML(file);
  } else if (format === 'sql') {
    jsonLike = await parseSQL(file);
  } else {
    // 文本类：TXT / MD / HTML / YAML
    py = resolvePython();
    if (!py) { console.error('未找到 Python3（编码解码需要），请设置 PFI_PYTHON 环境变量'); process.exit(1); }
    const { meta: decMeta, outTxt } = await decodeFile(py, file, args.encoding);
    let text = fs.readFileSync(outTxt, 'utf8');
    if (format === 'html' || format === 'htm') text = stripHTML(text);
    const paras = splitParagraphs(text);
    writeMeta({
      format: format === 'yaml' ? 'yaml' : 'text',
      headers: ['content'],
      encoding: decMeta.encoding, encodingConfidence: decMeta.encodingConfidence,
      decodeErrors: decMeta.decodeErrors, repaired: decMeta.repaired,
      garbled: decMeta.garbled, garbledSamples: decMeta.garbledSamples,
      note: format === 'yaml' ? 'YAML：输出原文，需 AI 解析记录结构' : '文本：按段落输出，需 AI 识别商品记录边界（无明确边界一律待审查）',
    });
    paras.forEach((p, i) => writeRow(i + 1, { content: p }));
    fs.unlink(outTxt, () => {});
  }

  if (jsonLike) {
    writeMeta({ headers: jsonLike.headers || [], note: jsonLike.note || '' });
    for (const r of jsonLike.rows) rows.push({ type: 'row', _row: r._row, values: r.values });
  }
  if (!meta) writeMeta({ headers: [], note: '' });
  if (!metaWritten && out) { out.write(JSON.stringify(meta) + '\n'); metaWritten = true; }
  for (const r of rows) out.write(JSON.stringify(r) + '\n');
  await new Promise((res, rej) => { if (out) out.end(res); else res(); if (out) out.on('error', rej); });

  console.log(JSON.stringify({
    ok: true,
    out: outPath,
    format: meta.format,
    encoding: meta.encoding,
    encodingConfidence: meta.encodingConfidence,
    garbled: meta.garbled,
    repaired: meta.repaired,
    rows: rows.length,
    headers: (meta.headers || []).slice(0, 30),
    note: meta.note || '',
  }, null, 2));
}

main().catch((e) => {
  console.error('解析失败: ' + e.message);
  process.exit(1);
});
