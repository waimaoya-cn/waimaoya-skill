'use strict';
const fs = require('fs');
const path = require('path');
const { STORE_ROOT } = require('./sample-store');
const { SITE_ATTACHMENT_MARKER } = require('../base/site-assets');
let paths;

function assetPath(value) {
  try { return new URL(value).pathname.toLowerCase(); } catch (_) { return ''; }
}

function samplePaths() {
  if (paths) return paths;
  paths = new Set();
  const scan = value => {
    if (typeof value === 'string') {
      for (const match of value.matchAll(/__SITE_ATTACHMENT_BASE__(\/[^\s"'<>);]+)/g)) {
        paths.add(assetPath('https://sample.invalid' + match[1]));
      }
    } else if (value && typeof value === 'object') Object.values(value).forEach(scan);
  };
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.json')) scan(JSON.parse(fs.readFileSync(full, 'utf8')));
    }
  };
  walk(path.join(STORE_ROOT, 'objects'));
  return paths;
}

function isUnchangedSampleAsset(value, attachmentBase) {
  if (typeof value !== 'string') return false;
  if (value.startsWith(SITE_ATTACHMENT_MARKER)) return true;
  try {
    return new URL(value).origin === new URL(attachmentBase).origin && samplePaths().has(assetPath(value));
  } catch (_) { return false; }
}

module.exports = { isUnchangedSampleAsset, samplePaths };
