/**
 * API 文档查询工具
 * 
 * 用法:
 *   node scripts/proxy/api-doc.js                    # 列出所有可用模块
 *   node scripts/proxy/api-doc.js --module=products   # 某个模块的所有API
 *   node scripts/proxy/api-doc.js --api=products/list # 某个API的详细参数
 *   node scripts/proxy/api-doc.js --search=商品      # 搜索模块名/API名
 */

const fs = require('fs');
const path = require('path');

function loadAllSchemas() { return require('../base/api-registry').load().modules; }

function listAllModules(schemas) {
    const modules = Object.values(schemas).map(s => ({
        module: s.module,
        label: s.label,
        apiCount: s.apis ? s.apis.length : 0,
        status: s.status || 'active'
    }));
    console.log(JSON.stringify({ modules }, null, 2));
}

function showModule(schemas, moduleName) {
    const schema = schemas[moduleName];
    if (!schema) {
        process.exitCode = 1;
        console.log(JSON.stringify({ error: `模块 "${moduleName}" 不存在。可用模块: ${Object.keys(schemas).join(', ')}` }));
        return;
    }
    // 精简输出：只展示每个API的 id/label/method/path，不展示完整参数
    const apis = (schema.apis || []).map(api => ({
        id: api.id,
        label: api.label,
        method: api.method,
        path: api.path,
        param_style: api.param_style,
        danger: api.danger || false,
        mutates: api.mutates === true || ['POST','PUT','PATCH','DELETE'].includes(api.method),
        note: api.note || ''
    }));

    const output = {
        module: schema.module,
        label: schema.label,
        status: schema.status || 'active',
        base_path: schema.base_path || '',
        script: schema.script || '',
        apis
    };
    console.log(JSON.stringify(output, null, 2));
}

function showApiDetail(schemas, apiRef) {
    // apiRef 格式: module/apiId 如 product/list
    const parts = apiRef.split('/');
    if (parts.length < 2) {
        process.exitCode = 1;
        console.log(JSON.stringify({ error: '请使用 --api=模块/API_ID 格式，如 --api=products/list' }));
        return;
    }
    const moduleName = parts[0];
    const apiId = parts.slice(1).join('/');

    const schema = schemas[moduleName];
    if (!schema) {
        process.exitCode = 1;
        console.log(JSON.stringify({ error: `模块 "${moduleName}" 不存在` }));
        return;
    }

    const api = (schema.apis || []).find(a => a.id === apiId);
    if (!api) {
        const ids = (schema.apis || []).map(a => a.id).join(', ');
        process.exitCode = 1;
        console.log(JSON.stringify({ error: `API "${apiId}" 不存在于模块 "${moduleName}"。可用: ${ids}` }));
        return;
    }

    const output = {
        module: moduleName,
        api: apiId,
        label: api.label,
        method: api.method,
        path: api.path,
        param_style: api.param_style,
        // Some GET schemas retain params: {}; it must not hide params_query.
        params: { ...(api.params_query || {}), ...(api.params || {}) },
        body_root: api.body_root || null,
        product_fields: api.product_fields || null,
        images_fields: api.images_fields || null,
        variants_fields: api.variants_fields || null,
        options_fields: api.options_fields || null,
        returns: api.returns || null,
        danger: api.danger || false,
        mutates: api.mutates === true || ['POST','PUT','PATCH','DELETE'].includes(api.method),
        warning: api.warning || '',
        need_permit: api.need_permit || false,
        notes: api.notes || null,
        note: api.note || ''
    };
    console.log(JSON.stringify(output, null, 2));
}

function search(schemas, keyword) {
    const kw = keyword.toLowerCase();
    const results = [];

    for (const schema of Object.values(schemas)) {
        // 匹配模块名或label
        const moduleMatch = schema.module.toLowerCase().includes(kw) || schema.label.includes(keyword);
        if (moduleMatch) {
            results.push({ score: 80, type: 'module', module: schema.module, label: schema.label, apiCount: (schema.apis || []).length });
        }
        // 匹配API（按相关性打分排序）
        for (const api of (schema.apis || [])) {
            let score = 0;
            if (api.id === kw) score = 95;
            else if (api.label === keyword) score = 90;
            else if (api.label.includes(keyword)) score = 75;
            else if (api.id.includes(kw)) score = 55;
            else if (api.note && api.note.includes(keyword)) score = 30;
            if (!score) continue;
            results.push({
                score,
                type: 'api',
                module: schema.module,
                moduleLabel: schema.label,
                apiId: api.id,
                apiLabel: api.label,
                method: api.method,
                path: api.path
            });
        }
    }

    // 去重模块
    const seenModules = new Set();
    const unique = [];
    for (const r of results) {
        if (r.type === 'module') {
            if (seenModules.has(r.module)) continue;
            seenModules.add(r.module);
        }
        unique.push(r);
    }
    unique.sort((a, b) => (b.score || 0) - (a.score || 0));
    console.log(JSON.stringify({ keyword, count: unique.length, results: unique }, null, 2));
}

function resolveIntent(schemas, keyword) {
    const kw = String(keyword || '').trim().toLowerCase();
    let intentFile = null;
    try { intentFile = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'api-intent.json'), 'utf8')); } catch (_) {}
    const matches = [];
    const seen = new Set();
    const push = (m, apiIds, workflow) => {
        const key = m.module + '|' + apiIds.join(',');
        if (seen.has(key)) return;
        seen.add(key);
        const apis = (m.apis || []).filter((a) => apiIds.includes(a.id)).map((a) => ({ id: a.id, label: a.label, method: a.method, path: a.path }));
        if (apis.length || workflow) matches.push({ module: m.module, moduleLabel: m.label, apis, workflow: workflow || '' });
    };
    if (intentFile) {
        for (const it of (intentFile.curated || [])) {
            if (it.intents.some((x) => x.toLowerCase().includes(kw) || kw.includes(x.toLowerCase()))) {
                const m = schemas[it.module];
                if (m) push(m, it.apis, it.workflow);
                else if (it.workflow) matches.push({ module: it.module, moduleLabel: it.module, apis: [], workflow: it.workflow });
            }
        }
        if (!matches.length) {
            for (const it of (intentFile.auto || [])) {
                if (it.intent && it.intent.toLowerCase().includes(kw)) {
                    const m = schemas[it.module];
                    if (m) push(m, it.apis, '');
                }
            }
        }
    }
    if (!matches.length) { search(schemas, keyword); return; }
    console.log(JSON.stringify({ type: 'intent', keyword, count: matches.length, matches }, null, 2));
}

function capabilities() {
    let c;
    try { c = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'capabilities.json'), 'utf8')); }
    catch (_) { process.exitCode = 1;
        console.log(JSON.stringify({ error: 'capabilities.json 缺失，请运行 node scripts/proxy/gen-index.js' })); return; }
    console.log(JSON.stringify({ type: 'capabilities', count: (c.modules || []).length, modules: c.modules }, null, 2));
}

// === CLI 入口 ===
const schemas = loadAllSchemas();
const args = process.argv.slice(2);
let cmd = 'list-modules';
let value = '';

for (const arg of args) {
    if (arg === '--list' || arg === '-l') {
        cmd = 'list-modules';
    } else if (arg.startsWith('--module=')) {
        cmd = 'module';
        value = arg.slice(arg.indexOf('=') + 1);
    } else if (arg.startsWith('--api=')) {
        cmd = 'api';
        value = arg.slice(arg.indexOf('=') + 1);
    } else if (arg === '--capabilities' || arg === '-c') {
        cmd = 'capabilities';
    } else if (arg.startsWith('--intent=')) {
        cmd = 'intent';
        value = arg.slice(arg.indexOf('=') + 1);
    } else if (arg.startsWith('--search=')) {
        cmd = 'search';
        value = arg.slice(arg.indexOf('=') + 1);
    }
}

switch (cmd) {
    case 'list-modules':
        listAllModules(schemas);
        break;
    case 'module':
        showModule(schemas, value);
        break;
    case 'api':
        showApiDetail(schemas, value);
        break;
    case 'search':
        search(schemas, value);
        break;
    case 'intent':
        resolveIntent(schemas, value);
        break;
    case 'capabilities':
        capabilities();
        break;
    default:
        listAllModules(schemas);
}
