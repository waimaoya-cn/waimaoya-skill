/** Compatibility helper for the session-scoped temp directory. */
const fs = require('fs');
const path = require('path');
const { getTempRoot } = require('./runtime-context');

function ensureTempDir() {
  const dir = getTempRoot();
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

module.exports = { ensureTempDir };
