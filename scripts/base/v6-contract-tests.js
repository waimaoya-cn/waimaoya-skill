#!/usr/bin/env node
'use strict';
require('./legacy-compat').importLegacyEnvironment();

// All API effects are mocked. Credentials and artifacts are isolated in OS temp.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {spawnSync} = require('child_process');
const root = path.resolve(__dirname,'../..');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(),'waimaoya-v6-contract-'));
process.env.WAI_MAO_YA_DATA_DIR = process.env.WAI_MAO_YA_SHARED_DIR = path.join(scratch,'data');
process.env.WAI_MAO_YA_TEMP_DIR = path.join(scratch,'runtime');
process.env.WAI_MAO_YA_SESSION = 'offline-v6';
delete process.env.WAI_MAO_YA_DOMAIN;
const site = require('./site-config');
const runtime = require('./runtime-context');
const registry = require('./api-registry');
const validator = require('../proxy/param-validator');
const contract = require('../geo/workflow-contract');
const api = require('./api-client');
const transport = require('./transport');
const runner = require('../geo/geo-runner');
const results = [];
async function test(name,fn) { await fn(); results.push(name); }
function cli(script,args=[]) { return spawnSync(process.execPath,[path.join(root,script),...args],{encoding:'utf8',cwd:scratch,env:process.env,windowsHide:true,timeout:20000}); }
function saveState(tasks) {runtime.atomicWriteJson(runtime.tempPath('geo-workflow','task-state.json'),{...contract.assertState({tasks:{}}),tasks});}
async function main() {
  site.saveConfig('fixture.example','https://fixture.example/manager','fake-token');
  await test('every registered API resolves consistently across discovery, validator and risk policy',()=>{
    for(const [key,a] of registry.load().endpoints) {
      assert.strictEqual(validator.loadSchemaForPath(a.method,a.path).api,a,key);
      assert(require('./operation-policy').classify(a.method,a.path).known,key);
    }
    assert(require('./api-contract-audit').audit().pass);
  });
  await test('unknown endpoints/methods fail before transport and missing doc lookup exits nonzero',async()=>{
    await assert.rejects(api.request('POST','/api/skill/not-real/save',{}),e=>e.code==='UNKNOWN_API');
    assert(!validator.validateParams({method:'GET',path:'/api/skill/not-real/list'}).valid);
    assert.notStrictEqual(cli('scripts/proxy/api-doc.js',['--api=theme/does-not-exist']).status,0);
  });
  await test('GET mutations are classified; disabling GEO requires confirmation',async()=>{
    assert(require('./operation-policy').classify('GET','/api/skill/geo/enable-geo').write);
    assert(require('./operation-policy').classify('GET','/api/skill/geo/disable-geo').destructive);
    await assert.rejects(api.get('/api/skill/geo/disable-geo'),e=>e.code==='NEED_CONFIRM');
  });
  await test('invalid number, primitive arrays and JSON roots cannot pass parameter validation',()=>{
    for(const x of ['',true,Infinity,'Infinity',NaN]) assert(!validator.checkType(x,'number'));
    assert(!validator.checkType(['1','bad'],'Array[int]'));
    assert(!validator.checkType([{}],'int[]'));
    assert(validator.checkType({},'object|array')); assert(validator.checkType([],'object|array'));
    assert(!validator.validateParams({method:'POST',path:'/api/skill/product/create',body:null}).valid);
    assert(!validator.validateParams({method:'POST',path:'/api/skill/product/create',body:{product:null,variants:4}}).valid);
    assert(!validator.validateParams({method:'POST',path:'/api/skill/product/create',body:{}}).valid);
  });
  await test('new template, blog detail and required secure fields are discoverable and validated',()=>{
    assert(registry.lookup('POST','/api/skill/theme-liquid/add-template-file'));
    assert(!validator.validateParams({method:'POST',path:'/api/skill/blog-article/info'}).valid);
    const p='/api/skill/addons-securepay/site-secure-save';
    assert(!validator.validateParams({method:'POST',path:p,body:{}}).valid);
    assert(validator.validateParams({method:'POST',path:p,body:{id:1,status:1,page_type:'all',client_type:[1,2],title:{name:'Checkout'}}}).valid);
  });
  await test('authorization errors retain business code and cannot be treated as retryable network errors',async()=>{
    const original = transport.request;
    try { transport.request=async()=>({ok:true,code:10000014,message:'fixture'}); await assert.rejects(api.get('/api/skill/product/list'),e=>e.code===10000014 && e.retryable===false); }
    finally { transport.request=original; }
  });
  await test('multipart system translation cannot bypass the AI-only gate',async()=>{
    await assert.rejects(api.request('POST','/api/skill/base-image/upload',Buffer.from('fixture'),{}, {formFields:{translate_type:1}}),e=>e.code==='AI_TRANSLATION_GATE');
  });
  await test('old protected levels are preserved before defaults; contradictory Meta choices fail',()=>{
    const old={user_confirmed:true,product_optimization_level:1,field_levels:{title:1,body_html:1,meta_title:1,meta_keywords:1,meta_description:1}};
    const c=contract.normalize(old); assert.deepStrictEqual([c.title_level,c.body_level,c.meta_level],[1,1,1]);
    assert.throws(()=>contract.normalize({...old,field_levels:{...old.field_levels,meta_keywords:5}}),/Meta/);
  });
  await test('noninteger concurrency and empty custom range fail',()=>{
    const c=contract.normalize({user_confirmed:true});
    for(const n of [0,-1,1.5,Infinity]) assert(!contract.valid({...c,concurrency:{...c.concurrency,api:n}}));
    assert(!contract.valid({...c,scope:'custom',product_ids:[]}));
  });
  await test('confirmation binding changes invalidate stale authorization and old state',()=>{
    const c=contract.stamp(contract.normalize({user_confirmed:true}));
    contract.assertBound(c);
    site.saveConfig('fixture.example','https://fixture.example/manager','fake-token');
    assert.throws(()=>contract.assertBound(c),/变化/);
    assert.throws(()=>contract.assertState({tasks:{x:{status:'success'}}}),/未绑定/);
  });
  const confirmed = contract.stamp(contract.normalize({user_confirmed:true,scope:'products',title_level:1,body_level:2,meta_level:1,handle_choice:'keep'}));
  runtime.atomicWriteJson(runtime.tempPath('geo-workflow','geo-confirm.json'),confirmed);
  await test('scope excludes opposite entity branch and forbids out-of-scope payloads',()=>{
    assert(contract.taskExcluded('entity-geo-save',confirmed));
    assert(contract.taskExcluded('product-geo-save',{...confirmed,scope:'entities'}));
    assert.throws(()=>contract.assertItems(confirmed,[{entity:'page',page_id:1}]),/范围/);
    assert.throws(()=>contract.assertItems({...confirmed,scope:'custom',product_ids:[1]},[{entity:'product',product_id:2}]),/范围/);
  });
  await test('apply protects level one, populated level two and keep handle using current values',()=>{
    const out=contract.protectFields(confirmed,{id:1,title:'New',body_html:'New',meta_title:'New',handle:'new'},{title:'Old',body_html:'Old'});
    assert.deepStrictEqual(out,{id:1});
    assert.strictEqual(contract.protectFields(confirmed,{body_html:'Fill'},{}).body_html,'Fill');
  });
  await test('incremental targets narrow execution and upstream invalidation does not replay completed writes',()=>{
    const s={binding:confirmed.binding,session:confirmed.session,scope:'incremental',targetIds:[12]};
    const c=contract.executionScope(confirmed,s);assert.strictEqual(c.scope,'custom');assert.deepStrictEqual(c.product_ids,[12]);
    assert.throws(()=>contract.assertItems(c,[{entity:'product',product_id:13}]));
    const tasks=[{id:'ai',mode:'manual',stage:'3'},{id:'save',mode:'auto',stage:'3.5',deps:['ai']},{id:'qa',mode:'manual',deps:['save']}];
    const st={tasks:{save:{status:'success'},qa:{status:'done'}}};
    contract.invalidateDescendants(tasks,st,'ai');assert.strictEqual(st.tasks.save.status,'needs-reconciliation');assert.strictEqual(st.tasks.qa.status,'pending');
  });
  await test('task graph rejects cycles, duplicate IDs and missing dependencies',()=>{
    assert.throws(()=>runner.topoOrder([{id:'a',deps:['a']}]));
    assert.throws(()=>runner.topoOrder([{id:'a'},{id:'a'}]));
    assert.throws(()=>runner.topoOrder([{id:'a',deps:['missing']}]));
    assert.deepStrictEqual(runner.topoOrder([{id:'b',deps:['a']},{id:'a'}]),['a','b']);
  });
  await test('runner rejects unknown scope/from and cannot mark downstream completion without dependencies',()=>{
    for(const args of [['--dry-run','--scope=typo'],['--dry-run','--from=typo']]) assert.notStrictEqual(cli('scripts/geo/geo-runner.js',args).status,0);
    saveState({});
    assert.notStrictEqual(cli('scripts/geo/geo-runner.js',['--mark','product-geo-save','done']).status,0);
    assert.notStrictEqual(cli('scripts/geo/geo-runner.js',['--mark','geo-preflight','nonsense']).status,0);
  });
  await test('corrupt state is not silently reset; failed tasks are not blindly replayed',()=>{
    fs.writeFileSync(runtime.tempPath('geo-workflow','task-state.json'),'{broken');
    assert.notStrictEqual(cli('scripts/geo/geo-runner.js').status,0);
    saveState({'geo-preflight':{status:'failed'}});
    const r=cli('scripts/geo/geo-runner.js'); assert.notStrictEqual(r.status,0); assert((r.stderr+r.stdout).includes('失败任务不自动重放'));
  });
  await test('subprocess timeouts are failures and arguments preserve spaces',async()=>{
    const script=path.join(scratch,'fixture script.js');fs.writeFileSync(script,'console.log(JSON.stringify(process.argv.slice(2)));');
    const r=await runner.runCommand('node '+JSON.stringify(script),['a=b','two words'],1000);assert.strictEqual(r.code,0);assert(r.out.includes('two words'));
    fs.writeFileSync(script,'setTimeout(()=>{},10000);');assert.notStrictEqual((await runner.runCommand('node '+JSON.stringify(script),[],50)).code,0);
  });
  await test('POST pagination uses body and detects a repeated page',async()=>{
    const original=api.request;let calls=0;
    try {
      api.request=async(method,url,body)=>{calls++;assert.strictEqual(method,'POST');assert(!url.includes('pageNum'));assert(body.pageNum);return {code:200,data:{list:[{id:1}],totalPage:3,total:3}};};
      await assert.rejects(require('../geo/geo-coverage-verify').fetchIds('POST','/api/skill/page/list','id',1),/无进展/);assert.strictEqual(calls,2);
    } finally {api.request=original;}
  });
  await test('review handle lookup never falls back to an unrelated first product',async()=>{
    const original=api.get;
    try {
      api.get=async()=>({code:200,data:{list:[{id:8,handle:'different-product'}],total:1}});
      assert.strictEqual(await require('../review-csv-import/import').resolveProductId('missing-product'),'');
    } finally {api.get=original;}
  });
  await test('review dry-run with remote image and handle performs zero API calls',async()=>{
    const originalGet=api.get, originalPost=api.post, argv=process.argv;
    let calls=0;
    const csv=path.join(scratch,'reviews.csv');
    fs.writeFileSync(csv,'header\nheader\n,fixture-handle,1,Fixture review,5,Fixture,,,,,,en,https://fixture.example/image.jpg\n');
    try {
      api.get=api.post=async()=>{calls++;throw new Error('Dry-run must not call an API');};
      process.argv=[process.execPath,'import.js',csv,'--dry-run','--skip-validation'];
      await require('../review-csv-import/import').main();
      assert.strictEqual(calls,0);
    } finally {api.get=originalGet;api.post=originalPost;process.argv=argv;}
  });
  console.log(JSON.stringify({ok:true,tests:results.length,results,scratch},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
