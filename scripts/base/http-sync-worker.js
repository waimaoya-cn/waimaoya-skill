'use strict';
const fs = require('fs');
const transport = require('./transport');
const { atomicWriteFile, assertExternalTemp } = require('./runtime-context');
async function execute(input) {
  const headers = {};
  // Result URLs may point to an unrelated CDN; only an explicitly trusted origin receives the key.
  if (input.apiKey && (input.method !== 'DOWNLOAD' || (input.authOrigin && new URL(input.url).origin === new URL(input.authOrigin).origin))) headers.Authorization = 'Bearer ' + input.apiKey;
  if (input.method === 'DOWNLOAD') {
    assertExternalTemp(input.outPath);
    const buffer = await transport.download(input.url, headers, input.timeoutS * 1000);
    atomicWriteFile(input.outPath, buffer);
    return { ok: true, bytes: buffer.length };
  }
  const result = await transport.request({ method: input.method, url: input.url, headers, body: input.body,
    timeoutMs: input.timeoutS * 1000, maxResponseBytes: 64 * 1024 * 1024 });
  if (!result.ok) return { _error: result._error || result.message, status: result.status };
  return JSON.parse(result._raw);
}
if (require.main === module) Promise.resolve().then(() => execute(JSON.parse(fs.readFileSync(0, 'utf8'))))
  .then(result => process.stdout.write(JSON.stringify(result)))
  .catch(error => { process.stdout.write(JSON.stringify({ _error: error.message })); process.exitCode = 1; });
module.exports = { execute };
