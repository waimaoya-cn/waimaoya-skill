/** Shell-free synchronous bridge. Credentials and payload travel over stdin, never generated scripts. */
'use strict';
const fs = require('fs');
const path = require('path');
const { execNodeSync } = require('./process-runner');
function run(input) {
  return JSON.parse(execNodeSync(path.join(__dirname, 'http-sync-worker.js'), [], {
    input: JSON.stringify(input), encoding: 'utf8',
    timeout: (input.timeoutS + 15) * 1000, maxBuffer: 80 * 1024 * 1024,
  }));
}
function jsonRequest(method, url, apiKey, body, timeoutS) {
  try { return run({ method, url, apiKey, body, timeoutS }); }
  catch (_) { return { _error: 'HTTP helper failed or timed out; do not automatically replay a generation/write request' }; }
}
function curlPostSync(url, apiKey, body, timeoutS = 120) { return jsonRequest('POST', url, apiKey, body, timeoutS); }
function curlGetSync(url, apiKey, timeoutS = 30) { return jsonRequest('GET', url, apiKey, null, timeoutS); }
function downloadSync(url, apiKey, outPath, timeoutS = 90, options = {}) {
  if (typeof outPath !== 'string' || !outPath) throw Error('downloadSync requires an output path as its third argument');
  const result = run({ method: 'DOWNLOAD', url, apiKey, outPath: path.resolve(outPath), timeoutS, authOrigin: options.authOrigin });
  if (result._error) throw Error(result._error);
  return fs.readFileSync(outPath);
}
module.exports = { curlPostSync, curlGetSync, downloadSync };
