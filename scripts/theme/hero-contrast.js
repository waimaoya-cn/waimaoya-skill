'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

// Runs only in the locally controlled CDP browser, never through a read-only host DOM tool.
function inspectHero() {
  const rect = el => { const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; };
  const shown = el => { const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility==='visible'&&Number(s.opacity)>0&&r.width>0&&r.height>0; };
  const all = (s,r=document) => Array.from(r.querySelectorAll(s));
  const types=['slider','custom-content','image-banner','hero','image-with-text'];
  const hero=all('.f-section',document.querySelector('main,.f-main,#main,.main-content')||document.body).find(el=>shown(el)&&types.includes((el.getAttribute('data-section-type')||'').toLowerCase()));
  if(!hero)return {error:'No hero available for contrast measurement'};
  const scope=hero.querySelector('.swiper-slide-active')||hero;
  const titles=all('h1,h2,h3,.f-slide__title,.f-richtext__title',scope).filter(el=>shown(el)&&el.textContent.trim());
  if(!titles.length){const fallback=scope.querySelector('.f-richtext');if(fallback&&shown(fallback)&&fallback.textContent.trim())titles.push(fallback);}
  const selector=el=>{const parts=[];while(el&&el.nodeType===1){let i=1,p=el;while((p=p.previousElementSibling))i++;parts.unshift(el.tagName.toLowerCase()+':nth-child('+i+')');el=el.parentElement;}return parts.join(' > ');};
  const targets=titles.map(el=>{
    const cs=getComputedStyle(el),range=document.createRange();range.selectNodeContents(el);
    const rects=Array.from(range.getClientRects()).filter(r=>r.width>0&&r.height>0).map(r=>({x:r.x,y:r.y,w:r.width,h:r.height}));
    const unsupported=[];
    for(let p=el;p;p=p.parentElement){const st=getComputedStyle(p);if(Number(st.opacity)!==1||st.filter!=='none'||st.mixBlendMode!=='normal')unsupported.push('opacity/filter/blend');}
    const color=cs.webkitTextFillColor||cs.color;
    if(cs.textShadow!=='none'||parseFloat(cs.webkitTextStrokeWidth)>0)unsupported.push('text shadow/stroke');
    for(const child of all('*',el).filter(x=>x.textContent.trim())){const st=getComputedStyle(child);if((st.webkitTextFillColor||st.color)!==color||st.fontSize!==cs.fontSize||st.fontWeight!==cs.fontWeight)unsupported.push('mixed descendant text styles');}
    return {selector:selector(el),styleAttribute:el.getAttribute('style'),text:el.textContent.trim(),color,fontSize:parseFloat(cs.fontSize),fontWeight:parseInt(cs.fontWeight,10),rects,unsupported:[...new Set(unsupported)]};
  });
  const ancestors=[];for(let el=scope;el;el=el.parentElement)ancestors.push(el);
  const layers=[...ancestors,...all('*',scope)].filter(shown).map(el=>{const st=getComputedStyle(el);return {tag:el.tagName,rect:rect(el),background:st.background,transform:st.transform,image:el.tagName==='IMG'?{src:el.currentSrc||el.src,complete:el.complete,width:el.naturalWidth,height:el.naturalHeight}:null};});
  const unsupported=[];
  if(scope.querySelector('video,canvas'))unsupported.push('dynamic video/canvas background');
  if(layers.some(x=>x.image&&(!x.image.complete||!x.image.width)))unsupported.push('image not loaded');
  return {url:location.href,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scrollX,scrollY},sectionId:hero.getAttribute('data-section-id'),targets,layers,unsupported};
}

function opaqueRgb(value) {
  const m=String(value||'').match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if(!m||m[4]!==undefined&&Number(m[4])!==1)return null;
  const rgb=m.slice(1,4).map(Number);return rgb.every(v=>Number.isFinite(v)&&v>=0&&v<=255)?rgb:null;
}
function requiredRatio(target) { return target.fontSize>=24 || target.fontSize>=56/3&&target.fontWeight>=700 ? 3 : 4.5; }
function luminance(rgb){return rgb.map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[0.2126,0.7152,0.0722][i],0);}
function ratio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
const fingerprint=value=>digest(JSON.stringify(value));
let python;
function resolvePython(){if(python)return python;for(const command of [process.env.PYTHON_BIN,process.env.PYTHON,'python3','python','py'].filter(Boolean)){const r=spawnSync(command,['-c','from PIL import Image'],{encoding:'utf8',windowsHide:true,timeout:10000});if(r.status===0){python=command;return command;}}throw Error('Python with Pillow unavailable; contrast remains unverified');}
const MEASURE_PY=String.raw`
import json,sys,math
from PIL import Image,ImageChops,ImageDraw
d=json.loads(sys.stdin.buffer.read().decode('utf-8'))
im=[Image.open(d[k]).convert('RGB') for k in ['visible','background','restored']]
if any(x.size!=im[0].size for x in im): raise ValueError('Screenshot sizes differ')
if im[0].size!=(d['width'],d['height']): raise ValueError('Screenshot size does not match CSS viewport; DPR must be 1')
if ImageChops.difference(im[0],im[2]).getbbox(): raise ValueError('Original and restored screenshots differ; page not stable')
mask=Image.new('L',im[0].size,255); draw=ImageDraw.Draw(mask)
for t in d['targets']:
 for r in t['rects']:
  x,y,w,h=r['x'],r['y'],r['w'],r['h']
  if not all(math.isfinite(v) for v in [x,y,w,h]) or w<=0 or h<=0 or x<0 or y<0 or x+w>d['width'] or y+h>d['height']: raise ValueError('Text rectangle outside viewport or invalid')
  draw.rectangle((math.floor(x)-2,math.floor(y)-2,math.ceil(x+w)+2,math.ceil(y+h)+2),fill=0)
diff=ImageChops.difference(im[0],im[1]); diff.paste((0,0,0),(0,0),ImageChops.invert(mask))
if diff.getbbox(): raise ValueError('Pixels outside title rectangles changed during text masking')
linear=[v/255/12.92 if v/255<=0.04045 else ((v/255+0.055)/1.055)**2.4 for v in range(256)]
def lum(rgb): return sum(linear[v]*w for v,w in zip(rgb,[.2126,.7152,.0722]))
rows=[]
for t in d['targets']:
 fg=lum(t['rgb']); lowest=22; count=0; worst=None
 for r in t['rects']:
  box=(math.floor(r['x']),math.floor(r['y']),math.ceil(r['x']+r['w']),math.ceil(r['y']+r['h']))
  crop=im[1].crop(box)
  for pixel in crop.getdata():
   bg=lum(pixel); value=(max(fg,bg)+.05)/(min(fg,bg)+.05); count+=1
   if value<lowest: lowest=value;worst=list(pixel)
 if not count: raise ValueError('No sampled background pixels')
 rows.append({'selector':t['selector'],'text':t['text'],'minimumRatio':lowest,'requiredRatio':t['requiredRatio'],'sampledPixels':count,'worstBackgroundRgb':worst,'ok':lowest>=t['requiredRatio']})
print(json.dumps({'targets':rows,'ok':all(r['ok'] for r in rows),'outsideTextPixelsUnchanged':True,'restoredPixelsIdentical':True}))
`;
function measureFiles(input){const r=spawnSync(resolvePython(),['-c',MEASURE_PY],{input:JSON.stringify(input),encoding:'utf8',windowsHide:true,timeout:30000,maxBuffer:1024*1024});if(r.status!==0)throw Error(String(r.stderr||r.error||'Pixel measurement failed').trim().slice(-700));return JSON.parse(r.stdout);}

async function captureHeroContrast(send, data, options) {
  if(!data.hero)return null;
  const evidence={version:2,method:'local-cdp-background-pixels',themeId:String(options.themeId),observedAt:new Date().toISOString(),ok:false,status:'unknown',websiteWrites:0,waits:{}};
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text||'DOM evaluation failed');return r.result?.value;};
  const inspect='('+inspectHero.toString()+')()';
  const styleMarker='__waimaoyaContrast_'+crypto.randomBytes(8).toString('hex');
  const out=path.join(options.outputDir,'contrast-'+options.viewport+'-'+Date.now());fs.mkdirSync(out,{recursive:true});
  const shape=o=>({viewport:o.viewport,sectionId:o.sectionId,layers:o.layers,targets:o.targets.map(t=>({selector:t.selector,text:t.text,fontSize:t.fontSize,fontWeight:t.fontWeight,rects:t.rects}))});
  // Observe actual computed state; do not disable transitions or force animations to finish.
  // A bounded stable window prevents initial fades and delayed masking from being mistaken
  // for permanent transparency. Persistent unsupported states still fail as unknown.
  const waitStable=async(phase,accept,field)=>{
    const started=Date.now(),timeoutMs=5000,stableMs=200;
    const state=evidence.waits[phase]={timeoutMs,stableMs,polls:0,elapsedMs:0,stable:false,lastProblem:null};
    let lastFingerprint=null,stableSince=0;
    while(true){
      const snapshot=await evaluate(inspect),now=Date.now();
      state.polls++;state.elapsedMs=now-started;evidence[field]=snapshot;
      const problem=accept(snapshot);state.lastProblem=problem||null;
      if(!problem){const key=fingerprint(snapshot);if(key!==lastFingerprint){lastFingerprint=key;stableSince=now;}if(now-stableSince>=stableMs){state.stable=true;state.fingerprint=key;return snapshot;}}
      else{lastFingerprint=null;stableSince=0;}
      if(now-started>=timeoutMs)throw Error(phase+' did not stabilize: '+(problem||'DOM/geometry/style keeps changing'));
      await new Promise(resolve=>setTimeout(resolve,75));
    }
  };
  const ready=s=>{
    if(s.error||s.unsupported?.length||!s.targets?.length)return s.error||s.unsupported?.join('; ')||'No visible hero title';
    if(s.viewport.dpr!==1)return 'DPR other than 1 is not supported for deterministic pixel coordinates';
    for(const t of s.targets)if(!opaqueRgb(t.color)||!Number.isFinite(t.fontSize)||!Number.isFinite(t.fontWeight)||t.unsupported.length||!t.rects.length)return 'Unsupported title style or missing geometry: '+t.text;
    return null;
  };
  let before, originalSnapshot, masked=false;
  try{
    before=await waitStable('original',ready,'domBefore');evidence.domBefore=before;evidence.fingerprint=fingerprint(before);originalSnapshot=JSON.parse(JSON.stringify(before));
    if(before.error||before.unsupported.length||!before.targets.length)throw Error(before.error||before.unsupported.join('; ')||'No visible hero title');
    if(before.viewport.dpr!==1)throw Error('DPR other than 1 is not supported for deterministic pixel coordinates');
    for(const t of before.targets){t.rgb=opaqueRgb(t.color);t.requiredRatio=requiredRatio(t);if(!t.rgb||!Number.isFinite(t.fontSize)||!Number.isFinite(t.fontWeight)||t.unsupported.length||!t.rects.length)throw Error('Unsupported title style or missing geometry: '+t.text);}
    const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true});const file=path.join(out,name+'.png');fs.writeFileSync(file,Buffer.from(r.data,'base64'));return {file,sha256:digest(fs.readFileSync(file))};};
    evidence.visibleScreenshot=await shot('visible');
    masked=true;
    await evaluate(`(() => {const sheet=document.createElement('style');window[${JSON.stringify(styleMarker)}]=sheet;sheet.textContent=${JSON.stringify(before.targets.flatMap(t=>[t.selector,t.selector+' *']).join(','))}+'{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}';document.head.appendChild(sheet);return true;})()`);
    await waitStable('masked',during=>{
      if(during.error||!during.targets?.length)return during.error||'No visible hero title while masking';
      if(during.targets.some(t=>!/^rgba\([^)]*,\s*0\)$/.test(t.color)))return 'Temporary stylesheet could not fully hide title ink';
      if(fingerprint(shape(before))!==fingerprint(shape(during)))return 'Layout/text/background source changed while hiding text';
      return null;
    },'domDuring');
    evidence.backgroundScreenshot=await shot('background');
  }catch(e){evidence.problem=e.message;evidence.captureProblem=e.message;}
  finally{
    if(masked){try{
      evidence.stylesheetRemoved=await evaluate(`(() => {const sheet=window[${JSON.stringify(styleMarker)}];if(sheet)sheet.remove();delete window[${JSON.stringify(styleMarker)}];return !sheet||!sheet.isConnected;})()`);
      if(!evidence.stylesheetRemoved)throw Error('Temporary stylesheet still connected');
      await waitStable('restored',after=>fingerprint(originalSnapshot)===fingerprint(after)?null:'DOM/source/style state differs after restoration','domAfter');
      evidence.stylesRestored=true;
    }catch(e){evidence.stylesRestored=false;evidence.restorationProblem=e.message;evidence.problem=(evidence.captureProblem?evidence.captureProblem+'; ':'')+'Style restoration failed: '+e.message;}}
  }
  try{
    if(evidence.problem)throw Error(evidence.problem);
    const after=evidence.domAfter;
    // Strip derived pixel-math fields before comparing to the original browser snapshot.
    const original=JSON.parse(JSON.stringify(before));for(const t of original.targets){delete t.rgb;delete t.requiredRatio;}
    if(fingerprint(original)!==fingerprint(after))throw Error('DOM/source/style state differs after restoration');
    const restored=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true}),file=path.join(out,'restored.png');fs.writeFileSync(file,Buffer.from(restored.data,'base64'));evidence.restoredScreenshot={file,sha256:digest(fs.readFileSync(file))};
    evidence.measurement=measureFiles({visible:evidence.visibleScreenshot.file,background:evidence.backgroundScreenshot.file,restored:file,width:before.viewport.width,height:before.viewport.height,targets:before.targets});
    evidence.ok=evidence.measurement.ok;evidence.status=evidence.ok?'pass':'low-contrast';
  }catch(e){evidence.ok=false;evidence.status='unknown';evidence.problem=e.message;}
  // 实际页面 URL 含短期预览凭证；数值比对完成后再清理长期证据，不能将凭证写入报告。
  const safeEvidence=require('./preview-url').redactPreviewEvidence(evidence);
  const file=path.join(out,'evidence.json');fs.writeFileSync(file,JSON.stringify(safeEvidence,null,2));
  data.hero.contrast={method:evidence.method,status:evidence.status,ok:evidence.ok,evidenceFile:file,evidenceSha256:digest(fs.readFileSync(file)),problem:evidence.problem,targets:evidence.measurement?.targets||[]};
  return safeEvidence;
}
function contrastProblem(hero){const c=hero.contrast;if(!c||c.method!=='local-cdp-background-pixels'||!c.evidenceFile||!c.evidenceSha256)return '文字对比未验证：需要实际背景像素证据，不能仅凭文字颜色或遮罩推断';if(c.status==='pass'&&c.ok&&c.targets?.length&&c.targets.every(t=>Number.isFinite(t.minimumRatio)&&t.minimumRatio>=t.requiredRatio&&t.requiredRatio>=3&&t.sampledPixels>0))return null;if(c.status==='low-contrast')return '文字对比不足：'+c.targets.filter(t=>!t.ok).map(t=>t.minimumRatio.toFixed(3)+':1 < '+t.requiredRatio+':1').join('; ');return '文字对比未验证：'+(c.problem||'缺少完整或稳定证据');}
module.exports={inspectHero,opaqueRgb,requiredRatio,luminance,ratio,measureFiles,captureHeroContrast,contrastProblem};
