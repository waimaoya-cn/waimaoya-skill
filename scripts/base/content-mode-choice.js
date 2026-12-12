#!/usr/bin/env node

/** 记录用户明确指定页面/商品 body_html 使用模板装修的会话证据。 */

const fs = require('fs');
const { atomicWriteJson } = require('./runtime-context');
const policy = require('./content-mode-policy');

function arg(name) {
    const prefix = `--${name}=`;
    const direct = process.argv.slice(2).find((item) => item.startsWith(prefix));
    if (direct) return direct.slice(prefix.length);
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 ? process.argv[index + 1] : '';
}

function fail(message) {
    console.error(message);
    process.exit(2);
}

if (process.argv[2] !== 'record') {
    fail('用法: node scripts/base/content-mode-choice.js record --entity=page|product --instruction="用户明确指令"');
}

const entity = arg('entity');
if (!['page', 'product'].includes(entity)) fail('--entity 只能是 page 或 product');

let instruction = arg('instruction');
const instructionFile = arg('instruction-file');
if (!instruction && instructionFile) instruction = fs.readFileSync(instructionFile, 'utf8');
instruction = String(instruction || '').trim();
if (!instruction) fail('必须用 --instruction 或 --instruction-file 记录用户明确指定模板装修的原始指令');

const value = {
    version: 1,
    binding: require('./mutation-policy').bindingFingerprint(),
    entity,
    mode: 'template',
    user_specified: true,
    instruction,
    recorded_at: new Date().toISOString(),
};
const file = policy.evidencePath(entity);
atomicWriteJson(file, value);
console.log(JSON.stringify({ ok: true, entity, mode: 'template', evidence: file }, null, 2));
