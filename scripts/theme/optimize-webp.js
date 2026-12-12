'use strict';
require('../base/runtime-context'); // Map temp/... arguments before invoking Python.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
function assertWebpBuffer(b){
  if(!Buffer.isBuffer(b)||b.length<20||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||
    b.readUInt32LE(4)!==b.length-8||!['VP8 ','VP8L','VP8X'].includes(b.toString('ascii',12,16)))throw Error('Image must be real WebP bytes, not a renamed JPG/PNG');
  return true;
}
function assertWebpUpload(body){
  if(body?.img_url)throw Error('Decoration requires local WebP decoding/optimization/review before upload; preprocess the authorized source, do not pass an unchecked URL');
  const raw=String(body?.image_base64encode||'').replace(/^data:image\/webp;base64,/,'');
  assertWebpBuffer(Buffer.from(raw,'base64'));
  if(!/\.webp$/i.test(body?.image_name||''))throw Error('WebP upload must use a .webp filename');
}
function resolvePython(){
  for(const exe of require('../base/platform-tools').pythonCandidates()){
    const r=spawnSync(exe,['-c','from PIL import Image, features; assert features.check("webp")'],{encoding:'utf8',windowsHide:true,timeout:10000});
    if(r.status===0)return exe;
  }
  throw Error('Python/Pillow with WebP support unavailable. Configure PYTHON_BIN; keep image pending, continue independent work.');
}
function main(){
  const args=process.argv.slice(2);
  if(args.includes('--help')||args.includes('--dry-run')){console.log('optimize-webp.js --input=<local> --out=<temp/output.webp> [--max-width=N --max-height=N | --width=N --height=N] [--target-kb=200] [--lossless]');return;}
  const py=resolvePython(),r=spawnSync(py,[path.join(__dirname,'optimize-webp.py'),...args],{encoding:'utf8',windowsHide:true,timeout:120000});
  if(r.status!==0)throw Error(r.stderr||r.stdout||'WebP normalization failed');
  console.log(r.stdout.trim());
}
module.exports={assertWebpBuffer,assertWebpUpload,resolvePython};
if(require.main===module){try{main();}catch(e){console.error(e.message);process.exitCode=2;}}
