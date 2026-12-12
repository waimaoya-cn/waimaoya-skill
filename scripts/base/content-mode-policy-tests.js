const assert = require('assert');
const policy = require('./content-mode-policy');

function evidence(entity) {
    return {
        version: 1,
        entity,
        mode: 'template',
        user_specified: true,
        instruction: '用户明确要求内容部分使用模板装修',
        recorded_at: new Date().toISOString(),
    };
}

{
    const body = { title: 'About', body_html: '<section>About</section>' };
    policy.enforceCreate('POST', '/api/skill/page/create', body);
    assert.strictEqual(body.description_json_status, 2);
}

{
    const body = { product: { title: 'Widget', body_html: '<section>Widget</section>' } };
    policy.enforceCreate('POST', '/api/skill/product/create-language-product', body);
    assert.strictEqual(body.product.description_json_status, 2);
}

assert.throws(
    () => policy.enforceCreate('POST', '/api/skill/page/create', {
        description_json_status: 1,
        description_json: { sections: {}, order: [] },
    }, { contentModeEvidence: {} }),
    (error) => error && error.code === 'CONTENT_BODY_MODE_GATE'
);

{
    const body = {
        product: {
            description_json_status: 1,
            description_json: { sections: { hero: { type: 'hero' } }, order: ['hero'] },
        },
    };
    policy.enforceCreate('POST', '/api/skill/product/create', body, { contentModeEvidence: evidence('product') });
    assert.strictEqual(body.product.description_json_status, 1);
}

assert.throws(
    () => policy.enforceCreate('POST', '/api/skill/product/create', {
        product: { description_json_status: 2, description_json: { sections: { x: {} } } },
    }, { contentModeEvidence: evidence('product') }),
    (error) => error && error.code === 'CONTENT_BODY_MODE_GATE'
);

{
    const body = { description_json_status: 1, description_json: { sections: { x: {} } } };
    policy.enforceCreate('POST', '/api/skill/page/update', body);
    assert.strictEqual(body.description_json_status, 1);
}

console.log('content-mode-policy tests: ok');
