/**
 * 创建自定义页面/商品时的 body_html 内容模式硬门禁。
 *
 * 默认一律使用直接 HTML（description_json_status=2）。只有当前会话存在
 * 用户明确指定“内容部分使用模板装修”的证据时，才允许创建接口提交模板模式。
 */

const fs = require('fs');
const { tempPath } = require('./runtime-context');

const EVIDENCE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function endpointEntity(method, apiPath) {
    if (String(method).toUpperCase() !== 'POST') return null;
    const pathname = String(apiPath || '').split('?')[0];
    if (pathname === '/api/skill/page/create') return 'page';
    if (pathname === '/api/skill/product/create' || pathname === '/api/skill/product/create-language-product') return 'product';
    return null;
}

function hasContent(value) {
    if (value == null) return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') return Object.keys(value).length > 0;
    if (typeof value === 'string' && ['{}', '[]', 'null'].includes(value.trim())) return false;
    return String(value).trim() !== '';
}

function evidencePath(entity) {
    return tempPath('content-mode', `${entity}-template.json`);
}

function readEvidence(entity) {
    const file = evidencePath(entity);
    if (!fs.existsSync(file)) return null;
    try {
        const value = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (value.binding !== require('./mutation-policy').bindingFingerprint()) return null;
        return value;
    } catch (_) {
        return null;
    }
}

function validEvidence(value, entity, now = Date.now()) {
    if (!value || typeof value !== 'object') return false;
    if (value.version !== 1 || value.entity !== entity || value.mode !== 'template') return false;
    if (value.user_specified !== true || !String(value.instruction || '').trim()) return false;
    const recordedAt = Date.parse(value.recorded_at || '');
    return Number.isFinite(recordedAt) && recordedAt <= now && now - recordedAt <= EVIDENCE_MAX_AGE_MS;
}

function gateError(entity, detail) {
    const label = entity === 'page' ? '自定义页面' : '商品';
    const error = new Error(
        `${label} body_html 内容模式硬门禁：创建时默认必须使用直接 HTML（description_json_status=2）。` +
        `只有用户明确指定内容部分使用模板装修，并先记录当前会话证据，才允许模板模式。${detail || ''}`
    );
    error.code = 'CONTENT_BODY_MODE_GATE';
    return error;
}

function enforceCreate(method, apiPath, body, options = {}) {
    const entity = endpointEntity(method, apiPath);
    if (!entity || !body || typeof body !== 'object' || Array.isArray(body)) return body;

    const target = entity === 'product' ? body.product : body;
    if (!target || typeof target !== 'object' || Array.isArray(target)) return body;

    const status = Number(target.description_json_status);
    const templateJsonPresent = hasContent(target.description_json);
    const templateRequestedByPayload = status === 1 || templateJsonPresent;

    if (!templateRequestedByPayload) {
        target.description_json_status = 2;
        return body;
    }

    const evidence = options.contentModeEvidence || readEvidence(entity);
    if (!validEvidence(evidence, entity, options.now || Date.now())) {
        throw gateError(entity, ` 证据文件：${evidencePath(entity)}`);
    }
    if (status !== 1) {
        throw gateError(entity, ' 已有模板 JSON，但 description_json_status 不是 1，禁止提交不一致内容。');
    }
    return body;
}

module.exports = {
    EVIDENCE_MAX_AGE_MS,
    endpointEntity,
    evidencePath,
    readEvidence,
    validEvidence,
    enforceCreate,
};
