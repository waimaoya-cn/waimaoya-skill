#!/usr/bin/env node
'use strict';
require('./legacy-compat').importLegacyEnvironment();

// Offline release regression: fake credentials, isolated data, loopback fixtures only.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'waimaoya-release-audit-'));
process.env.WAI_MAO_YA_DATA_DIR = process.env.WAI_MAO_YA_SHARED_DIR = path.join(scratch, 'data');
process.env.WAI_MAO_YA_TEMP_DIR = path.join(scratch, 'runtime');
process.env.WAI_MAO_YA_SESSION = 'release-audit';
delete process.env.WAI_MAO_YA_DOMAIN;
const site = require('./site-config');
const runtime = require('./runtime-context');
const mutation = require('./mutation-policy');
const transport = require('./transport');
const api = require('./api-client');
const results = [];
async function test(name, fn) { await fn(); results.push({ name, ok: true }); }
const endpoint = '/api/skill/addons-additionattr/delete';
const body = { id: 12 };
function challenge() { const {file} = mutation.createChallenge('POST', endpoint, body); mutation.confirmChallenge(file); return file; }
function state(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }

async function main() {
  site.saveConfig('a.example', 'https://a.example/manager', 'test-only-key');
  await test('confirmation is invalid after shop rebind, including same domain and same token', () => {
    const file = challenge(); site.saveConfig('a.example', 'https://a.example/manager', 'test-only-key');
    assert.throws(() => mutation.reserveConfirmation(file, 'POST', endpoint, body), /绑定/);
  });
  await test('invalid expiry and stale inflight cannot authorize a replay', () => {
    const file = challenge(); const value = state(file); value.expiresAt = 'invalid'; runtime.atomicWriteJson(file, value);
    assert.throws(() => mutation.reserveConfirmation(file, 'POST', endpoint, body), /时间/);
    const other = challenge(); mutation.reserveConfirmation(other, 'POST', endpoint, body);
    const inflight = state(other); inflight.inflightAt = '2000-01-01'; runtime.atomicWriteJson(other, inflight);
    assert.throws(() => mutation.reserveConfirmation(other, 'POST', endpoint, body), /结果未知/);
  });
  await test('exclusive lock prevents two processes from reserving one confirmation', async () => {
    const file = challenge();
    const source = "const m=require(process.argv[1]);try{m.reserveConfirmation(process.argv[2],'POST',process.argv[3],{id:12});process.exitCode=0}catch(e){process.exitCode=4}";
    const run = () => new Promise((resolve, reject) => {
      const child = spawn(process.execPath, ['-e', source, require.resolve('./mutation-policy'), file, endpoint], {env: process.env, windowsHide:true, stdio:'ignore'});
      child.on('error', reject); child.on('exit', resolve);
    });
    assert.deepStrictEqual((await Promise.all([run(),run()])).sort(), [0,4]);
  });
  await test('business rejection releases, transport ambiguity blocks, success consumes', async () => {
    const original = transport.request;
    try {
      const file = challenge(); transport.request = async () => ({ok:true,code:400,message:'fixture rejection'});
      await assert.rejects(api.post(endpoint, body, {}, {confirmFile:file})); assert.equal(state(file).status,'confirmed');
      transport.request = async () => ({ok:false,_error:'fixture disconnect'});
      await assert.rejects(api.post(endpoint, body, {}, {confirmFile:file})); assert.equal(state(file).status,'uncertain');
      const success = challenge(); transport.request = async () => ({ok:true,code:200,data:{}});
      await api.post(endpoint,body,{}, {confirmFile:success}); assert.equal(state(success).status,'consumed');
    } finally { transport.request = original; }
  });
  await test('new sessions do not inherit default credentials and init data is session isolated', () => {
    process.env.WAI_MAO_YA_SESSION='default'; site.saveConfig('a.example','https://a.example/manager','default-fixture'); site.saveInitData('a.example',{addons:['private-fixture']});
    process.env.WAI_MAO_YA_SESSION='fresh-agent'; assert.equal(site.getCurrentConfig(),null);
    site.saveConfig('a.example','https://a.example/manager','other-fixture'); assert.equal(site.getCurrentInitData(),null);
    site.saveInitData('a.example',{addons:[]});
    process.env.WAI_MAO_YA_SESSION='default'; assert.deepStrictEqual(site.getCurrentInitData().data.addons,['private-fixture']);
    process.env.WAI_MAO_YA_SESSION='release-audit';
  });
  await test('query translation and noncanonical API paths cannot bypass central gates', async () => {
    await assert.rejects(api.post('/api/skill/product/update?translate_type=1',{}), /AI 翻译/);
    await assert.rejects(api.post('/api/skill/product/update?translate_type=1&translate_type=3',{}), /AI 翻译/);
    for(const url of ['/api/skill/product/../page/create','/api/skill/page/%63reate','/api/skill/page/create#x','/api/skill/page\\create']) await assert.rejects(api.post(url,{}), /路径/);
  });
  await test('empty serialized template JSON stays in default HTML mode', () => {
    for(const value of ['{}','[]','null','']) { const payload={description_json:value,body_html:'<p>Page</p>'};require('./content-mode-policy').enforceCreate('POST','/api/skill/page/create',payload);assert.equal(payload.description_json_status,2); }
  });
  await test('malformed AI provenance produces a gate error, not a type error', () => {
    assert.throws(() => require('../language/ai-translation-gate').assertAiTranslationArtifact({_translation_provenance:{engine:'host_ai_model',model:'fixture',generated_at:new Date().toISOString(),target_languages:'en'}},['en']), e=>e.code==='AI_TRANSLATION_GATE');
  });
  await test('IPv4-mapped IPv6 does not bypass private-network download protection', () => {
    const check=require('./network-policy').isPrivateIp;
    for(const ip of ['::ffff:7f00:1','::ffff:ac10:1','::ffff:c0a8:1','::ffff:169.254.169.254'])assert(check(ip),ip);
    assert(!check('::ffff:808:808'));
  });
  await test('download worker never sends a provider key to an untrusted result URL', async () => {
    const original = transport.download; const seen=[];
    transport.download=async(url,headers)=>{seen.push(headers);return Buffer.alloc(120,1);};
    try {
      const execute=require('./http-sync-worker').execute;
      await execute({method:'DOWNLOAD',url:'https://cdn.example/image',apiKey:'fake',outPath:path.join(scratch,'a.png'),timeoutS:1});
      await execute({method:'DOWNLOAD',url:'https://provider.example/image',authOrigin:'https://provider.example/api',apiKey:'fake',outPath:path.join(scratch,'b.png'),timeoutS:1});
      assert.deepStrictEqual(seen,[{}, {Authorization:'Bearer fake'}]);
    } finally {transport.download=original;}
    assert.throws(()=>require('./http-sync').downloadSync('https://example.org/a','wrong-position'),/third argument/);
  });
  await test('real local HTTP fixtures cover truncation, redirects and credential stripping', async () => {
    process.env.WAI_MAO_YA_ALLOW_PRIVATE_NETWORK='1';
    let auth='not-requested';
    const second=http.createServer((req,res)=>{auth=req.headers.authorization;res.end(Buffer.alloc(120));});
    await new Promise(r=>second.listen(0,'127.0.0.1',r));
    const server=http.createServer((req,res)=>{
      if(req.url==='/broken'){res.writeHead(200,{'Content-Length':1000});res.write('{');setTimeout(()=>res.destroy(),10);}
      else if(req.url==='/redirect'){res.writeHead(302,{Location:'http://127.0.0.1:'+second.address().port+'/image'});res.end();}
      else {res.writeHead(302,{Location:'/loop'});res.end();}
    });
    await new Promise(r=>server.listen(0,'127.0.0.1',r)); const base='http://127.0.0.1:'+server.address().port;
    try {
      assert.equal((await transport.request({url:base+'/broken',timeoutMs:1000})).ok,false);
      await assert.rejects(transport.download(base+'/broken',{},1000), /aborted|中断/);
      await transport.download(base+'/redirect',{Authorization:'fixture-secret'},1000);assert.equal(auth,undefined);
      await assert.rejects(transport.download(base+'/loop',{},1000),/上限/);
    } finally {await Promise.all([new Promise(r=>server.close(r)),new Promise(r=>second.close(r))]);delete process.env.WAI_MAO_YA_ALLOW_PRIVATE_NETWORK;}
  });
  await test('template authorization does not survive a shop rebind', () => {
    const policy = require('./content-mode-policy');
    runtime.atomicWriteJson(policy.evidencePath('page'), {version:1,entity:'page',mode:'template',user_specified:true,instruction:'fixture explicit request',recorded_at:new Date().toISOString(),binding:mutation.bindingFingerprint()});
    assert(policy.readEvidence('page'));
    site.saveConfig('b.example','https://b.example/manager','other-fixture');
    assert.equal(policy.readEvidence('page'),null);
  });
  await test('multi-batch product dry-run waits for every batch and rejects invalid concurrency', () => {
    const {execFileSync}=require('child_process');
    const file=path.join(scratch,'products.ndjson');
    const records=Array.from({length:12},(_,i)=>({_id:String(i),title:'Fixture '+i,images:[{src:'https://example.org/image.webp'}],variants:[{price:1,qty:1}]}));
    fs.writeFileSync(file,records.map(x=>JSON.stringify(x)).join('\n'));
    const script=path.join(__dirname,'../product-file-import/import-file.js');
    const out=execFileSync(process.execPath,[script,file,'--dry-run','--chunk-size=2','--import-concurrency=2'],{encoding:'utf8',windowsHide:true,cwd:scratch});
    const summary=JSON.parse(out.slice(out.lastIndexOf('\n{')));
    assert.equal(summary.success,12);assert.equal(summary.total,12);assert.equal(summary.ok,true);
    assert.throws(()=>execFileSync(process.execPath,[script,file,'--dry-run','--import-concurrency=0'],{stdio:'pipe',windowsHide:true}));
    assert.equal(fs.existsSync(path.join(scratch,'temp')),false);
  });
  await test('an ambiguous product-create response is sent once and blocks resume', () => {
    const {spawnSync}=require('child_process');
    const report=path.join(scratch,'import-report.md'),confirm=path.join(scratch,'import-confirm.json'),progress=path.join(scratch,'import-progress.json');
    fs.writeFileSync(report,'fixture');runtime.atomicWriteJson(confirm,{reportFile:report,reportHash:require('crypto').createHash('sha256').update('fixture').digest('hex')});
    const file=path.join(scratch,'one-product.ndjson');fs.writeFileSync(file,JSON.stringify({_id:'one',title:'Fixture',images:[{src:'https://example.org/image.webp'}],variants:[{price:1}]}));
    const counter=path.join(scratch,'request-count');
    const script=path.join(__dirname,'../product-file-import/import-file.js');
    const source="const fs=require('fs');const api=require(process.argv[1]);api.post=async()=>{fs.appendFileSync(process.argv[2],'x');throw Error('fixture timeout')};const entry=process.argv[3];process.argv=[process.execPath,entry,...process.argv.slice(4)];require(entry);";
    // Capture the counter in the closure before replacing argv.
    const preload=source.replace("api.post=async()=>{fs.appendFileSync(process.argv[2],'x');", "const counter=process.argv[2];api.post=async()=>{fs.appendFileSync(counter,'x');");
    const args=['-e',preload,require.resolve('./api-client'),counter,script,file,'--use-network-images','--confirm-file='+confirm,'--progress='+progress];
    const first=spawnSync(process.execPath,args,{encoding:'utf8',windowsHide:true,cwd:scratch});assert.equal(first.status,2,first.stderr);assert.equal(fs.readFileSync(counter,'utf8'),'x');assert.equal(state(progress).products.one.status,'uncertain');
    const second=spawnSync(process.execPath,args,{encoding:'utf8',windowsHide:true,cwd:scratch});assert.equal(second.status,1);assert(second.stderr.includes('结果未知'));assert.equal(fs.readFileSync(counter,'utf8'),'x');
  });
  console.log(JSON.stringify({ok:true,tests:results.length,results},null,2));
}
main().catch(error=>{console.error(error.stack);process.exitCode=1;}).finally(()=>{
  if(path.dirname(scratch)===path.resolve(os.tmpdir())&&path.basename(scratch).startsWith('waimaoya-release-audit-'))fs.rmSync(scratch,{recursive:true,force:true});
});
