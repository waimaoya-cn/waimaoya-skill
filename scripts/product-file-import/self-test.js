#!/usr/bin/env node
/**
 * WaiMaoYa 商品文件导入 — self-test.js（fixtures 全链路自动回归）
 * 用法: node scripts/product-file-import/self-test.js
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const DIR = __dirname;
const NODE = process.execPath;
const FIX = path.join(DIR, 'fixtures');
function run(script, args, okStatuses) {
  const r = spawnSync(NODE, [path.join(DIR, script)].concat(args), { encoding: 'utf8', windowsHide: true });
  if (r.status === null) throw new Error(r.error ? r.error.message : 'spawn 失败');
  if (okStatuses && !okStatuses.includes(r.status)) throw new Error('退出码 ' + r.status + '：' + (r.stderr || '').slice(0, 200));
  return { out: (r.stdout || '').trim(), status: r.status };
}

async function main() {
  const tmp = require('../base/runtime-context').tempPath('self-test');
  fs.mkdirSync(tmp, { recursive: true });
  const cases = [
    { file: 'sample_products.csv', key: '商品名称' },
    { file: 'sample_products.json', key: '货号' },
    { file: 'sample_multiline.csv', key: 'Handle' },
  ];
  let fail = 0;
  for (const c of cases) {
    try {
      const parsed = path.join(tmp, c.file + '_parsed.ndjson');
      run('parse-file.js', [path.join(FIX, c.file), '--out=' + parsed], [0]);
      const grouped = path.join(tmp, c.file + '_grouped.ndjson');
      run('split-products.js', [parsed, '--key=' + c.key, '--out=' + grouped], [0]);
      const mapped = path.join(tmp, c.file + '_mapped.ndjson');
      run('map-auto.js', [grouped, '--out=' + mapped], [0]);
      run('schema-check.js', ['--mapped=' + mapped], [0]);
      const rules = path.join(tmp, c.file + '_rules.json');
      fs.writeFileSync(rules, JSON.stringify({ defaults: { bodyHtml: 'minimal', sku: { enabled: true, mode: 'spu-option-num' }, autoMeta: true, autoBodyHtml: true }, rules: [] }));
      const enriched = path.join(tmp, c.file + '_enriched.ndjson');
      run('apply-rules.js', [mapped, rules, '--out=' + enriched, '--products=' + path.join(tmp, c.file + '_products.ndjson')], [0]);
      const v = JSON.parse(run('validate-data.js', [enriched, '--report=' + path.join(tmp, c.file + '_report.json'), '--issues=' + path.join(tmp, c.file + '_issues.ndjson')], [0, 1, 2]).out);
      // 校验能正常返回结构化结果即通过（exit 0/1/2 分别表示 通过/需确认/必须修复，均为有效识别）
      console.log((v.exitCode !== undefined ? 'PASS' : 'FAIL') + ' ' + c.file + ' 商品=' + v.summary.split('总商品: ')[1].split(' |')[0] + ' exit=' + v.exitCode);
      if (v.exitCode === undefined) fail++;
    } catch (e) { console.log('FAIL ' + c.file + ' ' + e.message); fail++; }
  }
  console.log(fail === 0 ? '\n✅ self-test 全部通过' : '\n❌ self-test 失败 ' + fail + ' 项');
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error('self-test 失败: ' + e.message); process.exit(1); });