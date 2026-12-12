'use strict';
const fs=require('fs'),path=require('path');
const ALLOWED_ROOT=new Set(['SKILL.md','INSTALL.md','LICENSE','LICENSE.md','package.json','package-lock.json','config','docs','prompts','scripts','changelog','agents','assets','references']);
function excluded(rel){
 const parts=rel.split('/');
 if(!ALLOWED_ROOT.has(parts[0]))return true;
 if(parts.some(x=>['temp','memory','node_modules','.git','__pycache__'].includes(x.toLowerCase())))return true;
 if(/\.(?:pyc|zip|log)$/i.test(rel)||/(?:^|\/)[^/]*\.bak(?:\.|$)/i.test(rel))return true;
 if(/^scripts\/dev\//i.test(rel)||/(?:^|\/)[^/]*debug[^/]*\.js$/i.test(rel))return true;
 if(/^scripts\/theme\/test-[^/]*\.js$/i.test(rel))return true;
 return false;
}
function collect(root){
 const files=[],folded=new Set();
 function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const full=path.join(dir,e.name),rel=path.relative(root,full).replace(/\\/g,'/');
  if(excluded(rel))continue;
  if(/(?:^|\/)(?:\.env(?:\..*)?|\.npmrc|\.netrc|credentials?(?:\.[^/]+)?|id_rsa|id_ed25519)$|\.(?:pem|p12|pfx|key)$/i.test(rel))throw Error('Sensitive file is not distributable: '+rel);
  if(e.isSymbolicLink())throw Error('Distribution must not contain symlinks: '+rel);
  const key=rel.normalize('NFC').toLowerCase();if(folded.has(key))throw Error('Case/Unicode path collision: '+rel);folded.add(key);
  if(/[<>:"|?*\x00-\x1f]/.test(e.name)||/[. ]$/.test(e.name)||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(e.name))throw Error('Non-portable filename: '+rel);
  if(e.isDirectory())walk(full);else if(e.isFile())files.push({rel,full});else throw Error('Non-regular distribution entry: '+rel);
 }}
 walk(path.resolve(root));return files.sort((a,b)=>a.rel<b.rel?-1:a.rel>b.rel?1:0);
}
function actualPath(value){
 let p=path.resolve(value),tail=[];while(!fs.existsSync(p)){const parent=path.dirname(p);if(parent===p)break;tail.unshift(path.basename(p));p=parent;}return path.join(fs.realpathSync(p),...tail);
}
function assertOutput(root,output,overwrite=false){
 const rel=path.relative(actualPath(root),actualPath(output));
 if(rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel)))throw Error('ZIP output must be outside the Skill directory');
 if(path.extname(output).toLowerCase()!=='.zip')throw Error('Output must be a .zip file');
 if(fs.existsSync(output)&&!overwrite)throw Error('Output already exists; use --overwrite only when replacement is intended');
}
module.exports={ALLOWED_ROOT,excluded,collect,assertOutput};
