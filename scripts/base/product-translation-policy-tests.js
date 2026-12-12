const assert = require('assert');
const policy = require('./product-translation-policy');

const path = '/api/skill/product/save-product-translate-data';
const payload = {
    product_id: 1,
    common_attrs: { cn: { title: '测试商品' } },
};

assert.throws(
    () => policy.prepareProductTranslationWrite('POST', path, { ...payload }),
    (error) => error && error.code === 'AI_TRANSLATION_GATE'
);

const withEvidence = {
    ...payload,
    _translation_provenance: {
        engine: 'host_ai_model',
        model: 'codex-current-model',
        generated_at: new Date().toISOString(),
        target_languages: ['cn'],
    },
};
const cleaned = policy.prepareProductTranslationWrite('POST', path, withEvidence);
assert.strictEqual(cleaned._translation_provenance, undefined);
assert.deepStrictEqual(cleaned.common_attrs, payload.common_attrs);

assert.throws(
    () => policy.prepareProductTranslationWrite('POST', path, payload, {
        translationArtifact: {
            _translation_provenance: {
                engine: 'host_ai_model', model: 'WaiMaoYa system translate',
                generated_at: new Date().toISOString(), target_languages: ['cn'],
            },
        },
    }),
    /被禁止/
);

assert.strictEqual(
    policy.prepareProductTranslationWrite('POST', '/api/skill/product/get-product-translate-data', payload),
    payload
);

console.log('product-translation-policy tests: ok');
