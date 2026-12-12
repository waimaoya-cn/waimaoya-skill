/* eslint-disable */
/**
 * 模版文件统一读写（防包装对象事故）
 * get-file-content 返回包装结构 { file_content: { content: "<纯JSON字符串>" } }；
 * save-file-content 的 file_content 只接受纯 JSON 字符串。
 * 本工具统一：读取自动解包为纯 JSON 字符串，写入自动回读验证 sections 数量一致。
 * 用法：
 *   const tf = require('./theme-file');
 *   const content = await tf.read(1087, 'templates', 'home.json');   // 纯 JSON 字符串
 *   await tf.write(1087, 'templates', 'home.json', content);          // 保存 + 回读验证
 */
const path = require('path');
const api = require(path.join(__dirname, '..', 'base', 'api-client'));

/**
 * 读取模版文件，返回纯 JSON 字符串（自动解包 file_content 包装）
 */
async function read(themeId, dirName, fileName) {
  const r = await api.post('/api/skill/theme-liquid/get-file-content', { theme_id: themeId, dir_name: dirName, file_name: fileName });
  if (r.code !== 200) throw new Error("get-file-content failed: " + r.message);
  const d = r.data || {};
  const content = d.file_content && typeof d.file_content.content === 'string' ? d.file_content.content : (typeof d === 'string' ? d : JSON.stringify(d));
  // 防御：若仍被包装（历史坏数据），尝试再解一层
  try {
    const obj = JSON.parse(content);
    if (obj && obj.file_content && typeof obj.file_content.content === 'string') return obj.file_content.content;
  } catch (_) {}
  return content;
}

/**
 * 校验字符串是否为含 sections/order/settings 的纯 JSON 对象
 */
function isValidThemeJson(content) {
  try {
    const p = JSON.parse(content);
    if (!p || typeof p !== 'object' || p.file_content) return false;
    return true;
  } catch (_) { return false; }
}

/**
 * 保存模版文件（纯 JSON 字符串），保存后回读验证 sections 数量一致
 */
async function write(themeId, dirName, fileName, content) {
  if (!isValidThemeJson(content)) throw new Error('file_content 必须是纯 JSON 字符串（禁止传 get-file-content 的包装对象）');
  const r = await api.post('/api/skill/theme-liquid/save-file-content', { theme_id: themeId, dir_name: dirName, file_name: fileName, file_content: content });
  if (r.code !== 200) throw new Error("save-file-content failed: " + r.message);
  // 回读验证
  const back = await read(themeId, dirName, fileName);
  const before = safeSections(content);
  const after = safeSections(back);
  if (before !== after) throw new Error("回读验证失败: sections 数量 " + before + " -> " + after + "（" + dirName + "/" + fileName + "）");
  return true;
}

function safeSections(content) {
  try {
    const p = JSON.parse(content);
    if (p.sections) return Object.keys(p.sections).length;
    if (p.order) return p.order.length;
    return -1;
  } catch (_) { return -2; }
}

/**
 * 复制生成新的 template 页面文件（v6.36，add-template-file API）
 * 以 templates 目录下已有文件（如 collection.json）为模板复制生成新布局文件，
 * 生成文件名为 {页面类型}.{targetName}.json（如 collection + backpacks → collection.backpacks.json）。
 * @param {number|string} themeId 店铺模板 ID
 * @param {string} sourceFileName 源模板文件名（不带 .json，如 collection / collection.grid-2-columns）
 * @param {string} targetName 新模板文件名（不带 .json、不带页面类型前缀，如 backpacks）
 */
async function addTemplateFile(themeId, sourceFileName, targetName) {
  const r = await api.post('/api/skill/theme-liquid/add-template-file', {
    theme_id: themeId,
    source_file_name: sourceFileName,
    target_name: targetName,
  });
  if (r.code !== 200) throw new Error('add-template-file failed: ' + r.message);
  return r;
}

module.exports = { read, write, addTemplateFile, isValidThemeJson };
