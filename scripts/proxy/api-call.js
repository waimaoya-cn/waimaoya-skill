/**
 * 通用 API 代理 — 一次 exec 完成任意 API 调用
 *
 * 用法:
 *   # GET（无参数）
 *   node scripts/proxy/api-call.js GET /api/skill/product/list
 *
 *   # GET（多个查询参数，推荐 —— 跨平台，shell 里不出现 & ）
 *   node scripts/proxy/api-call.js GET /api/skill/addons-b2cinquire/list --query q.json
 *   # q.json: {"is_deleted":2,"status":1,"pageNum":1,"pageSize":20}
 *   #  ⚠️ Windows(PowerShell/CMD) 下 URL 里的 & 会被 shell 当作命令分隔符拆断，
 *   #     多参数查询必须用引号包裹整个 URL，或用 --query 文件；含中文/特殊字符时用 --query（自动编码）。
 *
 *   # POST/PUT（--data 文件，长 JSON 推荐 —— 全平台通用）
 *   node scripts/proxy/api-call.js POST /api/skill/product/create --data body.json
 *
 *   # POST/PUT（stdin 传 body，Linux/Mac 可用）
 *   echo {"page":1} | node scripts/proxy/api-call.js POST /api/skill/product/list
 *   #  ⚠️ Windows PowerShell：小 body（纯 ASCII）可用单引号管道：
 *   #     '{"ids":[1]}' | node scripts/proxy/api-call.js POST /api/skill/product/delete
 *   #  ⚠️⚠️ Windows PowerShell 5.1 的 $OutputEncoding 默认是 us-ascii：
 *   #     任何含中文的字符串经管道（echo "中文" | node / heredoc | node -）传给 node 时，
 *   #     每个汉字都会被替换成 '?'（如 "沙滩裙" → "???"，服务端保存后名称乱码）。
 *   #     🚨 含中文的 body 一律用 --data <utf8 文件>（apply_patch 或 node 内 writeFileSync 生成），
 *   #     严禁用管道/heredoc 方式把中文代码或数据喂给 node。
 *
 *   # POST（命令行传 body，简单 JSON 可用）
 *   node scripts/proxy/api-call.js POST /api/skill/product/list "{\"page\":1}"
 */

const api = require('../base/api-client');
const crypto = require('crypto');
const fs = require('fs');
const pathMod = require('path');
const validator = require('./param-validator');

const method = (process.argv[2] || '').toUpperCase();
let   path   = process.argv[3] || '';
let   body   = null;
let queryObj = null;

const rest = process.argv.slice(4);

function fail(msg) {
    console.error(JSON.stringify({ code: -1, message: msg }));
    process.exit(1);
}

// --query <file>：把 JSON 拼成查询串追加到 path（跨平台，避免 shell 拆断 &）
const qIdx = rest.indexOf('--query');
if (qIdx !== -1) {
    const file = rest[qIdx + 1];
    if (!file) fail('--query 需要一个 JSON 文件路径');
    let q;
    try {
        q = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
        if (!q || typeof q !== 'object' || Array.isArray(q)) fail('--query 必须是 JSON object');
        if (Object.values(q).some(v => v != null && typeof v === 'object')) fail('--query 仅支持标量；数组请按接口文档使用明确的字段[index]键');
        queryObj = q;
    } catch (e) {
        fail(`--query 文件读取/JSON 解析失败: ${e.message}`);
    }
    const qs = Object.entries(q)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join('&');
    if (qs) path += (path.includes('?') ? '&' : '?') + qs;
    rest.splice(qIdx, 2);
}

// --data <file>：body 来自文件
const dIdx = rest.indexOf('--data');
if (dIdx !== -1) {
    const file = rest[dIdx + 1];
    if (!file) fail('--data 需要一个 JSON 文件路径');
    try {
        body = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    } catch (e) {
        fail(`文件读取/JSON 解析失败: ${e.message}`);
    }
    rest.splice(dIdx, 2);
} else if (rest[0] && !rest[0].startsWith('--')) {
    // 命令行直接传 body JSON
    try {
        body = JSON.parse(rest[0]);
    } catch (e) {
        fail(`body 参数 JSON 解析失败: ${e.message}`);
    }
} else if (!process.stdin.isTTY && ['POST', 'PUT', 'PATCH'].includes(method) && !rest.includes('--form')) {
    // stdin 传 body
    const stdin = fs.readFileSync(0, 'utf8').trim();
    if (stdin) {
        try {
            body = JSON.parse(stdin);
        } catch (e) {
            fail(`stdin JSON 解析失败: ${e.message}`);
        }
    }
}

// --form <字段>@<文件路径> | <字段>=<值> | <文件路径>：构造 multipart/form-data 请求体
//   例: node api-call.js POST /api/skill/base-download/upload --form files@<file.txt>
//       仅传文件路径时字段名默认 files（下载文件上传接口的固定字段）。
let multipartBody = null;
let extraHeaders = {};
let formFields = {};
let formConfirmationItems = [];
function safeHeader(value) {
    if (!value || /[\r\n"\\]/.test(value)) fail('multipart 字段名/文件名不能包含换行、引号或反斜线');
    return value;
}
const fIdx = rest.indexOf('--form');
if (fIdx !== -1) {
    const items = [];
    let i = fIdx + 1;
    while (i < rest.length && !rest[i].startsWith('--')) { items.push(rest[i]); i++; }
    if (!items.length) fail('--form 需要至少一个文件或字段，如 --form files@<file.txt>');
    const boundary = '----WaiMaoYaBoundary' + Date.now().toString(16);
    const chunks = [];
    for (const item of items) {
        const atIdx = item.indexOf('@');
        if (atIdx > 0) {
            const name = safeHeader(item.slice(0, atIdx));
            const file = item.slice(atIdx + 1);
            const buf = fs.readFileSync(file);
            const filename = safeHeader(pathMod.basename(file));
            formFields[name] = formFields[name] ? [].concat(formFields[name], file) : file;
            formConfirmationItems.push({
                type: 'file', field: name, filename, size: buf.length,
                sha256: crypto.createHash('sha256').update(buf).digest('hex'),
            });
            chunks.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`));
            chunks.push(buf);
            chunks.push(Buffer.from('\r\n'));
        } else if (item.includes('=')) {
            const eq = item.indexOf('=');
            safeHeader(item.slice(0, eq));
            formFields[item.slice(0, eq)] = item.slice(eq + 1);
            formConfirmationItems.push({ type: 'field', field: item.slice(0, eq), value: item.slice(eq + 1) });
            chunks.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${item.slice(0, eq)}"\r\n\r\n${item.slice(eq + 1)}\r\n`));
        } else {
            const buf = fs.readFileSync(item);
            const filename = safeHeader(pathMod.basename(item));
            formFields.files = formFields.files ? [].concat(formFields.files, item) : item;
            formConfirmationItems.push({
                type: 'file', field: 'files', filename, size: buf.length,
                sha256: crypto.createHash('sha256').update(buf).digest('hex'),
            });
            chunks.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="files"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`));
            chunks.push(buf);
            chunks.push(Buffer.from('\r\n'));
        }
    }
    chunks.push(Buffer.from(`--${boundary}--\r\n`));
    multipartBody = Buffer.concat(chunks);
    extraHeaders['Content-Type'] = 'multipart/form-data; boundary=' + boundary;
    rest.splice(fIdx, items.length + 1);
}

if (!method || !path) {
    fail('用法: node api-call.js <METHOD> <PATH> [--query q.json] [BODY_JSON|--data body.json]');
}

// 默认调用前按 schema 校验参数；仅兼容特殊旧接口时可显式 --no-validate。
if (!rest.includes('--no-validate')) {
    // 解析 URL 内嵌 query（直接拼 URL 的场景），与 --query 文件合并
    const urlQuery = {};
    const qsIdx = path.indexOf('?');
    if (qsIdx !== -1) {
        for (const pair of path.slice(qsIdx + 1).split('&')) {
            const eq = pair.indexOf('=');
            if (eq === -1) continue;
            const k = decodeURIComponent(pair.slice(0, eq));
            const v = decodeURIComponent(pair.slice(eq + 1));
            if (k in urlQuery) urlQuery[k] = [].concat(urlQuery[k], v);
            else urlQuery[k] = v;
        }
    }
    const validationBody = multipartBody ? { ...(body || {}), ...formFields } : (body || {});
    const report = validator.validateParams({ method, path: path.split('?')[0], query: { ...urlQuery, ...(queryObj || {}) }, body: validationBody });
    if (report.errors.length) {
        fail('参数校验未通过: ' + JSON.stringify(report));
    }
    if (report.warnings.length) {
        console.error('[validate] ' + report.warnings.join('; '));
    }
}

// 高风险写操作由 api-client 统一执行 Schema 驱动门禁；通用入口只负责透传确认文件。
let confirmationFile = '';
const confirmEq = rest.find((x) => x.startsWith('--confirm-file='));
if (confirmEq) confirmationFile = confirmEq.slice('--confirm-file='.length);
else {
    const confirmIdx = rest.indexOf('--confirm-file');
    if (confirmIdx !== -1) confirmationFile = rest[confirmIdx + 1] || '';
}
(async () => {
    try {
        const requestOptions = {
            confirmFile: confirmationFile,
            ...(multipartBody ? { confirmationBody: { multipart: formConfirmationItems }, formFields } : {}),
        };
        let result;
        switch (method) {
            case 'GET':    result = await api.get(path, {}, requestOptions); break;
            case 'POST':   result = await api.post(path, multipartBody || body, extraHeaders, requestOptions); break;
            case 'PUT':    result = await api.put(path, multipartBody || body, extraHeaders, requestOptions); break;
            case 'DELETE': result = await api.del(path, {}, requestOptions); break;
            default:
                fail(`不支持的 HTTP 方法: ${method}`);
        }
        // 精简输出：去掉 transport 附加字段（_raw 会重复整段响应，浪费 token）
        if (result && typeof result === 'object') {
            delete result._raw;
            delete result.ok;
            delete result.status;
        }
        console.log(JSON.stringify(result));
    } catch (err) {
        if (err.code === 'NEED_CONFIRM' && err.confirmation) {
            console.error(JSON.stringify({
                code: 'NEED_CONFIRM',
                message: '高风险操作已阻断。向用户展示操作摘要并获得明确确认后，运行 confirm-operation.js，再以完全相同的请求重试。',
                ...err.confirmation,
            }));
            process.exit(4);
        }
        console.error(JSON.stringify({ code: err.code || -1, status: err.status, retryable: err.retryable, message: err.message }));
        process.exit(1);
    }
})();
