#!/usr/bin/env node
/** 确定性白名单 ZIP 构建器（零第三方依赖）。 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const {collect,assertOutput}=require('./distribution-files');
const outArg=process.argv.find(x=>x.startsWith('--out='));
const OUT=path.resolve(outArg?outArg.slice(6):path.join(require('os').tmpdir(),require('../../package.json').name+'-releases',require('../../package.json').name+'.zip'));
const OVERWRITE=process.argv.includes('--overwrite');

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function writeZip(files, output) {
  if (files.length > 0xffff) throw new Error(`ZIP32 文件数上限为 65535，当前 ${files.length}；请启用 ZIP64 构建器`);
  const local = [];
  const central = [];
  let offset = 0;
  const fixedDate = 0x0021; // 1980-01-01
  const fixedTime = 0;
  for (const file of files) {
    const name = Buffer.from(file.rel, 'utf8');
    const raw = fs.readFileSync(file.full);
    const compressed = zlib.deflateRawSync(raw, { level: 9 });
    if (raw.length > 0xffffffff || compressed.length > 0xffffffff || offset > 0xffffffff) {
      throw new Error(`ZIP32 大小上限被 ${file.rel} 触发；请启用 ZIP64 构建器`);
    }
    const crc = crc32(raw);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0x0800, 6);
    header.writeUInt16LE(8, 8);
    header.writeUInt16LE(fixedTime, 10);
    header.writeUInt16LE(fixedDate, 12);
    header.writeUInt32LE(crc, 14);
    header.writeUInt32LE(compressed.length, 18);
    header.writeUInt32LE(raw.length, 22);
    header.writeUInt16LE(name.length, 26);
    local.push(header, name, compressed);

    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0);
    c.writeUInt16LE(20, 4);
    c.writeUInt16LE(20, 6);
    c.writeUInt16LE(0x0800, 8);
    c.writeUInt16LE(8, 10);
    c.writeUInt16LE(fixedTime, 12);
    c.writeUInt16LE(fixedDate, 14);
    c.writeUInt32LE(crc, 16);
    c.writeUInt32LE(compressed.length, 20);
    c.writeUInt32LE(raw.length, 24);
    c.writeUInt16LE(name.length, 28);
    c.writeUInt32LE(0, 38);
    c.writeUInt32LE(offset, 42);
    central.push(c, name);
    offset += header.length + name.length + compressed.length;
  }
  const centralBuffer = Buffer.concat(central);
  if (centralBuffer.length > 0xffffffff || offset > 0xffffffff) throw new Error('ZIP32 中央目录超过 4 GiB；请启用 ZIP64 构建器');
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralBuffer.length, 12);
  end.writeUInt32LE(offset, 16);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const tmp=path.join(path.dirname(output),'.'+path.basename(output)+'.'+process.pid+'.'+require('crypto').randomBytes(6).toString('hex')+'.tmp');
  try {
    fs.writeFileSync(tmp, Buffer.concat([...local, centralBuffer, end]),{flag:'wx'});
    // COPYFILE_EXCL prevents a concurrent build from overwriting a new artifact.
    fs.copyFileSync(tmp,output,OVERWRITE?0:fs.constants.COPYFILE_EXCL);
  } finally { if(fs.existsSync(tmp))fs.unlinkSync(tmp); }
}

function main() {
assertOutput(ROOT,OUT,OVERWRITE);
execFileSync(process.execPath, [path.join(__dirname, 'selfcheck.js')], { stdio: 'inherit', windowsHide: true });
execFileSync(process.execPath, [path.join(__dirname, 'release-check.js'), `--root=${ROOT}`], { stdio: 'inherit', windowsHide: true });
const files = collect(ROOT);
if (files.filter((x) => x.rel.toLowerCase() === 'skill.md').length !== 1) throw new Error('发布包必须且只能包含一个根 SKILL.md');
writeZip(files, OUT);
console.log(JSON.stringify({ ok: true, output: OUT, entries: files.length, bytes: fs.statSync(OUT).size }, null, 2));

}
module.exports={crc32,writeZip};
if(require.main===module)main();
