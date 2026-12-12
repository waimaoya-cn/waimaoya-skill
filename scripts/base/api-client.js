require('./legacy-compat').importLegacyEnvironment();
/**
 * WaiMaoYa API 通用客户端
 *
 * 自动读取当前会话绑定的 URL 和 Token，封装 HTTP 请求。
 * v4：底层统一走 scripts/base/transport.js（单一传输层，TLS 默认校验证书）。
 * 所有业务脚本通过此模块访问 API，无需重复处理鉴权。
 */

const { URL } = require('url');
const transport = require('./transport');
const { getCurrentConfig, isConfigured, getCurrentInitData } = require('./site-config');
const mutationPolicy = require('./mutation-policy');
const contentModePolicy = require('./content-mode-policy');
const productTranslationPolicy = require('./product-translation-policy');
const publicImageCopyPolicy = require('../theme/public-image-copy-policy');

function assertNoSystemTranslation(value, location = 'body') {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
        value.forEach((item, index) => assertNoSystemTranslation(item, `${location}[${index}]`));
        return;
    }
    for (const [key, child] of Object.entries(value)) {
        const childLocation = `${location}.${key}`;
        if (key === 'translate_type' && Number(child) !== 3) {
            const error = new Error(`AI 翻译硬门禁：${childLocation}=${child} 会调用 WaiMaoYa 系统翻译，只允许 translate_type=3`);
            error.code = 'AI_TRANSLATION_GATE';
            throw error;
        }
        assertNoSystemTranslation(child, childLocation);
    }
}

function confirmationFileFromRuntime(options = {}) {
    if (options.confirmFile) return options.confirmFile;
    if (process.env.WAI_MAO_YA_CONFIRM_FILE) return process.env.WAI_MAO_YA_CONFIRM_FILE;
    const args = process.argv.slice(2);
    const eq = args.find((x) => x.startsWith('--confirm-file='));
    if (eq) return eq.slice('--confirm-file='.length);
    const index = args.indexOf('--confirm-file');
    return index >= 0 ? (args[index + 1] || '') : '';
}

/**
 * 校验 /api/apps/{addon}/... 路径中的插件是否存在
 * @param {string} path - API 路径
 * @returns {{ valid: boolean, addon?: string, message?: string }}
 */
function validateAddon(path) {
    const match = path.match(/^\/api\/apps\/([^/]+)/);
    if (!match) return { valid: true };  // 非 apps 路径，无需校验

    const addon = match[1];
    const init = getCurrentInitData();
    if (!init || !init.data || !init.data.addons) {
        return { valid: false, addon, message: '无法获取插件列表（init 数据缺失），请重新提交 URL 和 Token' };
    }

    const addons = init.data.addons;
    if (!addons.includes(addon)) {
        return { valid: false, addon, message: '插件 "' + addon + '" 未安装，无法执行此 API。已安装插件列表可通过 init 数据查询。' };
    }

    return { valid: true, addon };
}

/**
 * 发起 HTTP 请求
 * @param {string} method - GET | POST | PUT | DELETE
 * @param {string} path - API 路径，如 '/api/skill/base/init'
 * @param {object} [body] - 请求体（仅 POST/PUT 需要）
 * @param {object} [extraHeaders] - 额外 header
 * @returns {Promise<{code: number, data: any, message: string}>}
 */
async function request(method, path, body = null, extraHeaders = {}, requestOptions = {}) {
    method = String(method || '').toUpperCase();
    if (typeof path !== 'string' || !path.startsWith('/api/') || /[\\\r\n#]/.test(path)) throw new Error('API 路径必须是规范的 /api/ 站内路径');
    const parsedPath = new URL(path, 'https://api.invalid');
    if (parsedPath.pathname !== path.split('?')[0] || /%[0-9a-f]{2}/i.test(parsedPath.pathname)) throw new Error('API 路径不得使用编码、反斜线或点路径绕过门禁');
    for (const [key, value] of parsedPath.searchParams) assertNoSystemTranslation({ [key]: value }, 'query');
    require('./api-registry').assertKnown(method, path);
    body = await require('./delivery-payload').prepareDeliveryPayload(body, { get });
    body = contentModePolicy.enforceCreate(method, path, body, requestOptions);
    body = productTranslationPolicy.prepareProductTranslationWrite(method, path, body, requestOptions);
    assertNoSystemTranslation(Buffer.isBuffer(body) ? requestOptions.formFields : body);
    publicImageCopyPolicy.assertPublicMutation(method, path, body);
    if (['site-builder', 'theme-decoration'].includes(process.env.WAI_MAO_YA_ACTIVE_WORKFLOW) && /^\/api\/skill\/base-image\/upload(?:\?|$)/.test(path)) {
        require('../theme/optimize-webp').assertWebpUpload(body);
    }
    const config = getCurrentConfig();
    if (!config || !config.url || !config.token) {
        throw new Error('未配置站点信息，请先提交 URL 和 Access Token。');
    }

    if (typeof path !== 'string' || !path.startsWith('/api/') || /[\r\n]/.test(path) || /^\/\/|^[a-z]+:\/\//i.test(path)) {
        throw new Error('API 路径必须是以 /api/ 开头的站内路径');
    }

    const validation = validateAddon(path);
    if (!validation.valid) throw new Error(validation.message);

    const confirmationBody = Object.prototype.hasOwnProperty.call(requestOptions, 'confirmationBody')
        ? requestOptions.confirmationBody
        : body;
    let reservation = null;
    if (mutationPolicy.isHighRisk(method, path)) {
        const confirmationFile = confirmationFileFromRuntime(requestOptions);
        if (!confirmationFile) {
            const pending = mutationPolicy.createChallenge(method, path, confirmationBody);
            const error = new Error('高风险操作已阻断，必须获得用户明确确认');
            error.code = 'NEED_CONFIRM';
            error.confirmation = {
                method: String(method).toUpperCase(),
                path,
                challenge: pending.file,
                expiresAt: pending.challenge.expiresAt,
                operation: pending.challenge.operation,
            };
            throw error;
        }
        reservation = mutationPolicy.reserveConfirmation(confirmationFile, method, path, confirmationBody);
    }

    let explicitFailure = false;
    try {
        const baseUrl = new URL(config.url);
        const fullPath = baseUrl.pathname.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
        const url = baseUrl.origin + fullPath + (baseUrl.search || '');
        const json = await transport.request({
            method,
            url,
            headers: {
                'skill-access-token': config.token,
                'Content-Type': 'application/json',
                ...extraHeaders
            },
            body,
            timeoutMs: requestOptions.timeoutMs || 30000,
        });
        explicitFailure = json.ok === true && json.code !== 200;
        const stopMessages = { 10000011: 'Token 不合法或无权限访问', 10000014: '插件无权限，当前操作已停止', 10000025: '当前店铺类型不支持此 API', 404: 'API 不存在' };
        if (stopMessages[json.code]) {
            const error = new Error('code=' + json.code + ' ' + stopMessages[json.code] + '。当前操作已停止。');
            error.code = json.code;
            error.status = json.status;
            error.retryable = false;
            throw error;
        }
        if (!json.ok) {
            const error = new Error(`HTTP ${json.status || 'unknown'} 请求失败，请检查网络、站点配置和服务状态`);
            error.code = json.code;
            error.status = json.status;
            throw error;
        }
        if (json.code !== 200) {
            const error = new Error(`WaiMaoYa API 返回失败 code=${json.code}，请检查参数、权限与服务状态`);
            error.code = json.code;
            error.status = json.status;
            throw error;
        }
        if (reservation) mutationPolicy.completeConfirmation(reservation, true);
        return json;
    } catch (error) {
        if (reservation) {
            try { mutationPolicy.completeConfirmation(reservation, explicitFailure ? false : null); } catch (_) {}
        }
        throw error;
    }
}

/** GET 请求 */
function get(path, extraHeaders = {}, requestOptions = {}) {
    return request('GET', path, null, extraHeaders, requestOptions);
}

/** POST 请求 */
function post(path, body, extraHeaders = {}, requestOptions = {}) {
    return request('POST', path, body, extraHeaders, requestOptions);
}

/** PUT 请求 */
function put(path, body, extraHeaders = {}, requestOptions = {}) {
    return request('PUT', path, body, extraHeaders, requestOptions);
}

/** DELETE 请求 */
function del(path, extraHeaders = {}, requestOptions = {}) {
    return request('DELETE', path, null, extraHeaders, requestOptions);
}

module.exports = { request, get, post, put, del, isConfigured, assertNoSystemTranslation };
