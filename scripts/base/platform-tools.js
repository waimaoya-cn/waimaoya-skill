'use strict';
require('./legacy-compat').importLegacyEnvironment();

// Capability discovery only: never starts a browser or searches another Agent's skill folders.
const fs=require('fs'),os=require('os'),path=require('path'),{spawnSync}=require('child_process');
function executable(candidate, options={}) {
  if(!candidate)return '';
  const platform=options.platform||process.platform,env=options.env||process.env,p=platform==='win32'?path.win32:path.posix;
  const exists=options.exists||((file)=>{try{return fs.statSync(file).isFile();}catch(_){return false;}});
  const hasPath=/[\\/]/.test(candidate),dirs=hasPath?['']:(env.PATH||env.Path||'').split(platform==='win32'?';':':').filter(Boolean);
  const suffixes=platform==='win32'&&!p.extname(candidate)?(env.PATHEXT||'.EXE;.CMD;.BAT').split(';'):[''];
  for(const dir of dirs)for(const ext of suffixes){const file=hasPath?candidate:p.join(dir,candidate+ext);if(exists(file))return file;}
  return '';
}
function browserCandidates(options={}) {
  const platform=options.platform||process.platform,env=options.env||process.env,home=options.home||os.homedir(),p=platform==='win32'?path.win32:path.posix;
  const out=[env.CHROME_PATH,env.CHROMIUM_PATH];
  if(platform==='win32')for(const root of [env.PROGRAMFILES,env.ProgramFiles,env['PROGRAMFILES(X86)'],env['ProgramFiles(x86)'],env.LOCALAPPDATA].filter(Boolean)){
    out.push(p.join(root,'Google','Chrome','Application','chrome.exe'),p.join(root,'Microsoft','Edge','Application','msedge.exe'),p.join(root,'Chromium','Application','chrome.exe'));
  }else if(platform==='darwin')for(const root of ['/Applications',p.join(home,'Applications')]){
    out.push(p.join(root,'Google Chrome.app','Contents','MacOS','Google Chrome'),p.join(root,'Microsoft Edge.app','Contents','MacOS','Microsoft Edge'),p.join(root,'Chromium.app','Contents','MacOS','Chromium'));
  }else out.push('/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/snap/bin/chromium');
  out.push('google-chrome','chromium','chromium-browser','chrome','msedge','microsoft-edge');
  return [...new Set(out.filter(Boolean))];
}
function findBrowser(options={}) {
  for(const candidate of browserCandidates(options)){const file=executable(candidate,options);if(file)return file;}
  return '';
}
function requireBrowser(){const file=findBrowser();if(!file)throw Error('No local Chrome/Chromium/Edge. Set CHROME_PATH or use the host browser; rendered QA remains unverified.');return file;}
function pythonCandidates(options={}) {
  const env=options.env||process.env;
  return [...new Set([env.PYTHON_BIN,env.WAI_MAO_YA_PYTHON,env.PYTHON,'python3','python',...((options.platform||process.platform)==='win32'?['py']:[])].filter(Boolean))];
}
function findPython(modules=[],options={}) {
  if(modules.some(x=>!/^[A-Za-z_][A-Za-z0-9_.]*$/.test(x)))throw Error('Invalid Python module name');
  const probe=['import sys','assert sys.version_info.major == 3',...modules.map(x=>'import '+x)].join('; ');
  for(const file of pythonCandidates(options)){const r=(options.spawnSync||spawnSync)(file,['-c',probe],{encoding:'utf8',windowsHide:true,timeout:10000});if(r.status===0)return file;}
  return '';
}
function getWebSocket(implementation=globalThis.WebSocket) {
  if(typeof implementation!=='function')throw Error('This CDP adapter requires a Node runtime with WebSocket; use a compatible runtime or the host browser. No QA result was produced.');
  return implementation;
}
module.exports={executable,browserCandidates,findBrowser,requireBrowser,pythonCandidates,findPython,getWebSocket};
