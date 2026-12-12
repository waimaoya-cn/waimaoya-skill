/**
 * 商品翻译保存硬门禁。
 * WaiMaoYa get/save 接口只负责数据读写；翻译文本必须先由宿主 AI 模型生成并留下来源证明。
 */

const { assertAiTranslationArtifact } = require('../language/ai-translation-gate');

const PRODUCT_TRANSLATION_SAVE_PATHS = new Set([
    '/api/skill/product/save-product-translate-data',
    '/api/skill/addons-language/save-product-translate',
    '/api/skill/addons-language/save-option-translate',
    '/api/skill/addons-language/save-option-item-translate',
]);

function isProductTranslationSave(method, apiPath) {
    return String(method).toUpperCase() === 'POST'
        && PRODUCT_TRANSLATION_SAVE_PATHS.has(String(apiPath || '').split('?')[0]);
}

function targetLanguages(body) {
    const result = new Set();
    const addKeys = (value) => {
        if (!value || typeof value !== 'object' || Array.isArray(value)) return;
        Object.keys(value).forEach((key) => result.add(key));
    };
    addKeys(body && body.common_attrs);
    addKeys(body && body.options);
    addKeys(body && body.option_items);
    addKeys(body && body.variant_option_langs);
    addKeys(body && body.product_option_items_translate);
    for (const item of (Array.isArray(body && body.product_translate) ? body.product_translate : [])) {
        if (item && item.lang_code) result.add(String(item.lang_code));
    }
    return [...result];
}

function prepareProductTranslationWrite(method, apiPath, body, options = {}) {
    if (!isProductTranslationSave(method, apiPath)) return body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        const error = new Error('商品 AI 翻译硬门禁：保存请求体无效');
        error.code = 'AI_TRANSLATION_GATE';
        throw error;
    }

    const artifact = options.translationArtifact
        || (body._translation_provenance ? body : null);
    assertAiTranslationArtifact(artifact, targetLanguages(body), '商品翻译保存请求');

    // 来源证明仅用于本地审计，不发送给 WaiMaoYa 后端。
    if (Object.prototype.hasOwnProperty.call(body, '_translation_provenance')
        || Object.prototype.hasOwnProperty.call(body, '_translation_invariants')) {
        const cleaned = { ...body };
        delete cleaned._translation_provenance;
        delete cleaned._translation_invariants;
        return cleaned;
    }
    return body;
}

module.exports = {
    PRODUCT_TRANSLATION_SAVE_PATHS,
    isProductTranslationSave,
    targetLanguages,
    prepareProductTranslationWrite,
};
