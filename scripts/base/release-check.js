#!/usr/bin/env node
/** 发布阻断检查：验证公开分发边界，而不只检查“脚本能否运行”。 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(process.argv.find((x) => x.startsWith('--root='))?.slice(7) || path.join(__dirname, '..', '..'));
const errors = [];
const warnings = [];
try {
  for (const finding of require('./release-hygiene').audit(ROOT).findings) errors.push('Release hygiene: '+JSON.stringify(finding));
} catch (_) { errors.push('Release hygiene failed; inspect distribution structure'); }
try {
  const pkg=JSON.parse(fs.readFileSync(path.join(ROOT,'package.json'),'utf8'));
  const lock=JSON.parse(fs.readFileSync(path.join(ROOT,'package-lock.json'),'utf8'));
  const skill=fs.readFileSync(path.join(ROOT,'SKILL.md'),'utf8');
  if (!skill.includes('name: '+pkg.name) || !skill.includes('version: "'+pkg.version+'"') || lock.name!==pkg.name || lock.version!==pkg.version || lock.packages?.['']?.name!==pkg.name || lock.packages?.['']?.version!==pkg.version) errors.push('Skill/package/lock 版本标识不一致');
  const audit = require(path.join(ROOT,'scripts/base/api-contract-audit.js')).audit();
  for (const error of audit.errors) errors.push('API contract: '+JSON.stringify(error));
} catch(e) { errors.push('API/version audit: '+e.message); }
try { require('./distribution-files').collect(ROOT); } catch(e) { errors.push(e.message); }

function walk(dir, visitor) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    if (entry.isDirectory() && !rel.includes('/') && ['temp', 'memory', 'node_modules'].includes(rel)) continue;
    visitor(file, entry);
    if (entry.isDirectory() && entry.name !== 'node_modules') walk(file, visitor);
  }
}

const nestedSkill = [];
const nestedTemp = [];
walk(ROOT, (file, entry) => {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  if (entry.isFile() && entry.name.toLowerCase() === 'skill.md' && rel !== 'SKILL.md') nestedSkill.push(rel);
  if (entry.isDirectory() && entry.name.toLowerCase() === 'temp' && rel !== 'temp' && !rel.startsWith('temp/')) nestedTemp.push(rel);
});
if (nestedSkill.length) errors.push(`根目录之外存在 SKILL.md: ${nestedSkill.join(', ')}`);
if (nestedTemp.length) errors.push(`存在嵌套 temp 目录: ${nestedTemp.join(', ')}`);
if (fs.existsSync(path.join(ROOT, 'docs', 'theme', 'samples'))) errors.push('存在未压缩的 docs/theme/samples 工作副本；请先重建 sample-store');

const formalFiles = [];
for (const name of fs.readdirSync(ROOT)) {
  if (['temp', 'memory', 'node_modules'].includes(name)) continue;
  const full = path.join(ROOT, name);
  if (fs.lstatSync(full).isSymbolicLink()) { errors.push('Symlink in distribution root: '+name); continue; }
  if (fs.statSync(full).isDirectory()) walk(full, (file, entry) => { if (entry.isFile()) formalFiles.push(file); });
  else formalFiles.push(full);
}

const contaminants = formalFiles
  .map((file) => path.relative(ROOT, file).replace(/\\/g, '/'))
  .filter((rel) => /(?:^|\/)(?:[^/]*\.bak(?:\.|$)|[^/]*debug[^/]*\.js$)/i.test(rel));
if (contaminants.length) errors.push(`正式目录含备份/调试文件: ${contaminants.join(', ')}`);

const damagedText = formalFiles
  .filter((file) => /\.(?:js|json|md|py|css|html|txt)$/i.test(file))
  .filter((file) => fs.readFileSync(file, 'utf8').includes('\uFFFD'))
  .map((file) => path.relative(ROOT, file).replace(/\\/g, '/'));
if (damagedText.length) errors.push(`正式文件包含 Unicode replacement character: ${damagedText.join(', ')}`);

const shellExec = formalFiles
  .filter((file) => file.endsWith('.js'))
  .filter((file) => {
    const source = fs.readFileSync(file, 'utf8');
    return /\{[^}]*\b(?:exec|execSync)\b[^}]*\}\s*=\s*require\(['"]child_process['"]\)/.test(source) || /require\(['"]child_process['"]\)\.execSync\b/.test(source);
  })
  .map((file) => path.relative(ROOT, file).replace(/\\/g, '/'));
if (shellExec.length) errors.push(`正式脚本仍使用 shell 字符串执行: ${shellExec.join(', ')}`);

const secretLogs = [];
for (const file of formalFiles.filter((x) => x.endsWith('.js'))) {
  const text = fs.readFileSync(file, 'utf8');
  if (/token\.substring\s*\(|token\.slice\s*\(\s*0\s*,/i.test(text)) {
    secretLogs.push(path.relative(ROOT, file).replace(/\\/g, '/'));
  }
}
if (secretLogs.length) errors.push(`仍有 Token 前缀回显: ${secretLogs.join(', ')}`);

try {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  for (const key of ['name', 'version', 'engines']) if (!pkg[key]) errors.push(`package.json 缺少 ${key}`);
  const skill = fs.readFileSync(path.join(ROOT, 'SKILL.md'), 'utf8');
  const skillVersion = skill.match(/^\s*version:\s*["']?([^"'\s]+)["']?\s*$/m)?.[1];
  const skillName=skill.match(/^name:\s*([^\s]+)\s*$/m)?.[1];
  if(skillName!==pkg.name)errors.push('SKILL.md name differs from package.json');
  if (skillVersion !== pkg.version) errors.push(`SKILL.md metadata.version (${skillVersion || 'missing'}) 与 package.json (${pkg.version}) 不一致`);
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));
  if(lock.name!==pkg.name||lock.packages?.['']?.name!==pkg.name)errors.push('package-lock.json name differs from package.json');
  if (lock.version !== pkg.version || lock.packages?.['']?.version !== pkg.version) errors.push('package-lock.json 版本与 package.json 不一致');
} catch (error) { errors.push(`package.json 无效: ${error.message}`); }

try {
  const activeDocs = [
    'SKILL.md', 'INSTALL.md', 'docs/llms.md', 'docs/workflows/site-builder/custom-pages.md', 'docs/workflows/site-builder/gmc-readiness.md', 'docs/workflows/site-builder/buyer-questions.md', 'docs/workflows/site-builder/page-plan-contract.md', 'docs/theme.md', 'docs/theme/rules.md',
    'docs/workflows/site-builder/acceptance.md', 'docs/workflows/geo/research.md',
    'docs/workflows/geo/rules.md', 'docs/image-gen.md', 'prompts/local-images.md',
  ];
  const compatibilityRules = [
    [/macOS\/Linux[^\n]*(?:使用|要求)\s*`?pwsh\b/i, 'macOS/Linux 强依赖 pwsh'],
    [/config\.js\s+save\b/, '已移除的图片配置命令 config.js save'],
  ];
  for (const rel of activeDocs) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const [pattern, reason] of compatibilityRules) if (pattern.test(content)) errors.push(`${rel}: ${reason}`);
  }
} catch (error) { errors.push(`跨 Agent 文档检查失败: ${error.message}`); }

try {
  const schemas = new Set();
  for (const file of fs.readdirSync(path.join(ROOT, 'docs', 'schemas')).filter((x) => x.endsWith('.json'))) {
    const value = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'schemas', file), 'utf8'));
    for (const api of value.apis || []) if (api.path) schemas.add(api.path);
  }
  const coverage = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'coverage.json'), 'utf8'));
  const baseline = new Set(Object.keys(coverage.apis || {}));
  const uncovered = [...schemas].filter((api) => !baseline.has(api));
  if (uncovered.length) errors.push(`${uncovered.length} 个 schema API 尚未进入 coverage 基线`);
} catch (error) { errors.push(`API coverage 检查失败: ${error.message}`); }

const result = { ok: errors.length === 0, root: ROOT, errors, warnings, checkedFiles: formalFiles.length };
// Validate the actual ZIP whitelist, not files merely present in the developer installation.
try {
  const files = require('./distribution-files').collect(ROOT);
  const names = new Set(files.map(file => file.rel));
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const builtins = new Set(require('module').builtinModules);
  for (const file of files.filter(f => f.rel.endsWith('.js'))) {
    const source = fs.readFileSync(file.full, 'utf8');
    for (const match of source.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)) {
      const value = match[1];
      if (value.startsWith('.')) {
        const target = path.posix.normalize(path.posix.join(path.posix.dirname(file.rel), value));
        if (![target, target + '.js', target + '.json', target + '/index.js'].some(p => names.has(p))) errors.push(`${file.rel}: ZIP 缺少依赖 ${value}`);
      } else if (!builtins.has(value) && !value.startsWith('node:')) {
        const name = value.startsWith('@') ? value.split('/').slice(0, 2).join('/') : value.split('/')[0];
        if (!pkg.dependencies?.[name] && !pkg.optionalDependencies?.[name]) errors.push(`${file.rel}: 未声明依赖 ${name}`);
      }
    }
    for (const line of source.split(/\r?\n/)) {
      if (/^\s*(?:const|let)\s+\w+\s*=\s*getArg\([^\n]*['"]temp\//.test(line)) errors.push(`${file.rel}: 默认 temp 参数未经过运行时路径解析`);
    }
  }
} catch (error) { errors.push('发布依赖检查失败: ' + error.message); }
result.ok = errors.length === 0;
console.log(JSON.stringify(result, null, 2));
if (!result.ok) process.exit(1);

module.exports = { ROOT };
