/**
 * 评论 CSV 检测器
 *
 * 格式:
 *   - 2 行表头（第1行中文 + 第2行英文），数据从第3行开始
 *   - 13 列: product_id, product_handle, status, review_content, star,
 *            person_name, email, likes_count, reviewed_at, reply_content,
 *            replyed_at, language_code, images
 *   - product_id 和 product_handle 至少有一列有值
 *   - images 列是英文逗号分隔的多个 URL，整列用双引号包裹
 *
 * 用法:
 *   node scripts/review-csv-import/detect.js <CSV文件>
 */

const fs = require('fs');
const path = require('path');

// ── CSV 解析 ──
function parseCSV(text, maxRows = Infinity) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { field += ch; }
    } else {
      if (ch === '"') { inQuotes = true; }
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field); field = ''; rows.push(row); row = []; if (rows.length >= maxRows) break; }
      else if (ch === '\r') {}
      else { field += ch; }
    }
  }
  if ((row.length > 0 || field) && rows.length < maxRows) { row.push(field); rows.push(row); }
  return rows;
}

// ── 列定义 ──
const COLUMNS = [
  { idx: 0,  key: 'product_id',    label: '商品ID' },
  { idx: 1,  key: 'product_handle', label: '商品Handle' },
  { idx: 2,  key: 'status',        label: '状态' },
  { idx: 3,  key: 'review_content', label: '评论内容' },
  { idx: 4,  key: 'star',          label: '评星' },
  { idx: 5,  key: 'person_name',   label: '评论人名' },
  { idx: 6,  key: 'email',         label: '邮箱' },
  { idx: 7,  key: 'likes_count',   label: '点赞数' },
  { idx: 8,  key: 'reviewed_at',   label: '评论时间' },
  { idx: 9,  key: 'reply_content', label: '回复内容' },
  { idx: 10, key: 'replyed_at',    label: '回复时间' },
  { idx: 11, key: 'language_code', label: '语言简码' },
  { idx: 12, key: 'images',        label: '评论图片URL' },
];

// ── 检测 ──
function detect(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const rows = parseCSV(text);

  if (rows.length < 3) return { format: 'unknown', reason: 'CSV 行数不足（至少需要 2 行表头 + 1 行数据）' };

  const headerRow0 = rows[0];
  const headerRow1 = rows[1];

  // 第2行英文表头必须包含 product_id, star, review_content, person_name
  const enHeaders = headerRow1.map(h => (h || '').trim().toLowerCase());
  const required = ['product_id', 'star', 'review_content', 'person_name'];
  const allPresent = required.every(r => enHeaders.includes(r));

  if (!allPresent) return { format: 'unknown', reason: '英文表头缺少必要列：product_id, star, review_content, person_name' };

  // 第1行中文表头检测
  const cnHeaders = headerRow0.map(h => (h || '').trim());
  const chineseCount = cnHeaders.filter(h => /[\u4e00-\u9fa5]/.test(h)).length;

  if (chineseCount >= 5) {
    return { format: 'review-csv', confidence: 90, chineseCount, columnCount: enHeaders.length };
  }
  return { format: 'review-csv', confidence: 70, chineseCount, columnCount: enHeaders.length };
}

// ── 分析 ──
function analyze(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const rows = parseCSV(text);
  const dataStart = 2;

  let totalReviews = 0, hasProductId = 0, hasProductHandle = 0, hasImages = 0;
  let missingIdentity = 0;

  for (let i = dataStart; i < rows.length; i++) {
    const row = rows[i];
    const productId = (row[0] || '').trim();
    const productHandle = (row[1] || '').trim();

    if (!productId && !productHandle) { missingIdentity++; continue; }

    totalReviews++;
    if (productId) hasProductId++;
    if (productHandle) hasProductHandle++;
    if ((row[12] || '').trim().replace(/^"|"$/g, '') && (row[12] || '').trim() !== '0' && (row[12] || '').trim() !== '"0"') hasImages++;
  }

  return {
    totalReviews,
    hasProductId,
    hasProductHandle,
    hasImages,
    missingIdentity,
    dataStart,
    dataRows: rows.length - dataStart,
  };
}

// ── 校验 ──
function validate(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const rows = parseCSV(text);
  const issues = [];
  const warnings = [];

  for (let i = 2; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 1;
    const productId = (row[0] || '').trim();
    const productHandle = (row[1] || '').trim();

    // product_id 和 product_handle 必须至少有一个
    if (!productId && !productHandle) {
      issues.push({ row: rowNum, field: '商品ID/Handle', problem: '两列都为空，无法定位商品' });
    }

    // star 校验
    const star = (row[4] || '').trim();
    if (!star) {
      issues.push({ row: rowNum, field: '评星', problem: '为空' });
    } else {
      const starNum = parseInt(star);
      if (isNaN(starNum) || starNum < 1 || starNum > 5) {
        issues.push({ row: rowNum, field: '评星', problem: `必须 1~5，实际为 "${star}"` });
      }
    }

    // review_content 校验
    const content = (row[3] || '').trim();
    if (!content) {
      issues.push({ row: rowNum, field: '评论内容', problem: '为空' });
    }

    // person_name 校验
    const personName = (row[5] || '').trim();
    if (!personName) {
      issues.push({ row: rowNum, field: '评论人名', problem: '为空' });
    }

    // status 选填但有则校验
    const status = (row[2] || '').trim();
    if (status && status !== '1' && status !== '2') {
      warnings.push({ row: rowNum, field: '状态', problem: `应为 1(发布)或2(不发布)，实际为 "${status}"` });
    }
  }

  return {
    ok: issues.length === 0,
    totalIssues: issues.length,
    warnings,
    details: issues,
  };
}

// ── CLI ──
if (require.main === module) {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('用法: node scripts/review-csv-import/detect.js <CSV文件路径>');
    process.exit(1);
  }
  const detection = detect(filePath);
  if (detection.format === 'unknown') {
    console.log(JSON.stringify(detection, null, 2));
    process.exit(1);
  }
  const analysis = analyze(filePath);
  const validation = validate(filePath);
  console.log(JSON.stringify({ detection, analysis, validation }, null, 2));
}

module.exports = { detect, analyze, validate, parseCSV, COLUMNS };
