#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { detect: detectHostCapabilities } = require('./host-capabilities');

function canRun(file, args = ['--version']) {
  if (!file) return false;
  try {
    execFileSync(file, args, { stdio: 'pipe', timeout: 10000, windowsHide: true });
    return true;
  } catch (_) { return false; }
}

function findPython() {
  return require('./platform-tools').findPython();
}

function pythonModules(python, modules) {
  if (!python) return false;
  return canRun(python, ['-c', modules.map((name) => `import ${name}`).join(';')]);
}

function findBrowser() { return require('./platform-tools').findBrowser(); }

const nodeMajor = Number(process.versions.node.split('.')[0]);
const python = findPython();
const browser = findBrowser();
let resvg = false;
let lighthouse = false;
try { const {Resvg}=require('@resvg/resvg-js'); new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>').render().asPng(); resvg = true; } catch (_) {}
try { require.resolve('lighthouse'); lighthouse = true; } catch (_) {}

const checks = [
  { name: 'Node.js >= 18', kind: 'core', ok: nodeMajor >= 18, value: process.version },
  { name: '@resvg/resvg-js', kind: 'optional', ok: resvg, feature: 'SVG/icon rendering' },
  { name: 'Python', kind: 'optional', ok: !!python, value: python || '', feature: 'image and spreadsheet workflows' },
  { name: 'Pillow-WebP', kind: 'optional', ok: canRun(require('./platform-tools').findPython(['PIL']), ['-c','from PIL import features; assert features.check("webp")']), feature: 'image decode/encode/crop/compress' },
  { name: 'WebSocket', kind: 'optional', ok: typeof globalThis.WebSocket==='function', feature: 'Node CDP adapter; host browser is an alternative' },
  { name: 'openpyxl+pandas+xlrd+odfpy', kind: 'optional', ok: pythonModules(python, ['openpyxl', 'pandas', 'xlrd', 'odf']), feature: 'spreadsheet import/export' },
  { name: 'Chrome/Chromium/Edge', kind: 'optional', ok: !!browser, value: browser || '', feature: 'rendered visual QA' },
  { name: 'Lighthouse (local)', kind: 'optional', ok: lighthouse, feature: 'performance QA; never auto-downloads through npx' },
];
const coreOk = checks.filter((item) => item.kind === 'core').every((item) => item.ok);
const strict = process.argv.includes('--strict');
const ok = coreOk && (!strict || checks.every((item) => item.ok));
console.log(JSON.stringify({ ok, coreOk, strict, platform: process.platform, arch: process.arch, checks, host: detectHostCapabilities() }, null, 2));
if (!ok) process.exit(1);
