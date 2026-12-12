/* Maintainer-only: host AI image descriptions for bundled installation docs. */
'use strict';
require('../base/legacy-compat').importLegacyEnvironment();

const fs = require('fs');
const path = require('path');

const SKILL_ROOT=path.join(__dirname,'..','..');
const runtime=require('../base/runtime-context'),vision=require('../theme/describe-local-images');
if(process.argv.includes('--help')){console.log('Maintainer-only: WAI_MAO_YA_DOC_SRC=<docs> node enrich-install-images2.js [--results=<host-ai.json> --apply]');process.exit(0);}
// 待处理文档目录：WAI_MAO_YA_DOC_SRC 显式指定（不再依赖本机路径）
const d = process.env.WAI_MAO_YA_DOC_SRC || '';
if (!d) { console.error('请设置 WAI_MAO_YA_DOC_SRC=<文档目录>（包含待识图 md 文件）'); process.exit(1); }
const files = ['waimaoya-install.md', 'waimaoya-install-env.md', 'waimaoya-install-env-config.md', 'waimaoya-shop-helper-bt.md', 'waimaoya-install-system-install.md', 'waimaoya-install-queue.md', 'waimaoya-install-ssl.md', 'waimaoya-install-system-download-open.md', 'waimaoya-install-system-question-install-update.md'];

const imgs = [];
for (const f of files) {
  const actual = fs.readdirSync(d).find(name => require('../base/public-content').normalizeSourceName(name) === f);
  const p = path.join(d, actual || f);
  if (!fs.existsSync(p)) continue;
  const c = fs.readFileSync(p, 'utf8');
  const m = [...c.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((x) => x[1]);
  for (const im of m) {
    const full = path.resolve(path.dirname(p), im);
    if (fs.existsSync(full)) imgs.push({ doc: f, img: im, full });
  }
}
console.log('图片数:', imgs.length);

const manifest=vision.makeManifest([...new Set(imgs.map(x=>x.full))]);
if(!manifest.jobs.length)throw Error('No local documentation images');
const resultArg=process.argv.find(x=>x.startsWith('--results='));
if(!resultArg){const tasks=runtime.tempPath('documentation-image-tasks.json');runtime.atomicWriteJson(tasks,manifest);console.log(JSON.stringify({status:'host_vision_required',tasks}));process.exit(3);}
const results=vision.validateResults(manifest,JSON.parse(fs.readFileSync(runtime.resolveRuntimePath(resultArg.slice(10)),'utf8')));
if(!process.argv.includes('--apply')){console.log('Validated. Maintainer must explicitly use --apply to update the documentation.');process.exit(0);}

// 追加到 install.md
const doc = path.join(SKILL_ROOT, 'docs', 'waimaoya', 'ops', 'install.md');
let content = fs.readFileSync(doc, 'utf8');
content = content.replace(/## 图片内容说明[\s\S]*?## 相关文档来源/, '## 相关文档来源');
const L = ['## 图片内容说明', '', '> 以下为安装/宝塔配置界面截图的关键文字与用途说明（AI 识图整理）。', ''];
for (const x of imgs) {
  L.push('### ' + path.basename(x.img));
  L.push('');
  L.push(results[x.full] || '（未识别）');
  L.push('');
}
L.push('');
content = content.replace('## 相关文档来源', L.join('\n') + '## 相关文档来源');
runtime.atomicWriteFile(runtime.tempPath('documentation-backup-'+Date.now()+'.md'),fs.readFileSync(doc));
runtime.atomicWriteFile(doc,require('../base/public-content').sanitizePublicText(content));
console.log('install.md 图片说明已追加，成功识别 ' + Object.keys(results).length + '/' + imgs.length);
