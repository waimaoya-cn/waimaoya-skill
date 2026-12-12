'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),runtime=require('../base/runtime-context');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const EXTS=new Set(['.jpg','.jpeg','.png','.webp','.gif','.avif']);
function collectFiles(input){
 const abs=path.resolve(input),st=fs.lstatSync(abs);if(st.isSymbolicLink())throw Error('Image input must not be a symlink');
 if(st.isFile())return EXTS.has(path.extname(abs).toLowerCase())?[abs]:[];
 const out=[];for(const e of fs.readdirSync(abs,{withFileTypes:true})){if(e.isSymbolicLink())continue;const file=path.join(abs,e.name);if(e.isDirectory())out.push(...collectFiles(file));else if(e.isFile()&&EXTS.has(path.extname(file).toLowerCase()))out.push(file);}return out.sort();
}
function makeManifest(files){return {version:1,type:'host-image-understanding',engine:'host_ai_model',jobs:files.map(file=>({path:file,sha256:hash(fs.readFileSync(file))})),instructions:'Actually inspect every image with the current host AI vision capability. Describe subjects and relevant limitations. Do not install or discover another Skill, call an unselected external model, or infer descriptions from filenames. Return version/engine/model and jobs[{path,sha256,description}].'};}
function validateResults(manifest,result){
 if(result?.version!==1||result.engine!=='host_ai_model'||!result.model||!Array.isArray(result.jobs))throw Error('Host AI result contract missing');
 if(result.jobs.length!==manifest.jobs.length)throw Error('Unexpected image result count');
 const output={};for(const job of manifest.jobs){const hits=result.jobs.filter(x=>x.path===job.path);if(hits.length!==1||hits[0].sha256!==job.sha256||typeof hits[0].description!=='string'||!hits[0].description.trim())throw Error('Missing/stale image description: '+job.path);output[job.path]=hits[0].description.trim();}return output;
}
function main(){
 const args=process.argv.slice(2);if(args.includes('--help')){console.log('describe-local-images.js <folder|image> [--results=<host-ai-results.json>]; exit 3=host vision work pending, 0=verified complete');return;}
 const input=args.find(x=>!x.startsWith('--'));if(!input)throw Error('Local image input required');
 const files=collectFiles(input);if(!files.length)throw Error('No supported images');
 const manifest=makeManifest(files),resultFile=args.find(x=>x.startsWith('--results='))?.slice(10);
 if(!resultFile){const file=runtime.tempPath('image-understanding','tasks.json');runtime.atomicWriteJson(file,manifest);console.log(JSON.stringify({status:'host_vision_required',tasks:file,count:files.length},null,2));process.exitCode=3;return;}
 const results=validateResults(manifest,JSON.parse(fs.readFileSync(runtime.resolveRuntimePath(resultFile),'utf8')));
 const file=runtime.tempPath('_image_descriptions.json');runtime.atomicWriteJson(file,results);
 console.log(JSON.stringify({ok:true,count:files.length,output:file},null,2));
}
module.exports={collectFiles,makeManifest,validateResults};
if(require.main===module)try{main();}catch(e){console.error(e.message);process.exitCode=2;}
