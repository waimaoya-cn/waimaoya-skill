#!/usr/bin/env node
'use strict';
require('./legacy-compat').importLegacyEnvironment();

const assert=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'waimaoya-v5-portability-'));
process.env.WAI_MAO_YA_TEMP_DIR=path.join(scratch,'runtime');
process.env.WAI_MAO_YA_DATA_DIR=path.join(scratch,'data');
process.env.WAI_MAO_YA_SHARED_DIR=process.env.WAI_MAO_YA_DATA_DIR;
process.env.WAI_MAO_YA_SESSION='portability';
const results=[];
async function test(name,fn){await fn();results.push({name,ok:true});}
async function main(){
 const platform=require('./platform-tools'),runtime=require('./runtime-context'),dist=require('./distribution-files');
 await test('quoted Windows and Unicode paths preserve literal backslashes and empty arguments',()=>{
  const parse=require('./process-runner').parseCommandLine;
  assert.deepStrictEqual(parse(String.raw`node "C:\目录 with spaces\run.js" --out="D:\资料\out.json" ""`),['node','C:\\目录 with spaces\\run.js','--out=D:\\资料\\out.json','']);
  assert.deepStrictEqual(parse(String.raw`node "C:\trailing\"`),['node','C:\\trailing\\']);
  assert.throws(()=>parse('node "unclosed'),/引号/);
 });
 await test('Windows user-local Edge is discoverable without fixed user path',()=>{
  const browser='C:\\Users\\Sample\\Local\\Microsoft\\Edge\\Application\\msedge.exe';
  assert.equal(platform.findBrowser({platform:'win32',home:'C:\\Users\\Sample',env:{LOCALAPPDATA:'C:\\Users\\Sample\\Local'},exists:f=>f===browser}),browser);
 });
 await test('macOS per-user application discovery',()=>{
  const browser='/Users/sample/Applications/Chromium.app/Contents/MacOS/Chromium';
  assert.equal(platform.findBrowser({platform:'darwin',home:'/Users/sample',env:{},exists:f=>f===browser}),browser);
 });
 await test('Linux PATH and explicit paths are supported; absent browser is not invented',()=>{
  assert.equal(platform.findBrowser({platform:'linux',env:{PATH:'/custom/bin'},exists:f=>f==='/custom/bin/chromium'}),'/custom/bin/chromium');
  assert.equal(platform.findBrowser({platform:'linux',env:{CHROME_PATH:'/tmp/browser with spaces'},exists:f=>f==='/tmp/browser with spaces'}),'/tmp/browser with spaces');
  assert.equal(platform.findBrowser({platform:'linux',env:{},exists:()=>false}),'');
 });
 await test('Python explicit interpreter and optional WebSocket are capability gated',()=>{
  const calls=[];
  assert.equal(platform.findPython(['PIL'],{env:{PYTHON_BIN:'C:\\Python 专用\\python.exe'},spawnSync:(file,args)=>{calls.push([file,args]);return{status:0};}}),'C:\\Python 专用\\python.exe');
  assert(calls[0][1][1].includes('import PIL'));
  assert.throws(()=>platform.getWebSocket(null),/WebSocket/);
  const fake=function(){};assert.equal(platform.getWebSocket(fake),fake);
 });
 await test('even writable Skills default to external OS temp',()=>{
  const prev=process.env.WAI_MAO_YA_TEMP_DIR,agent=process.env.AGENT_TEMP_DIR;
  delete process.env.WAI_MAO_YA_TEMP_DIR;delete process.env.AGENT_TEMP_DIR;
  try{assert.equal(path.dirname(path.dirname(runtime.getTempRoot())),runtime.EXTERNAL_TEMP_ROOT);assert.equal(path.basename(runtime.EXTERNAL_TEMP_ROOT),require('../../package.json').name);}
  finally{process.env.WAI_MAO_YA_TEMP_DIR=prev;if(agent!==undefined)process.env.AGENT_TEMP_DIR=agent;}
 });
 await test('internal temp override is rejected before creating files',()=>{
  const prev=process.env.WAI_MAO_YA_TEMP_DIR;
  process.env.WAI_MAO_YA_TEMP_DIR=path.join(runtime.SKILL_ROOT,'temp','forbidden-portability-test');
  try{assert.throws(()=>runtime.getTempRoot(),/outside/);assert(!fs.existsSync(process.env.WAI_MAO_YA_TEMP_DIR));}
  finally{process.env.WAI_MAO_YA_TEMP_DIR=prev;}
 });
 await test('session traversal and link escapes are rejected',()=>{
  assert.throws(()=>runtime.tempPath('..','escape'),/越界/);
  const outside=path.join(scratch,'outside');fs.mkdirSync(outside);
  const link=path.join(runtime.getTempRoot(),'escape-link');
  fs.symlinkSync(outside,link,process.platform==='win32'?'junction':'dir');
  assert.throws(()=>runtime.tempPath('escape-link','payload'),/越界/);
  fs.unlinkSync(link);
 });
 const pkgRoot=path.join(scratch,'发布 源');fs.mkdirSync(path.join(pkgRoot,'docs'),{recursive:true});
 fs.writeFileSync(path.join(pkgRoot,'SKILL.md'),'skill');
 fs.writeFileSync(path.join(pkgRoot,'docs','guide.md'),'guide');
 for(const dir of ['temp','memory','node_modules']){fs.mkdirSync(path.join(pkgRoot,dir));fs.writeFileSync(path.join(pkgRoot,dir,'private.json'),'test only');}
 await test('package whitelist excludes runtime, dependencies and archives',()=>{
  fs.writeFileSync(path.join(pkgRoot,'docs','old.zip'),'not a deliverable');
  assert.deepStrictEqual(dist.collect(pkgRoot).map(x=>x.rel),['SKILL.md','docs/guide.md']);
 });
 await test('package rejects included symlinks instead of following them',()=>{
  const link=path.join(pkgRoot,'docs','linked');fs.symlinkSync(path.join(scratch,'outside'),link,process.platform==='win32'?'junction':'dir');
  try{assert.throws(()=>dist.collect(pkgRoot),/symlink/);}finally{fs.unlinkSync(link);}
 });
 await test('package output cannot be inside Skill or silently overwrite existing files',()=>{
  assert.throws(()=>dist.assertOutput(pkgRoot,path.join(pkgRoot,'docs','release.zip')),/outside/);
  const output=path.join(scratch,'existing.zip');fs.writeFileSync(output,'existing');
  assert.throws(()=>dist.assertOutput(pkgRoot,output),/already exists/);
  dist.assertOutput(pkgRoot,output,true);
 });
 await test('ZIP uses root files, UTF-8 filenames and valid CRC',()=>{
  const z=require('./build-package'),output=path.join(scratch,'包.zip');
  const files=dist.collect(pkgRoot);z.writeZip(files,output);const zip=fs.readFileSync(output);
  assert.equal(zip.readUInt32LE(0),0x04034b50);assert.equal(zip.readUInt16LE(6),0x800);
  const len=zip.readUInt16LE(26);assert.equal(zip.toString('utf8',30,30+len),'SKILL.md');
  assert.equal(z.crc32(Buffer.from('123456789')),0xcbf43926);
 });
 const images=require('../theme/check-product-images');
 await test('shop CDN, custom ports and absolute image hosts are preserved',()=>{
  assert.equal(images.resolveImageUrl('/diy/x.webp','https://assets.example.org:8443/'),'https://assets.example.org:8443/diy/x.webp');
  assert.equal(images.resolveImageUrl('x.webp','https://assets.example.org/base'),'https://assets.example.org/base/x.webp');
  assert.equal(images.resolveImageUrl('https://other.example.org/x.webp',''),'https://other.example.org/x.webp');
  assert.throws(()=>images.resolveImageUrl('file:///private','https://example.org/'),/Unsupported/);
 });
 await test('HEAD fallback and every redirect destination are checked',async()=>{
  const seen=[],methods=[],queue=[
   {status:302,location:'/next'}, {status:405}, {status:206}
  ];
  const r=await images.probe('https://example.org/a',{validate:async u=>seen.push(u),fetchImpl:async(u,o)=>{methods.push(o.method);const r=queue.shift();return{status:r.status,body:{cancel:async()=>{}},headers:{get:()=>r.location}};}});
  assert.equal(r.status,206);assert.deepStrictEqual(methods,['HEAD','HEAD','GET']);assert.equal(seen[1],'https://example.org/next');
 });
 function products(mockPage){return async(method,url)=>url.includes('get-site-base-url')?{code:200,data:{attachment_url:'https://assets.example.org/'}}:mockPage(new URL('https://example.org'+url).searchParams);}
 await test('collection image audit reads all pages and detects broken images',async()=>{
  const calls=[];const report=await images.inspect(51,{request:products(q=>{const page=Number(q.get('pageNum'));calls.push(page);return{code:200,data:{total:2,list:[{product:{id:page,title:'Product '+page,image:{src:'/diy/'+page+'.webp'}}}]}};}),head:async u=>({status:u.endsWith('2.webp')?404:200})});
  assert.deepStrictEqual(calls,[1,2]);assert.equal(report.total,2);assert.equal(report.broken.length,1);assert.equal(report.ok,false);
 });
 await test('pagination repetition, missing data and empty collections never falsely pass',async()=>{
  await assert.rejects(images.inspect(1,{request:products(()=>({code:200,data:{total:2,list:[{product:{id:1,image:'/x'}}]}})),head:async()=>({status:200})}),/repeated/);
  await assert.rejects(images.inspect(1,{request:products(()=>({code:200,data:{}}))}),/complete/);
  const report=await images.inspect(1,{request:products(()=>({code:200,data:{list:[],total:0}}))});assert.equal(report.ok,false);assert.equal(report.empty,true);
 });
 await test('host descriptions bind full paths and current bytes; stale or missing results fail',()=>{
  const vision=require('../theme/describe-local-images'),a=path.join(scratch,'a.png');fs.writeFileSync(a,'image fixture');
  const m=vision.makeManifest([a]),result={version:1,engine:'host_ai_model',model:'fixture-only',jobs:[{...m.jobs[0],description:'Test description'}]};
  assert.equal(vision.validateResults(m,result)[a],'Test description');
  assert.throws(()=>vision.validateResults(m,{...result,engine:'third_party'}),/contract/);
  fs.appendFileSync(a,'changed');
  assert.throws(()=>vision.validateResults(vision.makeManifest([a]),result),/stale/);
 });
 await test('WebP repair discovers actual template files and preserves blog business fields',()=>{
  const data=require('../theme/image-repair-data');
  assert.deepStrictEqual(data.themeJsonFiles({code:200,data:{tree:{final_tree:{templates:['home.json','collection.new-industry.json','checkout.json'],sections:['header-group.json','hero.liquid']}}}}),['templates/home.json','templates/collection.new-industry.json','sections/header-group.json']);
  const info={id:9,title:'Sample',collection_ids:[],is_published:2,author:'Sample author',product_ids:[51],description_json:[{text:'retain'}],description_json_status:1};
  const body=data.blogImagePayload(info,'/new.webp',100,80);assert.deepStrictEqual(body.collection_ids,[]);assert.equal(body.is_published,2);assert.equal(body.author,info.author);assert.deepStrictEqual(body.description_json,info.description_json);assert.equal(body.translate_type,3);
  assert.throws(()=>data.blogImagePayload({...info,collection_ids:undefined},'/x',1,1),/Incomplete/);
 });
 await test('offline image CLI help works from unrelated Unicode working directory',()=>{
  for(const script of ['check-product-images','describe-local-images','convert-webp']){
   const out=execFileSync(process.execPath,[path.join(__dirname,'..','theme',script+'.js'),'--help'],{cwd:scratch,encoding:'utf8',windowsHide:true});assert(out.includes(script+'.js'));
  }
 });
 console.log(JSON.stringify({ok:true,tests:results.length,results},null,2));
}
main().catch(e=>{console.error(JSON.stringify({ok:false,completed:results.length,error:e.stack},null,2));process.exitCode=1;})
.finally(()=>{if(path.dirname(scratch)===path.resolve(os.tmpdir())&&path.basename(scratch).startsWith('waimaoya-v5-portability-'))fs.rmSync(scratch,{recursive:true,force:true});});
