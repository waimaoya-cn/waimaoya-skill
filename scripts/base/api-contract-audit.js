#!/usr/bin/env node
/** Offline contract audit; optional official docs are an input, never a runtime dependency. */
'use strict';
const fs = require('fs');
const path = require('path');
const { load } = require('./api-registry');
const ROOT = path.resolve(__dirname, '../..');
function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name)]);
}
function audit(sourceDir) {
  const {modules, endpoints} = load(), errors = [], warnings = [];
  const paths = new Set([...endpoints.values()].map(x=>x.path));
  let scripts = 0;
  for (const file of walk(path.join(ROOT, 'scripts')).filter(x=>x.endsWith('.js') && !/tests?\.js$/.test(x))) {
    scripts++;
    const source = fs.readFileSync(file,'utf8');
    for (const m of source.matchAll(/\b(?:api|client)\.(get|post|put|del|request)\(\s*(?:['"](GET|POST|PUT|DELETE|PATCH)['"]\s*,\s*)?['"`](\/api\/[\w/-]+)(?:['"`?])/g)) {
      const method = m[1]==='request' ? m[2] : ({get:'GET',post:'POST',put:'PUT',del:'DELETE'})[m[1]];
      if (method && !endpoints.has(method+' '+m[3])) errors.push({type:'script-method-mismatch',file:path.relative(ROOT,file),key:method+' '+m[3]});
    }
    for (const m of source.matchAll(/['"`]((?:\/api\/(?:skill|apps)\/)[\w/-]+)['"`?]/g)) {
      if (!paths.has(m[1])) errors.push({type:'unregistered-script-endpoint',file:path.relative(ROOT,file),path:m[1]});
    }
  }
  const intents = JSON.parse(fs.readFileSync(path.join(ROOT,'docs/api-intent.json'),'utf8'));
  for (const item of intents.curated || []) {
    if (!modules[item.module]) { if (!item.workflow) errors.push({type:'unknown-intent-module',module:item.module}); continue; }
    for (const id of item.apis || []) if (!modules[item.module].apis.some(x=>x.id===id)) errors.push({type:'unknown-intent-api',module:item.module,id});
    if (item.workflow && !fs.existsSync(path.join(ROOT,item.workflow))) errors.push({type:'missing-workflow',file:item.workflow});
  }
  const official = new Map(), sourceOnly = [], unmatched = [], fieldDifferences = [];
  let sourceFiles = 0;
  if (sourceDir) {
    for (const file of walk(path.resolve(sourceDir)).filter(x=>/waimaoya-skill-api-.*\.md$/.test(require('./public-content').normalizeSourceName(path.basename(x))))) {
      sourceFiles++;
      const text = fs.readFileSync(file,'utf8');
      const apiPath = text.match(/接口地址[^\n]*?(\/api\/[\w/-]+)/)?.[1];
      const method = text.match(/请求方式[^\n]*?\b(GET|POST|PUT|DELETE|PATCH)\b/)?.[1];
      if (!apiPath || !method) { unmatched.push(path.basename(file)); continue; }
      const key = method+' '+apiPath;
      official.set(key,path.basename(file));
      const api = endpoints.get(key);
      if (api) {
        const section = text.match(/## 请求参数[^\n]*\n([\s\S]*?)(?=\n## |\n---|$)/)?.[1] || '';
        const fields = {...api.params_query,...api.params,...Object.fromEntries(Object.entries(api.body_root||{}).filter(([,v])=>v && typeof v==='object'))};
        // Only the top-level request table; later tables describe nested items/enums.
        const table = section.match(/(?:^\|[^\n]*\r?\n)+/m)?.[0] || '';
        for (const line of table.split('\n')) {
          const cells = line.trim().split('|').slice(1,-1).map(x=>x.replace(/`/g,'').trim());
          if (cells.length<3 || !/^[A-Za-z_][\w]*$/.test(cells[0])) continue;
          const [name,type,required] = cells;
          if (!fields[name]) fieldDifferences.push({key,field:name,issue:'absent-in-schema',file:path.basename(file)});
          else if (/^(?:是|✅ 必填)$/.test(required) && fields[name].required !== true) fieldDifferences.push({key,field:name,issue:'required-in-official-doc',file:path.basename(file)});
        }
      }
      if (!endpoints.has(key)) {
        if (paths.has(apiPath)) errors.push({type:'official-method-mismatch',key,file:path.basename(file)});
        else sourceOnly.push({key,file:path.basename(file)});
      }
    }
    for (const [key,api] of endpoints) if (!official.has(key)) warnings.push({type:'no-exact-official-match',key,module:api.module});
  }
  return {pass:!errors.length,modules:Object.keys(modules).length,endpoints:endpoints.size,scripts,curatedIntents:(intents.curated||[]).length,sourceFiles,officialEndpoints:official.size,sourceOnly,unparsedSources:unmatched,fieldDifferences,errors,warnings};
}
if (require.main === module) {
  try {
    const args = process.argv.slice(2), get = k => args.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
    const result = audit(get('source-dir'));
    const out = get('out');
    if (out) {
      const runtime = require('./runtime-context');
      const file = runtime.resolveRuntimePath(out);
      runtime.assertExternalTemp(path.dirname(path.resolve(file)));
      runtime.atomicWriteJson(file,result);
    }
    console.log(JSON.stringify(result,null,2));
    process.exitCode = result.pass ? 0 : 1;
  } catch(error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { audit };
