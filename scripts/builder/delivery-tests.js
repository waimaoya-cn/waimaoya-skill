'use strict';
require('../base/legacy-compat').importLegacyEnvironment();

const assert=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process');
const base=fs.mkdtempSync(path.join(os.tmpdir(),'waimaoya-delivery-test-'));
process.env.WAI_MAO_YA_TEMP_DIR=path.join(base,'runtime');process.env.WAI_MAO_YA_DATA_DIR=path.join(base,'data');process.env.WAI_MAO_YA_SESSION='delivery-test';
const W=require('./workflow-state'),D=require('./delivery-policy'),{drive}=require('./workflow-runner');
const {prepareSeoPlan}=require('./seo-plan'),{mergeTree}=require('./merge-menus');
const {evaluateExperience,buildExperienceExpr}=require('../theme/experience-check');
const {assertWebpBuffer,assertWebpUpload}=require('../theme/optimize-webp');
const {validateDeliveryReview,validateDecorationReview,CHECKS,DEVICES}=require('./check-delivery-review');
const {approvedAsset,readAssets}=require('../theme/decoration-policy');
const {evalUiGate}=require('../theme/qa-rendered-visual');
const publicImageCopyPolicy=require('../theme/public-image-copy-policy');
const context={version:1,build_id:'quality-test',shop_url:'https://test.example',shop_type:20,transaction_mode:'inquiry',language:'de',mode:'repair',modules:['theme'],scope_reason:'test',exclusions:Object.fromEntries(W.MODULES.filter(x=>x!=='theme').map(x=>[x,'test']))};
const gap={id:'email',kind:'business_data',category:'contact',field:'email',request:'Public support email',impact:'Contact/footer',targets:['contact'],safe_action:'omit_unverified',resume_tasks:['page-render']};
const task={id:'data-content',mode:'manual',effect:'write',stage:'4',modules:[],deps:[],command:'manual'};
function put(name,value){const p=path.join(base,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value));return W.fileEvidence(base,name);}
const clone=x=>JSON.parse(JSON.stringify(x)),results=[];
async function test(name,fn){await fn();results.push({name,ok:true});}
async function main(){
 await test('business-data continuation advances dependent work, not full completion',async()=>{
  const auto={id:'qa-read',mode:'auto',effect:'read',stage:'5',modules:[],deps:['data-content'],command:'mock'};
  const tasks=[task,auto],st=W.initialState(context);W.reconcileState(st,tasks,context,base);
  const r={task:task.id,build_id:context.build_id,input_hash:W.taskHash(task,st,context,base),ok:true,pending:[gap],continuation:{safe:true,unresolved_writes:false},
    summary:'Available content built; missing email withheld',authorization_ref:'test user message',operations:[],noop_reason:'Readback verifies withheld fields',files:[put('receipt.txt','mock readback')]};
  D.validateBusinessGaps(r,task);
  st.tasks[task.id]={...W.validateReceipt(r,task,st,context,base,[],true),status:'completed_with_gaps'};
  assert(W.depsDone(auto,st));assert(!W.terminal(st.tasks[task.id]));
  let calls=0;assert.equal(await drive(st,tasks,context,base,async()=>{calls++;return {code:0};},()=>{}),3);assert.equal(calls,1);
  W.reconcileState(st,tasks,context,base);assert(W.stageView(st,tasks)['4'].available);assert(!W.stageView(st,tasks)['4'].done);
  fs.writeFileSync(path.join(base,'receipt.txt'),'changed');W.reconcileState(st,tasks,context,base);assert.equal(st.tasks[task.id].status,'needs-reconciliation');
 });
 await test('authorization, unknown writes and nonbusiness failure cannot be deferred',()=>{
  const r={pending:[gap],continuation:{safe:true,unresolved_writes:false}};
  assert.throws(()=>D.validateBusinessGaps(r,{id:'approval'}));
  assert.throws(()=>D.validateBusinessGaps({...r,continuation:{safe:true,unresolved_writes:true}},task));
  assert.throws(()=>D.validateBusinessGaps({...r,pending:[{...gap,category:'permission'}]},task));
  assert.throws(()=>D.validateBusinessGaps({...r,pending:[{...gap,request:''}]},task));
 });
 await test('default language never guessed and aliases compare safely',async()=>{
  assert.equal(await D.assertDefaultLanguage({language:'cn'},async()=>({code:200,data:{language:'zh-CN'}})),'zh-CN');
  await assert.rejects(D.assertDefaultLanguage(context,async()=>({code:200,data:{language:'en'}})),/changed/);
  await assert.rejects(D.assertDefaultLanguage(context,async()=>({code:200,data:{}})),/unavailable/);
 });
 await test('created theme resolution never guesses max ID or treats true as ID',()=>{
  const {resolveCreatedThemeId}=require('../theme/theme-new'),identity='new_default_theme';
  const before=[{id:5,identity}],after=[...before,{id:7,identity},{id:9,identity}];
  assert.equal(resolveCreatedThemeId(before,after,{data:{shop_theme_id:7}},identity),7);
  assert.equal(resolveCreatedThemeId(before,after,{data:{shop_theme_id:'7'}},identity),7);
  assert.throws(()=>resolveCreatedThemeId(before,after,{data:{shop_theme_id:true}},identity),/Ambiguous/);
  assert.equal(resolveCreatedThemeId(before,after.slice(0,2),{data:[]},identity),7);
  assert.throws(()=>resolveCreatedThemeId(before,after,{data:{shop_theme_id:5}},identity),/not verified/);
  assert.throws(()=>resolveCreatedThemeId(before,before,{data:[]},identity),/Ambiguous/);
 });
 await test('SEO preparation has no generated English or manufacturer claim',()=>{
  const r=prepareSeoPlan({shop:{language:'de',shopType:20},products:[]},{keywords:['Schrauben']});
  assert.equal(r.language,'de');assert.equal(r.homeSeo,null);assert.equal(r.status,'requires_host_ai_draft');assert(!r.longtailKeywords);
  assert.throws(()=>prepareSeoPlan({shop:{}},{keywords:[]}),/language/);
 });
 await test('menu merge retains descendants in place without promoting or duplicating',()=>{
  const old=[{id:1,name:'Products',child:[{id:2,name:'Tools',child:[{id:3,name:'Small',child:[]}]}]},{id:4,name:'About',child:[]}];
  const out=mergeTree(old,[{id:1,name:'Products'}]);
  assert.equal(out.length,2);assert.equal(out[0].child.length,1);assert.equal(out[0].child[0].child[0].id,'3');
  const removed=mergeTree(old,[{id:1,name:'Products',child:[{id:2,name:'Tools',removed:true}]}]);assert.equal(removed[0].child.length,0);
  const moved=mergeTree(old,[{id:2,name:'Tools'},{id:1,name:'Products'}]);assert.equal(moved[0].child[0].id,'3');assert.equal(moved[1].child.length,0);
 });
 await test('long top labels, multirow menus and clipped panels are detected',()=>{
  const sample={width:768,height:900,scrollWidth:800,menu:[{label:'Long title',lines:2,box:{left:0,right:800,top:20}}],panels:[{box:{left:0,right:900,bottom:1200},overflowY:'visible'}]};
  assert(evaluateExperience(sample).problems.length>=3);new Function('return '+buildExperienceExpr());
  const r=require('../theme/render-check-expr');new Function('return '+r.buildCheckExpr());
  assert(!r.evalChecks({textResidue:{hits:[],cjkCount:40}}).some(x=>x.startsWith('text:')));
 });
 await test('contact actions and blank images fail; valid actions have no side effects',()=>{
  const good={width:390,height:844,scrollWidth:390,links:[{href:'tel:+12025550123'},{href:'mailto:support@example.test'},{href:'https://wa.me/12025550123',target:'_blank',rel:'noopener'}]};
  assert.equal(evaluateExperience(good).problems.length,0);
  const bad={...good,links:[{href:'mailto:'},{href:'https://wa.me/abc',target:'_self'}],plainContacts:['support@example.test'],brokenImages:['missing.webp']};
  assert(evaluateExperience(bad).problems.length>=4);
 });
 await test('fake WebP extension and unchecked URL upload rejected before transport',async()=>{
  assert.throws(()=>assertWebpBuffer(Buffer.from('not an image')));
  assert.throws(()=>assertWebpUpload({img_url:'https://example.test/image.webp'}));
  process.env.WAI_MAO_YA_ACTIVE_WORKFLOW='theme-decoration';
  await assert.rejects(require('../base/api-client').request('POST','/api/skill/base-image/upload',{image_base64encode:Buffer.from('fake').toString('base64'),image_name:'fake.webp'}),/WebP/);
  delete process.env.WAI_MAO_YA_ACTIVE_WORKFLOW;
 });
 await test('AI image origin labels are blocked while descriptive alt and internal provenance remain valid',async()=>{
  const bad='<figure><img alt="FIBC sewing workshop · AI-generated production illustration."><figcaption>Image generated by AI</figcaption></figure>';
  assert(publicImageCopyPolicy.scanPublicHtml(bad).length>=2);
  assert(publicImageCopyPolicy.scanPublicHtml('<script type="application/ld+json">{"@type":"ImageObject","caption":"AI-generated"}</script>').length>=1);
  assert(publicImageCopyPolicy.scanPublicHtml('<meta property="og:image:alt" content="AI-generated product illustration">').length>=1);
  assert.throws(()=>publicImageCopyPolicy.assertNoPublicAiImageOrigin({description_json:{image:{alt:{text:'AI-generated'}}}}),e=>e.code==='PUBLIC_AI_IMAGE_COPY_GATE');
  assert.doesNotThrow(()=>publicImageCopyPolicy.assertNoPublicAiImageOrigin({description_json:{image:{alt:{text:'Workers operating industrial sewing equipment'}}},provenance:{engine:'host_ai_model',prompt:'Create an AI-generated image'}}));
  assert.throws(()=>publicImageCopyPolicy.assertPublicMutation('POST','/api/skill/page/create',{body_html:bad}),e=>e.code==='PUBLIC_AI_IMAGE_COPY_GATE');
  assert.doesNotThrow(()=>publicImageCopyPolicy.assertPublicMutation('POST','/api/skill/image-gen/create',{prompt:'Create an AI-generated image'}));
 });
 await test('standalone asset policy does not require a builder context; origin/hash still gated',()=>{
  // Header fixture for the signature gate only. Real codec roundtrip is tested by --images.
  const bytes=Buffer.alloc(20);bytes.write('RIFF');bytes.writeUInt32LE(12,4);bytes.write('WEBP',8);bytes.write('VP8L',12);
  const output=put('asset.webp',bytes);put('asset.webp.json',{format:'WEBP',decoded:true,width:1,height:1,output_sha256:output.sha256,input_sha256:'input',visual_review_required:true});
  put('asset-review.json',{model:'test model',output_sha256:output.sha256,approved:true,realistic:true,facts_preserved:true,no_ai_origin_label:true});
  const asset={slot:'theme:s/section/background',origin:'business_original',source_ref:'test source',output_file:'asset.webp',output_sha256:output.sha256,optimization_file:'asset.webp.json',review_file:'asset-review.json'};
  const manifest={version:1,theme_id:9,language:'de',assets:[asset]};put('decoration-assets.json',manifest);
  assert.equal(readAssets(base,9).theme_id,9);assert.equal(approvedAsset(manifest,asset.slot,base),path.join(base,'asset.webp'));
  assert.throws(()=>approvedAsset({...manifest,assets:[{...asset,origin:'product_original'}]},asset.slot,base),/originals/);
  assert.throws(()=>readAssets(base,8),/Mismatched/);
  fs.writeFileSync(path.join(base,'asset.webp'),'corrupt');assert.throws(()=>approvedAsset(manifest,asset.slot,base),/changed/);
 });
 await test('three-device review binds current inputs and rejects missing tablet/open/unretested fixes',()=>{
  const inputs=[put('final-content.json',{actual:'readback'})], evidence=put('mock-evidence.txt','fixture evidence (not real browser claim)');
  const review={version:1,build_id:context.build_id,language:'de',theme_id:9,model:'fixture',inputs,targets:[{path:'/',reason:'home'}],
    design_review:{navigation:true,capacity:true,assets:true},issues:[],cases:DEVICES.map(device=>({path:'/',device,viewport:{width:{desktop:1440,tablet:768,mobile:390}[device],height:900},
      url:'https://test.example/',engine:'cdp',theme_id:9,checked_at:new Date().toISOString(),screenshot:evidence,dom:evidence,interaction_log:evidence,content_inputs_sha256:W.digest(inputs),checks:Object.fromEntries(CHECKS.map(k=>[k,true]))}))};
  assert(validateDeliveryReview(review,context,base).ok);
  const standalone={...review,task_ref:'standalone-qa',shop_url:context.shop_url};delete standalone.build_id;
  assert(validateDecorationReview(standalone,context.shop_url,9,base).ok);
  assert(!validateDecorationReview(standalone,'https://wrong.example',9,base).ok);
  assert(!validateDecorationReview(standalone,context.shop_url,10,base).ok);
  assert(!validateDeliveryReview({...review,cases:review.cases.filter(x=>x.device!=='tablet')},context,base).ok);
  assert(!validateDeliveryReview({...review,issues:[{id:'x',problem:'overlap',status:'open'}]},context,base).ok);
  assert(!validateDeliveryReview({...review,issues:[{id:'x',problem:'overlap',status:'fixed',fix:'CSS'}]},context,base).ok);
  const badDom=put('bad-dom.html','<main><img alt="AI-generated production illustration"></main>');
  const badCases=review.cases.map((item,index)=>index===0?{...item,dom:badDom}:item);
  assert(!validateDeliveryReview({...review,cases:badCases},context,base).ok);
 });
 await test('skipped vision or missing tablet cannot pass',()=>{
  assert.equal(evalUiGate({skipped:true}).ok,false);
  const score={uiBeauty:{ui_beauty_score:90,grade:'A',issues:[]}};
  assert.equal(evalUiGate({desktop:score,mobile:score}).ok,false);
  assert.equal(evalUiGate({desktop:score,mobile:score,tablet:score}).ok,true);
 });
 await test('delivery gate participates in both complete and available-data build plans',()=>{
  const {gatePlan}=require('./check-build-gates');
  assert(gatePlan(context,'9').some(x=>x[0]==='delivery-review'));
  const c={...context,modules:['pages']};
  assert(gatePlan(c,'',[gap]).find(x=>x[0]==='content-strategy')[2].includes('--phase=available'));
  assert(!gatePlan(c,'').find(x=>x[0]==='content-strategy')[2].includes('--phase=available'));
 });
 if(process.argv.includes('--images')){
  const py=require('../theme/optimize-webp').resolvePython();
  const r=spawnSync(py,[path.join(__dirname,'webp-tests.py')],{encoding:'utf8',windowsHide:true,timeout:120000});
  if(r.status!==0)throw Error(r.stderr||r.stdout);console.log(r.stdout.trim());
 }
 console.log(JSON.stringify({ok:true,tests:results,testRoot:base},null,2));
}
main().catch(e=>{console.error(e.stack);process.exitCode=1;});
