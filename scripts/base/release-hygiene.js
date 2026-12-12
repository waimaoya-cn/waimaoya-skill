'use strict';
// Distribution-only scan. Diagnostics never include matched values or source lines.
const fs = require('fs');
const path = require('path');
const { collect } = require('./distribution-files');
function placeholder(value) {
  return /^(?:YOUR_[A-Z0-9_]+|<[^>]+>|\{[^}]+\}|\*+|x+|example|fixture(?:[-_].*)?|test(?:[-_].*)?)$/i.test(value);
}
function scanText(rel, text) {
  const findings = [];
  const add = (line, rule) => findings.push({ file: rel, line, rule });
  const pathFixture = rel === 'scripts/base/portability-tests.js';
  text.split(/\r?\n/).forEach((line, i) => {
    if (/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/.test(line)) add(i + 1, 'private-key');
    if (/\b(?:sk-[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16}|eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\b/.test(line)) add(i + 1, 'credential-format');
    const assignment = /(?<![\w-])["']?\b(?:api_?key|access_?token|skill-access-token|token|password|access_key_secret|secret_key|client_secret|secret_id)["']?\s*[:=]\s*["']([^"'\r\n]+)["']/gi;
    for (const match of line.matchAll(assignment)) {
      const value = match[1];
      if (value.length >= 8 && /^[A-Za-z0-9+/_=.*-]+$/.test(value) && !placeholder(value) && !value.includes('*')) add(i + 1, 'literal-credential');
    }
    if (/\bBearer\s+[A-Za-z0-9._-]{20,}/.test(line) && !/Bearer\s+YOUR_[A-Z_]+/.test(line)) add(i + 1, 'literal-bearer');
    if (/https?:\/\/[^\s/"'<>:@]+:[^\s/"'<>@]+@/.test(line)) add(i + 1, 'url-credentials');
    if (!pathFixture && /(?:\b[A-Za-z]:[\\/]|(?:^|[\s"'`(])\/(?:Users|home)\/[^\s/]+\/)/.test(line)) add(i + 1, 'personal-machine-path');
    if (/\]\((?:[A-Za-z]:[\\/]|file:\/\/)/.test(line)) add(i + 1, 'absolute-local-link');
  });
  return findings;
}
function audit(root) {
  const files = collect(root), findings = [];
  for (const file of files) {
    const bytes = fs.readFileSync(file.full);
    if (!bytes.includes(0)) findings.push(...scanText(file.rel, bytes.toString('utf8')));
  }
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'config/image-ai-config.json'), 'utf8'));
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (/^(?:apiKeys?|api_key|token|password|secret|secret_key|access_key_secret)$/i.test(key) && child && (typeof child !== 'object' || Object.keys(child).length)) findings.push({file:'config/image-ai-config.json',line:0,rule:'catalog-credential'});
      visit(child);
    }
  }
  visit(catalog);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  for (const group of ['dependencies', 'optionalDependencies', 'devDependencies']) for (const value of Object.values(pkg[group] || {})) {
    if (/^(?:file:|link:|[A-Za-z]:[\\/]|\/|\.\.?[\\/])/.test(value)) findings.push({file:'package.json',line:0,rule:'local-package-dependency'});
  }
  const lockFile = path.join(root, 'package-lock.json');
  if (fs.existsSync(lockFile)) {
    const lock = JSON.parse(fs.readFileSync(lockFile, 'utf8'));
    for (const entry of Object.values(lock.packages || {})) if (entry.link || /^(?:file:|link:|[A-Za-z]:[\\/]|\/|\.\.?[\\/])/.test(entry.resolved || '')) findings.push({file:'package-lock.json',line:0,rule:'local-lock-dependency'});
  }
  return {ok:findings.length === 0, checkedFiles:files.length, findings};
}
module.exports = { scanText, audit };
if (require.main === module) {
  try { const result = audit(path.resolve(__dirname, '../..')); console.log(JSON.stringify(result, null, 2)); if (!result.ok) process.exitCode = 1; }
  catch (_) { console.error('Release hygiene scan failed; inspect package structure without printing credentials.'); process.exitCode = 1; }
}
