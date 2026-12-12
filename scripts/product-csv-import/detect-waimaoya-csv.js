require('../base/legacy-compat').importLegacyEnvironment();
/**
 * WaiMaoYa 内部商品表格检测器
 * 
 * 与 Shopify CSV 的区别：
 * - 2 行表头（英文第1行 + 中文注释第2行），数据从第3行开始
 * - 固定列结构（39 列），第1列=Product ID, 第2列=Handle
 * - 含 WaiMaoYa 特有字段: Spu, Variant Type, Virtual Sales Count, Inventory Police 等
 * - Handle 相同 = 同一商品（多行），通过 Handle 区分商品
 * 
 * 用法:
 *   node scripts/product-csv-import/detect-waimaoya-csv.js <CSV文件>
 */

const fs = require('fs');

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

// ── WaiMaoYa 内部表格列结构 ──
// 固定 39 列（按位置索引，不按表头名称）
const COLUMNS = [
  { idx: 0,  key: 'id',                label: 'Product ID' },
  { idx: 1,  key: 'handle',            label: 'Handle' },
  { idx: 2,  key: 'spu',               label: 'Spu' },
  { idx: 3,  key: 'title',             label: 'Title' },
  { idx: 4,  key: 'sub_title',         label: 'Sub Title' },
  { idx: 5,  key: 'body_html',         label: 'Body（Html）' },
  { idx: 6,  key: 'collections',       label: 'Collection' },
  { idx: 7,  key: 'meta_title',        label: 'Meta Title' },
  { idx: 8,  key: 'meta_keywords',     label: 'Meta Keywords' },
  { idx: 9,  key: 'meta_description',  label: 'Meta Description' },
  { idx: 10, key: 'status',            label: 'Status' },
  { idx: 11, key: 'virtual_sales_count', label: 'Virtual Sales Count' },
  { idx: 12, key: 'type',              label: 'Variant Type' },   // 1=单规格 2=多规格
  { idx: 13, key: 'vendor',            label: 'Vendor' },
  { idx: 14, key: 'sale_count',        label: 'Sale Count' },
  { idx: 15, key: 'inventory_police',  label: 'Inventory Police' },
  { idx: 16, key: 'inventory_police_type', label: 'Inventory Police Type' },
  { idx: 17, key: 'remote_id',         label: 'Remote Id' },
  { idx: 18, key: 'image_src',         label: 'Image Src' },
  { idx: 19, key: 'image_position',    label: 'Image Position' },
  { idx: 20, key: 'image_alt',         label: 'Image Alt Text' },
  { idx: 21, key: 'variant_price',     label: 'Variant Price' },
  { idx: 22, key: 'variant_compare_at_price', label: 'Variant Compare At Price' },
  { idx: 23, key: 'variant_cost_price', label: 'Variant Cost Price' },
  { idx: 24, key: 'variant_sku',       label: 'Variant SKU' },
  { idx: 25, key: 'variant_gram',      label: 'Variant Grams' },
  { idx: 26, key: 'variant_barcode',   label: 'Variant Barcode' },
  { idx: 27, key: 'variant_qty',       label: 'Variant Qty' },
  { idx: 28, key: 'variant_image',     label: 'Variant Image' },
  { idx: 29, key: 'option1_name',      label: 'Option1 Name' },
  { idx: 30, key: 'option1_value',     label: 'Option1 Value' },
  { idx: 31, key: 'option2_name',      label: 'Option2 Name' },
  { idx: 32, key: 'option2_value',     label: 'Option2 Value' },
  { idx: 33, key: 'option3_name',      label: 'Option3 Name' },
  { idx: 34, key: 'option3_value',     label: 'Option3 Value' },
  { idx: 35, key: 'variant_weight',    label: 'Variant Weight' },
  { idx: 36, key: 'variant_weight_unit', label: 'Variant Weight Unit' },
  { idx: 37, key: 'variant_note',      label: 'Variant Note' },
  { idx: 38, key: 'tags',              label: 'Tags' },
  // 第 40 列 (idx=39) csv_lang_code: 多语言语言代码（可选，第2行及后续行有效）
  { idx: 39, key: 'csv_lang_code',     label: 'Language Code (多语言)' },
];

// ── WaiMaoYa 检测特征 ──
const WAI_MAO_YA_SIGNATURES = {
  required: ['handle', 'spu'],
  strong: ['variant type', 'inventory police', 'virtual sales count', 'remote id', 'variant weight unit'],
};

/**
 * 检测是否是 WaiMaoYa 内部表格
 * 核心判断：
 * 1. 至少 3 行（2 行表头 + 1 行数据）
 * 2. 第 1 行表头包含英文特征列
 * 3. 第 2 行包含中文注释
 */
function detectWaiMaoYaCSV(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const rows = parseCSV(text);
  
  if (rows.length < 3) return { format: 'unknown', reason: 'CSV 行数不足（至少需要 2 行表头 + 1 行数据）' };

  const headerRow0 = rows[0];
  const headerRow1 = rows[1] || [];
  
  // 检查第1行表头是否包含 WaiMaoYa 特有列
  const enHeaders = headerRow0.map(h => typeof h === 'string' ? h.trim() : '');
  const enLower = enHeaders.map(h => h.toLowerCase());

  // 必要条件: Handle 列 + Spu 列（第2列和第3列位置）
  const hasHandle = enLower[1] === 'handle';
  const hasSpu = enLower[2] === 'spu';
  const hasRequired = hasHandle && hasSpu;

  // 检查第2行是否含中文
  const cnHeaders = headerRow1.map(h => typeof h === 'string' ? h.trim() : '');
  const chineseCount = cnHeaders.filter(h => /[\u4e00-\u9fa5]/.test(h)).length;
  const hasChineseSecondRow = chineseCount >= 5;

  // 强特征打分
  let strongHits = 0;
  for (const s of WAI_MAO_YA_SIGNATURES.strong) {
    if (enLower.some(h => h.includes(s))) strongHits++;
  }

  const match = hasRequired && (strongHits >= 3 || hasChineseSecondRow);

  if (match) {
    return {
      format: 'waimaoya',
      confidence: Math.min(100, 50 + strongHits * 8 + (hasChineseSecondRow ? 20 : 0)),
      strongHits,
      hasChineseSecondRow,
      columnCount: enHeaders.length,
      headers: enHeaders.slice(0, 40)  // 只展示前40列
    };
  }

  // 如果不是 WaiMaoYa 格式，尝试 Shopify 检测
  try {
    const { detectCSV } = require('./detect-shopify-csv');
    return detectCSV(filePath);
  } catch (e) {
    return { format: 'unknown', reason: '无法识别表格格式' };
  }
}

// ── 分析 WaiMaoYa 表格结构 ──
function analyzeWaiMaoYaCSV(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const rows = parseCSV(text);
  
  const dataStart = 2; // 跳过 2 行表头
  
  // 按 Handle 分组统计
  const handleMap = {};
  const handleOrder = [];
  
  for (let i = dataStart; i < rows.length; i++) {
    const row = rows[i];
    const handle = (row[1] || '').trim();  // 第2列 = Handle
    if (!handle) continue;
    
    if (!handleMap[handle]) {
      handleMap[handle] = { totalRows: 0, variantRows: 0, imageRows: 0, hasProductId: false };
      handleOrder.push(handle);
    }
    
    const info = handleMap[handle];
    info.totalRows++;
    
    // 检查是否有 Product ID
    const productId = (row[0] || '').trim();
    if (productId) info.hasProductId = true;
    
    // 区分变体行和图片行
    const imageSrc = (row[18] || '').trim();
    const o1v = (row[30] || '').trim();
    
    if (imageSrc && !o1v) {
      info.imageRows++;
    } else {
      info.variantRows++;
    }
  }
  
  const updateProducts = Object.entries(handleMap).filter(([, info]) => info.hasProductId).length;
  const createProducts = handleOrder.length - updateProducts;
  
  return {
    totalProducts: handleOrder.length,
    updateProducts,
    createProducts,
    totalDataRows: rows.length - dataStart,
    handleMap,
    handleOrder,
    dataStart
  };
}

// ── 数据校验 ──
// 校验规则（对齐 PHP getFormatCsvArr 逻辑）:
// 1. Handle 必填
// 2. Title 必填
// 3. 变体行 Option1 Name + Value 不为空 → Variant Price 必须 > 0
// 4. 图片行 Image Src 有值 → Position 必须按顺序递增
// 5. Status: 1 上架/2 下架

function validateWaiMaoYaCSV(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const rows = parseCSV(text);
  
  if (rows.length < 3) return { ok: false, totalIssues: 1, details: [{ handle: 'N/A', title: 'N/A', issues: [{ field: 'CSV', problem: '行数不足' }] }] };

  const productMap = {};
  const productOrder = [];
  
  for (let i = 2; i < rows.length; i++) {
    const row = rows[i];
    const handle = (row[1] || '').trim();
    if (!handle) continue;
    const rowNum = i + 1;
    if (!productMap[handle]) { productMap[handle] = []; productOrder.push(handle); }
    productMap[handle].push({ rowNum, row });
  }

  const productIssues = [];
  const warnings = [];

  for (const handle of productOrder) {
    const prodRows = productMap[handle];
    const issues = [];

    // 1. Title 必填（取首行的 title）
    const firstRow = prodRows[0];
    const title = (firstRow.row[3] || '').trim();
    if (!title) {
      issues.push({ row: firstRow.rowNum, field: 'Title (列4)', problem: '必填字段为空' });
    }

    // 2. Variant Type 校验
    const vType = (firstRow.row[12] || '').trim();

    // 3. 变体行: 价格 + 库存 + 重量校验
    for (const { rowNum, row } of prodRows) {
      const imgSrc = (row[18] || '').trim();
      const o1v = (row[30] || '').trim();
      
      // 图片行跳过
      if (imgSrc && !o1v) continue;

      // Variant Price 必填
      const price = (row[21] || '').trim();
      const priceNum = parseFloat(price);
      if (!price || isNaN(priceNum) || priceNum <= 0) {
        issues.push({ row: rowNum, field: 'Variant Price (列22)', problem: !price ? '为空' : `必须 > 0，当前: ${price}` });
      }

      // Variant Qty (可选但有就校验)
      const qty = (row[27] || '').trim();
      if (qty && (isNaN(parseInt(qty)) || parseInt(qty) < 0)) {
        issues.push({ row: rowNum, field: 'Variant Qty (列28)', problem: `无效值: "${qty}"` });
      }

      // Variant Weight + Weight Unit 组合校验
      const weight = (row[35] || '').trim();
      const weightUnit = (row[36] || '').trim();
      if ((weight && !weightUnit) || (!weight && weightUnit)) {
        issues.push({ row: rowNum, field: 'Variant Weight / Weight Unit', problem: '重量和单位必须同时填写或同时为空' });
      }
    }

    // 4. 图片 Position 校验
    let expectedPos = 0;
    for (const { rowNum, row } of prodRows) {
      const imgSrc = (row[18] || '').trim();
      const imgPos = (row[19] || '').trim();
      
      if (imgSrc) {
        expectedPos++;
        if (String(expectedPos) !== imgPos) {
          issues.push({
            row: rowNum,
            field: 'Image Position (列20)',
            problem: `应为 ${expectedPos}，实际为 "${imgPos || '(空)'}"`
          });
        }
      } else if (imgPos && imgPos !== '') {
        issues.push({ row: rowNum, field: 'Image Position (列20)', problem: `无图片但 Position 有值 ("${imgPos}")` });
      }
    }

    // 5. Status 校验
    for (const { rowNum, row } of prodRows) {
      const status = (row[10] || '').trim();
      if (status && status !== '1' && status !== '2') {
        warnings.push({ row: rowNum, field: 'Status (列11)', problem: `应为 1(上架)或2(下架)，实际为 "${status}"` });
      }
    }

    if (issues.length > 0) {
      productIssues.push({ handle, title: title || '(empty)', totalRows: prodRows.length, issues });
    }
  }

  const totalIssues = productIssues.reduce((s, p) => s + p.issues.length, 0);

  return {
    ok: totalIssues === 0,
    totalIssues,
    affectedProducts: productIssues.length,
    warnings: warnings.length > 0 ? warnings : [],
    details: productIssues,
    sample: (() => {
      // 取前 3 个有效商品的首行数据
      const samples = [];
      for (const handle of productOrder.slice(0, 3)) {
        const rows = productMap[handle];
        if (rows.length > 0) {
          const row = rows[0].row;
          const obj = {};
          COLUMNS.forEach(col => {
            if (row[col.idx]) obj[col.key] = (row[col.idx] || '').substring(0, 60);
          });
          samples.push(obj);
        }
      }
      return samples;
    })()
  };
}

// ── 统一入口：同时检测 WaiMaoYa + Shopify ──
function detectFormat(filePath) {
  const waimaoya = detectWaiMaoYaCSV(filePath);
  if (waimaoya.format === 'waimaoya') {
    const analysis = analyzeWaiMaoYaCSV(filePath);
    const validation = validateWaiMaoYaCSV(filePath);
    return { format: 'waimaoya', confidence: waimaoya.confidence, analysis, validation };
  }

  // 不是 WaiMaoYa 格式，返回已有的结果（已在 detectWaiMaoYaCSV 中 fallback 到 Shopify）
  return waimaoya;
}

// ── CLI ──
if (require.main === module) {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('用法: node scripts/product-csv-import/detect-waimaoya-csv.js <CSV文件路径>');
    process.exit(1);
  }
  const result = detectFormat(filePath);
  console.log(JSON.stringify(result, null, 2));
}

module.exports = { detectFormat, detectWaiMaoYaCSV, analyzeWaiMaoYaCSV, validateWaiMaoYaCSV, parseCSV, COLUMNS };
