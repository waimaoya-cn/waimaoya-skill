'use strict';
const assert = require('assert');
const {createPreviewClient, PARAMETER, API_PATH, assertPreviewState, navigatePreview} = require('./preview-url');
(async () => {
  let now=0, calls=0, site='one';
  const data={shop_id:15, public_url:'https://shop.example.com', parameter_name:PARAMETER,
    parameter_value:'abc.'+'a'.repeat(64), server_time:1000, expires_in:14400, expires_at:15400, refresh_after:13800};
  const client=createPreviewClient({clock:()=>now, binding:()=>({site}), request:async(method,path)=>{
    assert.equal(method,'POST'); assert.equal(path,API_PATH); calls++; return {code:200,data};
  }});
  await Promise.all([client.credential(),client.credential()]); assert.equal(calls,1);
  const first=await client.previewUrl(null,null,'/products/item?a=1#details',{live:true});
  const second=await client.previewUrl(null,null,'/',{live:true});
  assert.notEqual(new URL(first).searchParams.get('key'),new URL(second).searchParams.get('key'));
  assert.equal(new URL(first).hash,'#details'); assert.equal(new URL(first).searchParams.get('a'),'1');
  now=13799000; await client.credential(); assert.equal(calls,1);
  now=13800000; await client.credential(); assert.equal(calls,2);
  site='two'; await client.credential(); assert.equal(calls,3);
  await assert.rejects(client.previewUrl(1,'https://evil.example/','/'));
  await assert.rejects(client.previewUrl(1,null,'https://evil.example/'));
  await assert.rejects(client.previewUrl(1,null,'/apimanager666/'));
  const nonce=new URL(first).searchParams.get('key');
  assertPreviewState('active',nonce,first);
  assert.throws(()=>assertPreviewState('active','old',first));
  assert.throws(()=>assertPreviewState('expired',nonce,first),e=>e.code==='expired');
  assert.throws(()=>assertPreviewState('access_required',nonce,first),e=>e.code==='access_required');
  const broken=createPreviewClient({binding:()=>({site}),request:async()=>({code:403})});
  await assert.rejects(broken.credential());
  const {fetchHtml} = require('./fetch-preview-html');
  const server = require('http').createServer((req,res)=>{
    if(req.url==='/large') return res.end('x'.repeat(256));
    if(req.url==='/slow') { res.write('partial'); return; }
    if(req.url==='/cut') { res.writeHead(200,{'Content-Length':'1000'});res.write('partial');setImmediate(()=>res.destroy());return; }
    res.end('ok');
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try {
    const root='http://127.0.0.1:'+server.address().port;
    assert.equal((await fetchHtml(root,1000)).html,'ok');
    assert.equal((await fetchHtml(root+'/large',1000,32)).reason,'too_large');
    assert.equal((await fetchHtml(root+'/slow',50)).reason,'timeout');
    assert.equal((await fetchHtml(root+'/cut',1000)).ok,false);
  } finally { await new Promise(r=>server.close(r)); }
  let wall=1000, wakeCalls=0;
  const sleepClient=createPreviewClient({clock:()=>0,wallClock:()=>wall,binding:()=>({site}),request:async()=>{
    wakeCalls++; return {code:200,data};
  }});
  await sleepClient.credential(); wall+=14400000; await sleepClient.credential(); assert.equal(wakeCalls,2);
  wall=0; await sleepClient.credential(); assert.equal(wakeCalls,3);
  await assert.rejects(client.previewUrl(0,null,'/'));
  await assert.rejects(client.previewUrl(null,null,'/?oseid=old',{live:true}));
  await assert.rejects(client.previewUrl(2,null,'/?section_preview_key=header'));
  await assert.rejects(client.previewUrl(2,null,'/?oseid[]=old'));
  const state={href:first,ready:'complete',status:'active',nonce};
  const dependencies={previewUrl:async()=>first,pause:async()=>{}};
  const send=async(method)=>method==='Page.navigate'?{}:{result:{value:state}};
  await navigatePreview(send,null,null,'',{},dependencies);
  let contextSwitches=0;
  await navigatePreview(async(method)=>{
    if(method==='Page.navigate') return {};
    if(contextSwitches++===0) throw new Error('Execution context was destroyed.');
    return {result:{value:state}};
  },null,null,'',{},dependencies);
  assert.equal(contextSwitches,2);
  await assert.rejects(navigatePreview(async()=>{throw new Error('Connection closed');},null,null,'',{},dependencies));
  state.ready='loading'; await assert.rejects(navigatePreview(send,null,null,'',{},dependencies));
  state.ready='complete'; state.nonce='old'; await assert.rejects(navigatePreview(send,null,null,'',{},dependencies));
  state.nonce=nonce; state.status='expired';
  let navigations=0;
  await navigatePreview(async(method)=>{
    if(method==='Page.navigate'){navigations++;return {};}
    return {result:{value:{...state,status:navigations===1?'expired':'active'}}};
  },null,null,'',{},dependencies);
  assert.equal(navigations,2);
  await assert.rejects(navigatePreview(send,null,null,'',{},dependencies));
  console.log('PASS: preview credential reuse, renewal, binding isolation, fresh nonce, URL safety and stale/error detection');
})().catch(e=>{console.error(e);process.exitCode=1;});
