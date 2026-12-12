#!/usr/bin/env node
/** 用户明确确认后，将 api-call 生成的 pending challenge 标记为 confirmed。 */

const { confirmChallenge } = require('./mutation-policy');

const arg = process.argv.slice(2).find((x) => x.startsWith('--challenge='));
if (!arg) {
  console.error(JSON.stringify({ code: -1, message: '用法: node scripts/base/confirm-operation.js --challenge=<文件>' }));
  process.exit(2);
}

try {
  const result = confirmChallenge(arg.slice('--challenge='.length));
  console.log(JSON.stringify({ code: 200, confirmed: true, id: result.id, method: result.method, path: result.path }));
} catch (error) {
  console.error(JSON.stringify({ code: -1, message: error.message }));
  process.exit(4);
}
