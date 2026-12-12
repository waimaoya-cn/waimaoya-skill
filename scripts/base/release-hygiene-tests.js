'use strict';
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const {scanText, audit} = require('./release-hygiene');
const {collect} = require('./distribution-files');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'waimaoya-release-hygiene-'));
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS '+name); }
const secret = 'sk' + '-' + 'Ab9'.repeat(15);
test('credential scans cover docs and do not echo values', () => {
  const result = scanText('docs/example.md', 'Bearer '+secret);
  assert(result.length); assert(!JSON.stringify(result).includes(secret));
});
test('generic credential assignment rejected; placeholders allowed', () => {
  assert(scanText('config/custom.json', JSON.stringify({apiKey:'Abc123'.repeat(5)})).length);
  assert.equal(scanText('docs/example.md', JSON.stringify({apiKey:'YOUR_API_KEY'})).length, 0);
  assert.equal(scanText('docs/index.json', JSON.stringify({'update-password':'shop-console'})).length, 0);
});
test('private key and personal machine path rejected', () => {
  assert(scanText('docs/example.md', '-----BEGIN '+'PRIVATE KEY-----').length);
  assert(scanText('scripts/example.js', JSON.stringify(['C:', 'Users', 'developer', 'project', 'data.json'].join('/'))).length);
  assert(scanText('docs/example.md', '[file]('+'file:'+'///private/input)').length);
});
test('sensitive files in allowed directories block collection', () => {
  fs.mkdirSync(path.join(scratch,'config'));
  const file = path.join(scratch,'config','.env'); fs.writeFileSync(file,'fixture');
  assert.throws(() => collect(scratch), /Sensitive file/); fs.unlinkSync(file);
});
fs.writeFileSync(path.join(scratch,'config','image-ai-config.json'),'{}');
test('local package dependencies rejected', () => {
  fs.writeFileSync(path.join(scratch,'package.json'),JSON.stringify({dependencies:{sample:'file:../outside'}}));
  assert(audit(scratch).findings.some(x=>x.rule==='local-package-dependency'));
  fs.writeFileSync(path.join(scratch,'package.json'),'{}');
});
test('provider catalog cannot carry even a short key', () => {
  fs.writeFileSync(path.join(scratch,'config','image-ai-config.json'),JSON.stringify({providers:{sample:{apiKey:'bad'}}}));
  assert(audit(scratch).findings.some(x=>x.rule==='catalog-credential'));
});
test('embedded URL authentication and local lockfile dependencies rejected', () => {
  assert(scanText('docs/example.md', ['https://', 'user', ':', 'pass', '@', 'example.org'].join('')).length);
  fs.writeFileSync(path.join(scratch,'package-lock.json'), JSON.stringify({packages:{sample:{resolved:'file:../outside'}}}));
  assert(audit(scratch).findings.some(x=>x.rule==='local-lock-dependency'));
});
console.log(JSON.stringify({ok:true,passed,scratch}));
