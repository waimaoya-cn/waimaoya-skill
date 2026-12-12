'use strict';

const { execFileSync, spawn } = require('child_process');

/**
 * Parse the small, shell-free command syntax used by workflow registries.
 * Supports single/double quoted arguments and backslash-escaped quotes.
 * The result is always executed with shell:false.
 */
function parseCommandLine(input) {
  const source = String(input || '').trim();
  const args = [];
  let current = '';
  let quote = '';
  let started=false;
  for(let i=0;i<source.length;i++){
    const ch=source[i];
    if(quote){
      // Backslashes in quoted Windows paths are literal, except an escaped quote.
      if(ch==='\\' && source[i+1]===quote && i+2<source.length && !/\s/.test(source[i+2])){current+=quote;i++;continue;}
      if(ch===quote){quote='';continue;}
      current+=ch;continue;
    }
    if(ch==='"'||ch==="'"){quote=ch;started=true;continue;}
    if(/\s/.test(ch)){if(started){args.push(current);current='';started=false;}continue;}
    current+=ch;started=true;
  }
  if (quote) throw new Error('命令参数存在未闭合引号');
  if (started) args.push(current);
  if (!args.length) throw new Error('命令为空');
  return args;
}

function normalizeExecutable(file) {
  return /^(node|node\.exe)$/i.test(file) ? process.execPath : file;
}

function commandParts(commandLine, extraArgs = []) {
  const parsed = parseCommandLine(commandLine);
  return { file: normalizeExecutable(parsed[0]), args: [...parsed.slice(1), ...extraArgs] };
}

function spawnCommand(commandLine, extraArgs = [], options = {}) {
  const parts = commandParts(commandLine, extraArgs);
  return spawn(parts.file, parts.args, {
    windowsHide: true,
    ...options,
    shell: false,
  });
}

function execNodeSync(scriptFile, args = [], options = {}) {
  return execFileSync(process.execPath, [scriptFile, ...args.map(String)], {
    windowsHide: true,
    ...options,
  });
}

module.exports = { parseCommandLine, commandParts, spawnCommand, execNodeSync };
