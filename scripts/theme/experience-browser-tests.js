'use strict';
// Real Chromium/CDP fixture tests. Local HTTP only, no shop credentials or business mutations.
const fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),assert=require('assert');
const {spawn,spawnSync}=require('child_process');
const {buildExperienceExpr,evaluateExperience}=require('./experience-check');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'waimaoya-browser-qa-test-'));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=require('../base/platform-tools').findBrowser();
async function main(){
 if(!chrome||typeof WebSocket==='undefined')throw Error('Chrome and a Node runtime exposing WebSocket required for this browser test');
 const server=http.createServer((req,res)=>{
  const bad=req.url.startsWith('/bad'),body='<!doctype html><html lang="de"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:16px Arial}header{padding:20px}nav{display:flex;gap:24px}a{color:#123}main{padding:24px}'+(bad?'nav a:first-child{width:38px;white-space:normal}main{width:1800px}':'main > a{display:table;margin:12px 0;line-height:1.5}')+'@media(max-width:1100px){nav{display:none}}</style><header class="f-header"><nav><a class="f-menu__link--main" href="/">Products for professional buyers</a><a class="f-menu__link--main" href="/">About</a><a class="f-menu__link--main" href="/">Resources</a></nav></header><main><h1>Produkte und Beratung</h1><p>Klare Informationen zu unseren Produkten.</p>'+(bad?'<span>support@example.test</span><a href="mailto:">Email</a><a href="https://wa.me/123" target="_self">WhatsApp</a>':'<a href="mailto:support@example.test">support@example.test</a><a href="tel:+12025550123">+1 202 555 0123</a><a href="https://wa.me/12025550123" target="_blank" rel="noopener">WhatsApp</a>')+'</main></html>';
  res.writeHead(200,{'content-type':'text/html;charset=utf-8'});res.end(body);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const profile=path.join(root,'profile'),child=spawn(chrome,['--headless=new','--no-first-run','--disable-extensions','--disable-background-networking','--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{windowsHide:true,stdio:'ignore'});
 let ws;
 try{
  let port;for(let i=0;i<80;i++){const f=path.join(profile,'DevToolsActivePort');if(fs.existsSync(f)){port=Number(fs.readFileSync(f,'utf8').split(/\r?\n/)[0]);break;}await sleep(250);}
  if(!port)throw Error('Chrome did not start');
  let list, connectionError;
  for(let i=0;i<40;i++){
   try { const response=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(1500)}); if(!response.ok)throw Error('DevTools HTTP '+response.status);list=await response.json();if(list.some(x=>x.type==='page'))break; }
   catch(e){connectionError=e;}
   await sleep(250);
  }
  if(!list?.some(x=>x.type==='page'))throw Error('Local DevTools connection failed: '+(connectionError?.cause?.code||connectionError?.message||'no page'));
  ws=new WebSocket(list.find(x=>x.type==='page').webSocketDebuggerUrl);
  await new Promise((r,j)=>{const timer=setTimeout(()=>j(Error('Local WebSocket connection timed out')),10000);ws.onopen=()=>{clearTimeout(timer);r();};ws.onerror=e=>{clearTimeout(timer);j(Error('Local WebSocket connection failed'));};});
  let seq=0;const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},10000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));});
  await send('Page.enable');await send('Runtime.enable');
  const results=[];
  for(const width of [1440,768,390])for(const bad of [true,false]){
   const url='http://127.0.0.1:'+server.address().port+'/'+(bad?'bad':'fixed')+'?run='+Date.now();
   await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<1100});
   await send('Emulation.setTouchEmulationEnabled',{enabled:width<1100});
   await send('Page.navigate',{url});
   for(let i=0;i<40;i++){const r=await send('Runtime.evaluate',{expression:'document.readyState==="complete" && location.href === '+JSON.stringify(url),returnByValue:true});if(r.result?.value)break;await sleep(100);}
   const r=await send('Runtime.evaluate',{expression:buildExperienceExpr(),returnByValue:true});
   if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));
   const data=r.result.value,report=evaluateExperience(data);
   if(bad){assert(report.problems.some(p=>/overflow/.test(p)));assert(report.problems.some(p=>/contact|email|WhatsApp/.test(p)));if(width===1440)assert(report.problems.some(p=>/wraps/.test(p)));}
   else assert.deepEqual(report.problems,[]);
   const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
   const filename=width+'-'+(bad?'bad':'fixed')+'.png';fs.writeFileSync(path.join(root,filename),Buffer.from(shot.data,'base64'));
   results.push({width,bad,detected:report.problems.length,screenshot:filename,url});
  }
  fs.writeFileSync(path.join(root,'report.json'),JSON.stringify({ok:true,results},null,2));
  console.log(JSON.stringify({ok:true,browserChecks:results.length,root,results},null,2));
 }finally{
  if(ws)ws.close();server.closeAllConnections();await new Promise(r=>server.close(r));
  if(process.platform==='win32')spawnSync('taskkill',['/PID',String(child.pid),'/T','/F'],{windowsHide:true,stdio:'ignore',timeout:10000});else child.kill();
 }
}
main().catch(e=>{console.error(e.stack);process.exitCode=1;});
