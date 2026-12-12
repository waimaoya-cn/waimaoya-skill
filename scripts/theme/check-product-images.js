'use strict';
// Read-only URL checks: current shop attachment URL and fully paged product data.
const api=require('../base/api-client'),runtime=require('../base/runtime-context');
function resolveImageUrl(src,attachmentUrl){
 if(!src)return '';
 const url=/^https?:\/\//i.test(src)?new URL(src):new URL(src,new URL(attachmentUrl).href.replace(/\/?$/,'/'));
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('Unsupported image URL');
 return url.href;
}
async function probe(value,{fetchImpl=fetch,validate=require('../base/network-policy').assertPublicHttpUrl}={}){
 let url=value,method='HEAD';
 for(let redirects=0;redirects<6;redirects++){
  await validate(url);
  const r=await fetchImpl(url,{method,redirect:'manual',signal:AbortSignal.timeout(8000),headers:method==='GET'?{Range:'bytes=0-0'}:{}});
  if(r.body)await r.body.cancel();
  if([301,302,303,307,308].includes(r.status)){const next=r.headers.get('location');if(!next)throw Error('Redirect location missing');url=new URL(next,url).href;continue;}
  if(method==='HEAD'&&[405,501].includes(r.status)){method='GET';continue;}
  return {status:r.status};
 }
 throw Error('Too many image redirects');
}
async function inspect(collectionId,{request=(...x)=>api.request(...x),head=probe}={}){
 if(!Number.isSafeInteger(Number(collectionId))||Number(collectionId)<=0)throw Error('Actual collection ID required');
 const base=await request('GET','/api/skill/base/get-site-base-url');
 if(base?.code!==200||!base.data?.attachment_url)throw Error('Cannot read current shop attachment URL');
 const list=[],seen=new Set();let total=null;
 for(let page=1;page<=10000;page++){
  const r=await request('GET','/api/skill/product-collection/get-collect-product-list?collection_id='+collectionId+'&pageNum='+page+'&pageSize=100');
  if(r?.code!==200||!Array.isArray(r.data?.list)||!Number.isSafeInteger(Number(r.data.total))||Number(r.data.total)<0)throw Error('Cannot read complete collection products');
  if(total!==null&&total!==Number(r.data.total))throw Error('Collection changed during pagination');
  total=Number(r.data.total);
  for(const item of r.data.list){const p=item.product||item,id=Number(p.id);if(!Number.isSafeInteger(id)||id<=0||seen.has(id))throw Error('Invalid or repeated product pagination');seen.add(id);list.push(p);}
  if(list.length===total)break;
  if(!r.data.list.length||list.length>total||page===10000)throw Error('Incomplete product pagination');
 }
 const checked=[],broken=[];
 for(const p of list){const src=typeof p.image==='string'?p.image:p.image?.src;
  if(!src){broken.push({id:p.id,reason:'no-image'});continue;}
  try{const url=resolveImageUrl(src,base.data.attachment_url),h=await head(url),result={id:p.id,title:p.title,url,status:h.status};checked.push(result);if(h.status<200||h.status>=300)broken.push(result);}
  catch(e){broken.push({id:p.id,reason:e.message});}
 }
 return {collectionId,total,checked,broken,ok:broken.length===0&&list.length>0,empty:list.length===0};
}
async function main(){
 const args=process.argv.slice(2);if(args.includes('--help')){console.log('check-product-images.js <collection_id> [--vision]; --qwen is a legacy alias, never selects a third-party model');return;}
 const id=Number(args.find(x=>/^[1-9]\d*$/.test(x)));if(!Number.isSafeInteger(id)||id<=0)throw Error('Actual collection ID required');
 const report=await inspect(id),vision=args.includes('--vision')||args.includes('--qwen');
 if(vision){const file=runtime.tempPath('product-image-review',String(id)+'.json');runtime.atomicWriteJson(file,{version:1,engine:'host_ai_model',status:'pending',jobs:report.checked.slice(0,6),instructions:'Use host vision to compare actual images against current product data. This manifest is not a visual pass. Do not auto-discover external Skills.'});report.visualReview={status:'pending',tasks:file};}
 console.log(JSON.stringify(report,null,2));process.exitCode=!report.ok?2:vision?3:0;
}
module.exports={resolveImageUrl,probe,inspect};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=2;});
