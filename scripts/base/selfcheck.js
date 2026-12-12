require('./legacy-compat').importLegacyEnvironment();
/**
 * selfcheck.js — Skill 全链路自检
 *
 * 用法: node scripts/base/selfcheck.js   （或 npm run check）
 * 检查项: schema JSON 合法性 / JS 语法 / SKILL.md 死链 / 根目录洁净度 / 意图 id 有效性 / api-doc 可运行 / 依赖环境
 * 退出码: 0=全部通过，1=存在问题
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', '..');
const checks = [];
const ok = (name, detail) => checks.push({ name, ok: true, detail: detail || 'ok' });
const bad = (name, detail) => checks.push({ name, ok: false, detail: detail || 'failed' });

// 1) schema JSON 合法性 + API 计数
try {
  let total = 0, files = 0;
  for (const f of fs.readdirSync(path.join(ROOT, 'docs', 'schemas')).filter((x) => x.endsWith('.json'))) {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'schemas', f), 'utf8'));
    total += (j.apis || []).filter((a) => a.path && a.path.startsWith('/api/')).length;
    files++;
  }
  ok('schema', files + ' files / ' + total + ' APIs');
} catch (e) { bad('schema', e.message); }

// 2) JS 语法
try {
  const files = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.js')) files.push(p);
    }
  })(path.join(ROOT, 'scripts'));
  let badJs = 0;
  for (const f of files) {
    try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe', timeout: 20000, windowsHide: true }); }
    catch (_) { badJs++; }
  }
  if (badJs) bad('js-syntax', badJs + ' files failed (of ' + files.length + ')');
  else ok('js-syntax', files.length + ' files');
} catch (e) { bad('js-syntax', e.message); }

// 3) 全部 Markdown 本地链接（兼容历史“以 Skill 根为基准”的链接，但明确告警）
try {
  const markdown = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['temp', 'memory', 'node_modules'].includes(entry.name)) continue;
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.name.toLowerCase().endsWith('.md')) markdown.push(file);
    }
  })(ROOT);
  const missing = [];
  const rootFallback = [];
  let count = 0;
  for (const file of markdown) {
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      let target = match[1].trim().replace(/^<|>$/g, '').split('#')[0].split('?')[0];
      if (!target || /^(?:https?:|mailto:|data:|#)/i.test(target) || /^url$/i.test(target) || /[{}<>]/.test(target)) continue;
      target = decodeURIComponent(target);
      count++;
      const local = path.resolve(path.dirname(file), target);
      const rooted = path.resolve(ROOT, target.replace(/^[/\\]+/, ''));
      if (fs.existsSync(local)) continue;
      if (fs.existsSync(rooted)) rootFallback.push(path.relative(ROOT, file).replace(/\\/g, '/') + ' -> ' + target);
      else missing.push(path.relative(ROOT, file).replace(/\\/g, '/') + ' -> ' + target);
    }
  }
  if (missing.length) bad('links', `${missing.length}/${count} missing: ` + missing.slice(0, 20).join(' | '));
  else if (rootFallback.length) bad('links', `${rootFallback.length}/${count} non-portable Skill-root fallback links: ` + rootFallback.slice(0, 20).join(' | '));
  else ok('links', `${count} portable local links`);
} catch (e) { bad('links', e.message); }

// 3.5) Skill 根目录洁净度：运行时产物必须位于 Skill 外的 temp
try {
  const allowedDirs = new Set([
    'agents', 'assets', 'changelog', 'config', 'docs', 'memory', 'node_modules',
    'prompts', 'references', 'scripts', 'temp'
  ]);
  const allowedFiles = new Set([
    'SKILL.md', 'INSTALL.md', 'package.json', 'package-lock.json',
    'LICENSE', 'LICENSE.md', 'README.md', 'CHANGELOG.md', '.gitignore'
  ]);
  const unexpected = fs.readdirSync(ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() ? !allowedDirs.has(entry.name) : !allowedFiles.has(entry.name))
    .map((entry) => entry.name);
  if (unexpected.length) {
    bad('root-cleanliness', '根目录存在非 Skill 文件/目录（运行产物应写入 Skill 外的运行时 temp）: ' + unexpected.join(', '));
  } else {
    ok('root-cleanliness', 'no unexpected root entries');
  }
} catch (e) { bad('root-cleanliness', e.message); }

// 3.55) Skill manifest 唯一性 + 禁止 scripts/**/temp
try {
  const nestedSkills = [];
  const nestedTemps = [];
  (function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      const rel = path.relative(ROOT, p).replace(/\\/g, '/');
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules') continue;
        if (entry.name.toLowerCase() === 'temp' && rel !== 'temp' && !rel.startsWith('temp/')) nestedTemps.push(rel);
        walk(p);
      } else if (entry.name.toLowerCase() === 'skill.md' && rel !== 'SKILL.md') nestedSkills.push(rel);
    }
  })(ROOT);
  if (nestedSkills.length || nestedTemps.length) {
    bad('distribution-boundary', [
      nestedSkills.length ? 'nested SKILL.md: ' + nestedSkills.join(', ') : '',
      nestedTemps.length ? 'nested temp: ' + nestedTemps.join(', ') : '',
    ].filter(Boolean).join(' | '));
  } else ok('distribution-boundary', 'single SKILL.md / no nested temp');
} catch (e) { bad('distribution-boundary', e.message); }

// 3.6) 临时路径静态检查：默认输出不得依赖调用者当前工作目录
try {
  const violations = [];
  const patterns = [
    /path\.join\(\s*process\.cwd\(\)\s*,\s*['"]temp['"]/,
    /\b(?:writeFileSync|appendFileSync|mkdirSync|createWriteStream|copyFileSync|renameSync)\(\s*['"]temp[\\/]/,
    /path\.(?:join|resolve)\(\s*['"]temp['"]/,
    /\bout\s*:\s*['"`]temp[\\/]/,
    /^\s*(?:const|let|var)\s+\w+\s*=\s*['"`]temp[\\/]/
  ];
  (function walk(d) {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (entry.name.endsWith('.js') && p !== __filename) {
        const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
        lines.forEach((line, index) => {
          if (patterns.some((pattern) => pattern.test(line))) {
            violations.push(path.relative(ROOT, p) + ':' + (index + 1));
          }
        });
      }
    }
  })(path.join(ROOT, 'scripts'));
  if (violations.length) {
    bad('temp-paths', '发现未锚定到 运行时 temp 的默认输出: ' + violations.slice(0, 20).join(', '));
  } else {
    ok('temp-paths', 'all default temp outputs are anchored');
  }
} catch (e) { bad('temp-paths', e.message); }

// 3.7) 正式文本不得包含 Unicode replacement character（通常表示历史乱码）
try {
  const damaged = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['temp', 'memory', 'node_modules'].includes(entry.name)) continue;
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (/\.(?:js|json|md|py|css|html|txt)$/i.test(entry.name) && fs.readFileSync(file, 'utf8').includes('\uFFFD')) damaged.push(path.relative(ROOT, file).replace(/\\/g, '/'));
    }
  })(ROOT);
  if (damaged.length) bad('encoding', `Unicode replacement character in ${damaged.length} files: ${damaged.slice(0, 20).join(', ')}`);
  else ok('encoding', 'no Unicode replacement characters');
} catch (e) { bad('encoding', e.message); }

// 3.8) 禁止恢复 shell 字符串执行；所有 schema 高风险接口必须由统一策略识别
try {
  const shellFiles = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (entry.name.endsWith('.js')) {
        const source = fs.readFileSync(file, 'utf8');
        if (/\{[^}]*\b(?:exec|execSync)\b[^}]*\}\s*=\s*require\(['"]child_process['"]\)/.test(source) || /require\(['"]child_process['"]\)\.execSync\b/.test(source)) shellFiles.push(path.relative(ROOT, file).replace(/\\/g, '/'));
      }
    }
  })(path.join(ROOT, 'scripts'));
  if (shellFiles.length) bad('shell-safety', 'shell command execution found: ' + shellFiles.join(', '));
  else ok('shell-safety', 'shell-free child process execution');
  const policy = require('./operation-policy');
  const missed = [];
  let danger = 0;
  for (const [key, api] of policy.loadRegistry()) {
    if (api.danger === true || api.need_permit === true) {
      danger++;
      const split = key.indexOf(' ');
      if (!policy.classify(key.slice(0, split), key.slice(split + 1)).destructive) missed.push(key);
    }
  }
  if (missed.length) bad('risk-policy', `${missed.length}/${danger} schema danger APIs unprotected`);
  else ok('risk-policy', `${danger}/${danger} schema danger APIs protected`);
} catch (e) { bad('risk-policy', e.message); }

// 4) 意图 id 有效性
try {
  const schemas = {};
  for (const f of fs.readdirSync(path.join(ROOT, 'docs', 'schemas')).filter((x) => x.endsWith('.json'))) {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'schemas', f), 'utf8'));
    schemas[j.module] = new Set((j.apis || []).filter((a) => a.path).map((a) => a.id));
  }
  const intent = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'api-intent.json'), 'utf8'));
  const invalid = [];
  for (const it of (intent.curated || [])) {
    const ids = schemas[it.module];
    const miss = (it.apis || []).filter((a) => !ids || !ids.has(a));
    if (miss.length) invalid.push((it.intents || ['?'])[0] + ':' + miss.join(','));
  }
  if (invalid.length) bad('intent', invalid.join(' | '));
  else ok('intent', (intent.curated || []).length + ' curated intents valid');
} catch (e) { bad('intent', e.message); }

// 5) api-doc 可运行
try {
  const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'proxy', 'api-doc.js')], { stdio: 'pipe', timeout: 20000, windowsHide: true }).toString();
  const j = JSON.parse(out);
  ok('api-doc', (j.modules || []).length + ' modules');
} catch (e) { bad('api-doc', e.message); }

// 6) 依赖环境
try {
  let py = null;
  for (const candidate of [process.env.PYTHON_BIN, process.env.WAI_MAO_YA_PYTHON, process.env.PYTHON, 'python3', 'python'].filter(Boolean)) {
    try { execFileSync(candidate, ['--version'], { stdio: 'pipe', timeout: 5000, windowsHide: true }); py = candidate; break; } catch (_) {}
  }
  const pil = py ? (() => { try { execFileSync(py, ['-c', 'import PIL'], { stdio: 'pipe', timeout: 10000, windowsHide: true }); return true; } catch (_) { return false; } })() : false;
  let resvg = false;
  try { require.resolve('@resvg/resvg-js'); resvg = true; } catch (_) {}
  const details = [`Node ${process.version}`, resvg ? 'resvg ready' : 'resvg missing', py && pil ? `${py}+Pillow ready` : 'Python/Pillow missing'];
  checks.push({ name: 'env', ok: true, warning: !resvg || !py || !pil, detail: details.join(' / ') });
} catch (e) { bad('env', e.message); }

// 7.5) 官方 API 文档覆盖率（coverage.json 基线）
try {
  const cov = require('./coverage-check');
  const r = cov.run();
  const schemaCount = fs.readdirSync(path.join(ROOT, 'docs', 'schemas')).filter((x) => x.endsWith('.json')).reduce((sum, file) => {
    const value = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'schemas', file), 'utf8'));
    return sum + (value.apis || []).filter((api) => api.path).length;
  }, 0);
  if (r.ok) {
    const uncovered = schemaCount - r.checked;
    checks.push({ name: 'coverage', ok: true, warning: uncovered > 0, detail: `${r.checked} baseline APIs / ${schemaCount} schema APIs / ${uncovered} not baselined` });
  }
  else bad('coverage', r.checked + ' apis, missing=' + r.issues.length + ' (' + r.issues.slice(0, 5).join(' | ') + ')');
} catch (e) { bad('coverage', e.message); }

// 7) theme schemas 一致性（schemas 与 JS 派生数据）
try {
  const bifs = require('../theme/block-image-fields');
  const sizes = require('../theme/image-sizes');
  const bss = require('../theme/block-settings-schema');
  const b2cCount = Object.keys(bifs.B2C_BLOCK_IMAGE_FIELDS).length;
  const b2bCount = Object.keys(bifs.B2B_BLOCK_IMAGE_FIELDS).length;
  const sizeSecs = Object.keys(sizes.B2C.section).length + Object.keys(sizes.B2C.block).length;
  const bssCount = Object.keys(bss.BLOCK_SETTINGS_SCHEMA).length;
  if (b2cCount < 30 || b2bCount < 30 || bssCount < 60) {
    bad('theme-schemas', `B2C blocks=${b2cCount} B2B blocks=${b2bCount} schema-sections=${bssCount}（数据异常，请重跑 extract-theme-schemas.js）`);
  } else {
    ok('theme-schemas', `B2C blocks=${b2cCount} B2B blocks=${b2bCount} sizes-sections=${sizeSecs} schema-sections=${bssCount}`);
  }
} catch (e) { bad('theme-schemas', e.message); }

// 7.7) 主题样例分层对象库完整性
try {
  const crypto = require('crypto');
  const store = require('../theme/sample-store');
  const index = store.loadIndex();
  const referenced = new Set(Object.values(index.base || {}));
  let templates = 0;
  let logicalFiles = 0;
  for (const [familyName, family] of Object.entries(index.families || {})) {
    for (const hashValue of Object.values(family.files || {})) referenced.add(hashValue);
    for (const [templateName, industry] of Object.entries(family.industries || {})) {
      templates++;
      const merged = { ...(index.base || {}), ...(family.files || {}), ...(industry.files || {}) };
      logicalFiles += Object.keys(merged).length;
      if (!merged['templates/home.json'] || !merged['config/settings_data.json']) throw new Error(`${familyName}/${templateName} 缺少核心文件`);
      for (const hashValue of Object.values(industry.files || {})) referenced.add(hashValue);
    }
  }
  for (const value of referenced) {
    const file = path.join(store.STORE_ROOT, 'objects', value.slice(0, 2), value + '.json');
    if (!fs.existsSync(file)) throw new Error('样例对象缺失: ' + value);
    const actual = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if (actual !== value) throw new Error('样例对象哈希不匹配: ' + value);
  }
  const declaredTemplates = Object.keys(index.families || {}).reduce((sum, familyName) => {
    const metaFile = path.join(store.STORE_ROOT, 'meta', familyName, 'sample_data.json');
    return sum + (fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')).length : 0);
  }, 0);
  if (templates !== index.stats.templates || logicalFiles !== index.stats.logicalFiles || (declaredTemplates && templates !== declaredTemplates)) {
    throw new Error(`样例统计异常: templates=${templates}/${index.stats.templates}/${declaredTemplates}, logicalFiles=${logicalFiles}/${index.stats.logicalFiles}`);
  }
  ok('theme-sample-store', `${templates} templates / ${logicalFiles} logical files / ${referenced.size} unique objects`);
} catch (e) { bad('theme-sample-store', e.message); }

// 8) 会话 temp 隔离
try {
  const script = 'const r=require('+JSON.stringify(path.join(__dirname,'runtime-context.js'))+');process.stdout.write(r.getTempRoot())';
  const probeRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'waimaoya-selfcheck-'));
  const envA = { ...process.env, WAI_MAO_YA_TEMP_DIR: probeRoot, WAI_MAO_YA_SESSION: 'selfcheck-a', CODEX_THREAD_ID: '' };
  const envB = { ...process.env, WAI_MAO_YA_TEMP_DIR: probeRoot, WAI_MAO_YA_SESSION: 'selfcheck-b', CODEX_THREAD_ID: '' };
  const a = execFileSync(process.execPath, ['-e', script], { cwd: ROOT, env: envA, encoding: 'utf8', windowsHide: true }).trim();
  const b = execFileSync(process.execPath, ['-e', script], { cwd: ROOT, env: envB, encoding: 'utf8', windowsHide: true }).trim();
  if (a === b || !path.resolve(a).startsWith(path.resolve(probeRoot)) || !path.resolve(b).startsWith(path.resolve(probeRoot))) bad('session-temp', `isolation failed: ${a} / ${b}`);
  else ok('session-temp', 'distinct roots; explicit temp override supported');
  fs.rmSync(probeRoot, { recursive: true, force: true });
} catch (e) { bad('session-temp', e.message); }

// 9) 发布边界检查
try {
  const output = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'base', 'release-check.js'), `--root=${ROOT}`], { encoding: 'utf8', timeout: 30000, windowsHide: true });
  const release = JSON.parse(output);
  if (release.ok) checks.push({ name: 'release-check', ok: true, warning: release.warnings.length > 0, detail: release.warnings.join(' | ') || 'distribution boundary clean' });
  else bad('release-check', release.errors.join(' | '));
} catch (e) { bad('release-check', String(e.stdout || e.message)); }

const allOk = checks.every((c) => c.ok);
console.log(JSON.stringify({ ok: allOk, checks }, null, 2));
if (!allOk) process.exit(1);
