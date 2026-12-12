'use strict';
require('../base/legacy-compat').importLegacyEnvironment();

const assert=require('assert'), fs=require('fs'), os=require('os'), path=require('path');
const {spawnSync}=require('child_process');
const testRoot=fs.mkdtempSync(path.join(os.tmpdir(),'waimaoya-workflow-tests-'));
process.env.WAI_MAO_YA_TEMP_DIR=path.join(testRoot,'runtime');
process.env.WAI_MAO_YA_DATA_DIR=path.join(testRoot,'data');
process.env.WAI_MAO_YA_SESSION='workflow-tests';
const W=require('./workflow-state'), {drive}=require('./workflow-runner');
const {gatePlan}=require('./check-build-gates'), {preparePatch,mergeTags}=require('./resource-patch');
const {snapshot,loadVersion}=require('./build-version');
const ROOT=path.resolve(__dirname,'..','..'), results=[];
const context=(modules=[],mode='repair')=>({version:1,build_id:'test-1',shop_url:'https://shop.example',shop_type:20,transaction_mode:'inquiry',language:'en',mode,modules,scope_reason:'Bounded user request',exclusions:Object.fromEntries(W.MODULES.filter(x=>!modules.includes(x)).map(x=>[x,'Outside scope']))});
const task=(id,mode='manual',deps=[],stage='0',effect='read')=>({id,mode,deps,stage,effect,modules:[],command:mode==='manual'?'Agent instructions':'mock read',outputs:[],retries:0});
function fixture(tasks,c=context()){
 const base=fs.mkdtempSync(path.join(testRoot,'case-')),st=W.initialState(c);
 W.reconcileState(st,tasks,c,base);return {base,st,c};
}
function receipt(t,f,extra={}){
 const file=path.join('evidence',t.id+'.json');fs.mkdirSync(path.join(f.base,'evidence'),{recursive:true});
 fs.writeFileSync(path.join(f.base,file),JSON.stringify({source:t.id}));
 return {task:t.id,build_id:f.c.build_id,input_hash:W.taskHash(t,f.st,f.c,f.base),ok:true,pending:[],summary:'Mock actual result',files:[W.fileEvidence(f.base,file)],...extra};
}
const finish=(t,f,extra={})=>{f.st.tasks[t.id]=W.validateReceipt(receipt(t,f,extra),t,f.st,f.c,f.base);};
const cli=(file,args,env={})=>spawnSync(process.execPath,[path.join(__dirname,file),...args],{cwd:ROOT,env:{...process.env,...env},encoding:'utf8',windowsHide:true,timeout:30000});
async function test(name,fn){await fn();results.push({name,ok:true});}
async function main(){
 await test('registry has complete DAG and no automatic writes/publish/reset/force/cleanup',()=>{
  const r=W.readJson(path.join(__dirname,'build-tasks.json'));
  assert.equal(W.topoOrder(r.tasks).length,r.tasks.length);
  assert(r.tasks.filter(t=>t.mode==='auto').every(t=>t.effect==='read'&&!/--force|publish-theme|reset-build|cleanup-build/.test(t.command)));
  assert(r.tasks.some(t=>t.id==='reference-plan'));
  assert(r.tasks.some(t=>t.id==='attribute-write'&&t.modules.includes('attributes')));
 });
 await test('duplicate tasks, missing dependencies, cycles and auto writes rejected',()=>{
  assert.throws(()=>W.topoOrder([task('a'),task('a')]),/Duplicate/);
  assert.throws(()=>W.topoOrder([task('a','manual',['missing'])]),/Unknown/);
  assert.throws(()=>W.topoOrder([task('a','manual',['b']),task('b','manual',['a'])]),/cycle/);
  assert.throws(()=>W.topoOrder([task('w','auto',[],'0','write')]),/Only read/);
 });
 await test('manual work never executes; resume waits; completed results never rerun',async()=>{
  const tasks=[task('a'),task('b','auto',['a'],'1')],f=fixture(tasks);let calls=0;
  const execute=async()=>{calls++;return {code:0,out:'ok'};};
  assert.equal(await drive(f.st,tasks,f.c,f.base,execute,()=>{}),2);
  assert.equal(await drive(f.st,tasks,f.c,f.base,execute,()=>{}),2);assert.equal(calls,0);
  finish(tasks[0],f);assert.equal(await drive(f.st,tasks,f.c,f.base,execute,()=>{}),0);
  W.reconcileState(f.st,tasks,f.c,f.base);
  assert.equal(await drive(f.st,tasks,f.c,f.base,execute,()=>{}),0);assert.equal(calls,1);
 });
 await test('configured read retry works; timeout never blindly retries',async()=>{
  const t={...task('a','auto'),retries:1},f=fixture([t]);let calls=0;
  assert.equal(await drive(f.st,[t],f.c,f.base,async()=>({code:++calls===1?1:0,out:'result'}),()=>{}),0);assert.equal(calls,2);
  const g=fixture([t]);calls=0;
  assert.equal(await drive(g.st,[t],g.c,g.base,async()=>{calls++;return {code:-1,timedOut:true};},()=>{}),2);
  assert.equal(calls,1);assert.equal(g.st.tasks.a.status,'blocked');
 });
 await test('permission failures stop; failed tasks remain failed on normal resume',async()=>{
  const t={...task('a','auto'),retries:3},f=fixture([t]);let calls=0;
  assert.equal(await drive(f.st,[t],f.c,f.base,async()=>{calls++;return {code:1,err:'10000014'};},()=>{}),1);assert.equal(calls,1);
  assert.equal(await drive(f.st,[t],f.c,f.base,async()=>{calls++;return {code:0};},()=>{}),1);assert.equal(calls,1);
  W.invalidate(f.st,[t],'a','explicit retry');assert.equal(f.st.tasks.a.status,'pending');
 });
 await test('changed evidence invalidates only descendants; successful writes reconcile',()=>{
  const tasks=[task('a'),task('b','manual',['a'],'1','write'),task('other')],f=fixture(tasks);
  finish(tasks[0],f);finish(tasks[1],f,{authorization_ref:'message',operations:[],noop_reason:'live matches'});finish(tasks[2],f);
  fs.writeFileSync(path.join(f.base,'evidence','a.json'),'changed');
  W.reconcileState(f.st,tasks,f.c,f.base);
  assert.equal(f.st.tasks.a.status,'pending');assert.equal(f.st.tasks.b.status,'needs-reconciliation');assert.equal(f.st.tasks.other.status,'done');
 });
 await test('shop, build, language or corrupt legacy state cannot reuse approvals',()=>{
  const f=fixture([task('a')]);
  for(const c of [{...f.c,shop_url:'https://other.example'},{...f.c,build_id:'other'},{...f.c,language:'fr'}])assert.throws(()=>W.assertState(f.st,c),/changed/);
  assert.throws(()=>W.assertState({tasks:{}},f.c),/Legacy/);
 });
 await test('interrupted reads resume; uncertain writes never silently replay',()=>{
  const tasks=[task('a','auto'),task('b','manual',[],'0','write')],f=fixture(tasks);
  f.st.tasks.a={status:'running'};f.st.tasks.b={status:'running'};
  W.reconcileState(f.st,tasks,f.c,f.base);
  assert.equal(f.st.tasks.a.status,'pending');assert.equal(f.st.tasks.b.status,'needs-reconciliation');
 });
 await test('receipts reject stale inputs, missing evidence, path escape and pending work',()=>{
  const t=task('a'),f=fixture([t]),r=receipt(t,f);
  assert.throws(()=>W.validateReceipt({...r,input_hash:'old'},t,f.st,f.c,f.base),/match/);
  assert.throws(()=>W.validateReceipt({...r,pending:['address']},t,f.st,f.c,f.base),/unresolved/);
  assert.throws(()=>W.validateReceipt({...r,files:[]},t,f.st,f.c,f.base),/evidence/);
  assert.throws(()=>W.validateReceipt({...r,files:[{path:'../escape',sha256:'x'}]},t,f.st,f.c,f.base),/escapes/);
 });
 await test('approval needs authorization reference; writes need complete readback',()=>{
  const t=task('approval'),f=fixture([t]),r=receipt(t,f);
  assert.throws(()=>W.validateReceipt(r,t,f.st,f.c,f.base),/authorization/);
  const w=task('write','manual',[],'4','write'),g=fixture([w]);
  const q=receipt(w,g,{authorization_ref:'message',operations:[{resource:'page',id:2,readback_ok:false}]});
  assert.throws(()=>W.validateReceipt(q,w,g.st,g.c,g.base),/readback/);
 });
 await test('partial receipt preserves business gaps; stage remains incomplete',()=>{
  const t=task('write','manual',[],'4','write'),f=fixture([t]);
  const r=receipt(t,f,{pending:['shipping times'],authorization_ref:'message',operations:[],noop_reason:'other pages match'});
  assert.throws(()=>W.validateReceipt(r,t,f.st,f.c,f.base),/unresolved/);
  const partial=W.validateReceipt(r,t,f.st,f.c,f.base,[],true);
  f.st.tasks.write={status:'waiting_for_data',partial};
  assert.deepEqual(partial.receipt.pending,['shipping times']);assert.equal(W.stageView(f.st,[t])['4'].done,false);
 });
 await test('scope exclusions require reasons and never pretend writes occurred',()=>{
  assert.throws(()=>W.validateContext({...context(),exclusions:{}}),/Explain/);
  assert.throws(()=>W.validateContext(context(['pages'],'audit')),/Audit/);
  const t={...task('write','manual',[],'4','write'),modules:['catalog']},f=fixture([t],context(['pages']));
  assert.equal(f.st.tasks.write.status,'not_applicable');assert.equal(W.applicable(t,f.c),false);
 });
 await test('catalog and attributes separate; scope does not expand unrelated gates',()=>{
  assert(!gatePlan(context(['catalog']),'').some(g=>g[0]==='attribute-policy'));
  assert(gatePlan(context(['attributes']),'').some(g=>g[0]==='attribute-policy'));
  assert(!gatePlan(context(['theme']),'9').some(g=>g[0]==='research-ready'));
  assert.deepEqual(gatePlan(context([],'audit'),''),[]);
 });
 await test('field merge preserves other edits, rejects conflict and recognizes no-op',()=>{
  const before={title:'old',body:'old'},live={title:'old',body:'merchant'};
  const m=preparePatch(before,live,{title:'new'});assert(m.ok);assert.equal(m.value.body,'merchant');
  assert.equal(preparePatch(before,{title:'merchant'},{title:'new'}).ok,false);
  assert.equal(preparePatch(before,{title:'new'},{title:'new'}).noop,true);
  assert.deepEqual(mergeTags([{id:1,title:'merchant'}],[{id:2,title:'new'}]).map(t=>t.id),[1,2]);
 });
 await test('exclusive workflow lock blocks a second runner and releases cleanly',async()=>{
  const base=fs.mkdtempSync(path.join(testRoot,'lock-'));
  await W.withLock(base,async()=>{assert.throws(()=>W.withLock(base,async()=>{}),/locked/);});
  assert(!fs.existsSync(path.join(base,'workflow.lock')));
 });
 await test('dry-run entrypoints create no runtime data even with --mark',()=>{
  const root=path.join(testRoot,'untouched'),env={WAI_MAO_YA_TEMP_DIR:root,WAI_MAO_YA_SESSION:'dry'};
  for(const [file,args]of [
   ['workflow-runner.js',['--dry-run','--mark','approval','done']],['site-builder-preflight.js',['--stage=5','--dry-run']],
   ['reset-build-context.js',['--dry-run']],['cleanup-build.js',['--dry-run']],['check-build-gates.js',['--dry-run']],['build-version.js',['--dry-run']]
  ]){const r=cli(file,args,env);assert.equal(r.status,0,r.stderr);}
  assert(!fs.existsSync(root));
 });
 await test('CLI init is idempotent; from/mark/skip/reset/cleanup cannot bypass work',()=>{
  const source=path.join(testRoot,'context.json');fs.writeFileSync(source,JSON.stringify(context()));
  let r=cli('workflow-runner.js',['--init='+source]);assert.equal(r.status,0,r.stderr);
  const base=require('../base/runtime-context').tempPath('site-builder'),file=path.join(base,'task-state.json'),original=fs.readFileSync(file,'utf8');
  r=cli('workflow-runner.js',['--init='+source]);assert.equal(r.status,0,r.stderr);assert.equal(fs.readFileSync(file,'utf8'),original);
  for(const args of [['--from=approval'],['--mark','approval','done'],['--mark','collect-site-data','done']])assert.notEqual(cli('workflow-runner.js',args).status,0);
  assert.notEqual(cli('check-build-gates.js',['--skip-gates=all']).status,0);
  assert.notEqual(cli('reset-build-context.js',[]).status,0);assert.notEqual(cli('cleanup-build.js',['--auto']).status,0);
  assert.equal(fs.readFileSync(file,'utf8'),original);
  fs.writeFileSync(file,'{broken');assert.notEqual(cli('workflow-runner.js',['--status']).status,0);assert.equal(fs.readFileSync(file,'utf8'),'{broken');
 });
 await test('snapshot stores full page detail and exact theme version, rejects failures',async()=>{
  const f=fixture([]);let content='version one';
  const request=async(method,url)=>{
   if(url.includes('page/list')){assert.equal(method,'POST');return {code:200,data:{list:[{id:1}],total:1}};}
   if(url.includes('page/info'))return {code:200,data:{id:1,body_html:'Full actual body'}};
   if(url.includes('product-collection/list'))return {code:200,data:{list:[],total:0}};
   if(url.includes('menu/list'))return {code:200,data:[]};
   if(url.includes('basic-get'))return {code:200,data:{}};
   if(url.includes('get-file-tree'))return {code:200,data:{final_tree:{templates:['home.json']}}};
   if(url.includes('get-file-content'))return {code:200,data:{file_content:{content}}};
   throw Error('Unexpected mock API '+url);
  };
  const one=await snapshot(f.c,f.base,'9','one',request);assert(one.manifest.complete);
  await new Promise(r=>setTimeout(r,3));content='version two';
  const two=await snapshot(f.c,f.base,'9','two',request);assert(two.manifest.complete);assert.notEqual(one.dir,two.dir);
  const old=loadVersion(f.base,one.manifest.id,f.c);
  assert(old.files.some(file=>fs.readFileSync(path.join(f.base,file.path),'utf8').includes('version one')));
  assert(old.files.some(file=>fs.readFileSync(path.join(f.base,file.path),'utf8').includes('Full actual body')));
  await new Promise(r=>setTimeout(r,3));
  const bad=await snapshot(f.c,f.base,'9','bad',async()=>({code:500}));
  assert.equal(bad.manifest.complete,false);assert.throws(()=>loadVersion(f.base,bad.manifest.id,f.c),/Incomplete/);
 });
 await test('full B2C/B2B DAG completes once and a second run does no work',async()=>{
  const tasks=W.readJson(path.join(__dirname,'build-tasks.json')).tasks;
  for(const shopType of [10,20]){
   const c={...context(W.MODULES,'full'),shop_type:shopType,transaction_mode:shopType===10?'retail':'inquiry'},f=fixture(tasks,c),calls=new Map();
   const execute=async t=>{
    assert.equal(t.mode,'auto');calls.set(t.id,(calls.get(t.id)||0)+1);
    for(const file of t.outputs||[]){fs.mkdirSync(path.dirname(path.join(f.base,file)),{recursive:true});fs.writeFileSync(path.join(f.base,file),JSON.stringify({mockTask:t.id}));}
    return {code:0,out:'mock checked'};
   };
   let code=2;
   for(let n=0;n<tasks.length+1&&code!==0;n++){
    code=await drive(f.st,tasks,c,f.base,execute,()=>{});
    for(const t of tasks.filter(t=>t.mode==='manual'&&!W.terminal(f.st.tasks[t.id])&&W.depsDone(t,f.st)))finish(t,f,{authorization_ref:'test actual authorization',operations:[],noop_reason:'Mock live state matches'});
   }
   code=await drive(f.st,tasks,c,f.base,execute,()=>{});assert.equal(code,0);
   W.reconcileState(f.st,tasks,c,f.base);
   assert.equal(await drive(f.st,tasks,c,f.base,execute,()=>{}),0);
   assert([...calls.values()].every(n=>n===1));assert(Object.values(W.stageView(f.st,tasks)).every(s=>s.done));
  }
 });
 await test('stage zero routes before init without requiring research or APIs',()=>{
  const env={WAI_MAO_YA_TEMP_DIR:path.join(testRoot,'stage-zero'),WAI_MAO_YA_SESSION:'zero'};
  const r=cli('site-builder-preflight.js',['--stage=0'],env);
  assert.equal(r.status,0,r.stderr);assert(JSON.parse(r.stdout).stage==='0');
 });
 console.log(JSON.stringify({ok:true,tests:results,testRoot},null,2));
}
main().catch(e=>{console.error(e.stack);console.error(JSON.stringify({ok:false,completed:results,testRoot},null,2));process.exitCode=1;});
