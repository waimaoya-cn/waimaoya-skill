#!/usr/bin/env node
'use strict';
require('./legacy-compat').importLegacyEnvironment();


const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const TEST_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'waimaoya-framework-test-'));
process.env.WAI_MAO_YA_TEMP_DIR = path.join(TEST_ROOT, 'runtime');
process.env.WAI_MAO_YA_DATA_DIR = path.join(TEST_ROOT, 'data');
process.env.WAI_MAO_YA_SESSION = 'framework test session';

const results = [];
function test(name, fn) {
  return Promise.resolve().then(fn).then(() => results.push({ name, ok: true }));
}

async function main() {
  await test('shell-free command parser preserves spaces and maps node', () => {
    const runner = require('./process-runner');
    const value = runner.commandParts('node "scripts/a file.js" --name="hello world"', ['--x=1']);
    assert.strictEqual(value.file, process.execPath);
    assert.deepStrictEqual(value.args, ['scripts/a file.js', '--name=hello world', '--x=1']);
  });

  await test('runtime temp is session-scoped and bounded', () => {
    const runtime = require('./runtime-context');
    const root = runtime.getTempRoot();
    assert(root.startsWith(path.resolve(process.env.WAI_MAO_YA_TEMP_DIR)));
    assert.throws(() => runtime.tempPath('..', '..', 'escape.txt'), /越界/);
  });

  await test('read-only and writable packages use external operating-system temp', () => {
    const runtime = require('./runtime-context');
    const previousTemp = process.env.WAI_MAO_YA_TEMP_DIR;
    const previousAgentTemp = process.env.AGENT_TEMP_DIR;
    const originalMkdir = fs.mkdirSync;
    delete process.env.WAI_MAO_YA_TEMP_DIR;
    delete process.env.AGENT_TEMP_DIR;
    fs.mkdirSync = (dir, options) => {
      if (path.resolve(dir).startsWith(path.resolve(runtime.INTERNAL_TEMP_ROOT))) {
        const error = new Error('simulated read-only install');
        error.code = 'EACCES';
        throw error;
      }
      return originalMkdir(dir, options);
    };
    try {
      const fallback = runtime.getTempRoot();
      assert(fallback.startsWith(path.resolve(runtime.EXTERNAL_TEMP_ROOT)));
    } finally {
      fs.mkdirSync = originalMkdir;
      if (previousTemp === undefined) delete process.env.WAI_MAO_YA_TEMP_DIR; else process.env.WAI_MAO_YA_TEMP_DIR = previousTemp;
      if (previousAgentTemp === undefined) delete process.env.AGENT_TEMP_DIR; else process.env.AGENT_TEMP_DIR = previousAgentTemp;
    }
  });

  await test('common Agent session variables are recognized without name coupling', () => {
    const runtime = require('./runtime-context');
    const saved = Object.fromEntries(runtime.SESSION_ENV_KEYS.map((key) => [key, process.env[key]]));
    try {
      for (const key of runtime.SESSION_ENV_KEYS) delete process.env[key];
      for (const key of ['CODEX_THREAD_ID', 'AGENT_SESSION_ID', 'CLAUDE_SESSION_ID', 'CURSOR_SESSION_ID', 'GEMINI_SESSION_ID', 'WINDSURF_SESSION_ID', 'COPILOT_SESSION_ID', 'CLINE_SESSION_ID']) {
        for (const candidate of runtime.SESSION_ENV_KEYS) delete process.env[candidate];
        process.env[key] = `${key}-test`;
        assert.strictEqual(runtime.getSessionContext().source, key);
        assert.strictEqual(runtime.getSessionContext().explicit, true);
      }
    } finally {
      for (const key of runtime.SESSION_ENV_KEYS) {
        if (saved[key] === undefined) delete process.env[key]; else process.env[key] = saved[key];
      }
    }
  });

  await test('persistent data defaults are Agent-neutral and legacy compatible', () => {
    const cfg = require('./site-config');
    const home = path.join(TEST_ROOT, 'home');
    const neverExists = () => false;
    assert.strictEqual(cfg.resolveDataRoot({ platform: 'win32', home, env: {}, exists: neverExists }), path.join(home, 'AppData', 'Local', 'WaiMaoYa', 'waimaoya-shared'));
    assert.strictEqual(cfg.resolveDataRoot({ platform: 'darwin', home, env: {}, exists: neverExists }), path.join(home, 'Library', 'Application Support', 'WaiMaoYa', 'waimaoya-shared'));
    assert.strictEqual(cfg.resolveDataRoot({ platform: 'linux', home, env: { XDG_DATA_HOME: path.join(home, 'xdg') }, exists: neverExists }), path.join(home, 'xdg', 'waimaoya', 'waimaoya-shared'));
    const legacy = path.join(home, '.codex', 'data', 'waimaoya-shared');
    assert.strictEqual(cfg.resolveDataRoot({ platform: 'linux', home, env: {}, exists: (file) => file === legacy }), legacy);
  });

  await test('host capabilities are explicit and never inferred from Agent name', () => {
    const host = require('./host-capabilities');
    const saved = { ...process.env };
    try {
      delete process.env.WAI_MAO_YA_HOST_CAPABILITIES;
      delete process.env.AGENT_MODEL_CAPABILITIES;
      delete process.env.CODEX_MODEL_CAPABILITIES;
      delete process.env.WAI_MAO_YA_NATIVE_IMAGE_SUPPORTED;
      process.env.CODEX_MODEL = 'image-capable-looking-name';
      assert.strictEqual(host.detect().capabilities.image_generation, false);
      process.env.WAI_MAO_YA_HOST_CAPABILITIES = JSON.stringify({ image_generation: true, interactive_browser: true });
      assert.strictEqual(host.detect().capabilities.image_generation, true);
      assert.strictEqual(host.detect().capabilities.interactive_browser, true);
    } finally {
      for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
      Object.assign(process.env, saved);
    }
  });

  await test('GEO transport is PowerShell-only on Windows', () => {
    const research = require('../geo/geo-research');
    assert.strictEqual(research.shouldUsePowerShellTransport('win32'), true);
    assert.strictEqual(research.shouldUsePowerShellTransport('darwin'), false);
    assert.strictEqual(research.shouldUsePowerShellTransport('linux'), false);
    assert(research.TRANSPORT_TEMP_ROOT.startsWith(path.resolve(process.env.WAI_MAO_YA_TEMP_DIR)));
  });

  await test('provider state and key stay outside immutable catalog', () => {
    const store = require('../image-gen/config-store');
    const before = crypto.createHash('sha256').update(fs.readFileSync(store.CATALOG_PATH)).digest('hex');
    const catalog = store.loadCatalog();
    const provider = Object.keys(catalog.providers || {})[0];
    assert(provider);
    const state = store.loadState();
    state.defaultProvider = provider;
    state.apiKeys[provider] = 'dummy-test-key';
    store.saveState(state);
    const after = crypto.createHash('sha256').update(fs.readFileSync(store.CATALOG_PATH)).digest('hex');
    assert.strictEqual(before, after);
    assert(store.STATE_PATH.startsWith(path.resolve(process.env.WAI_MAO_YA_DATA_DIR)));
  });

  await test('order API discovery exposes GET query fields even with an empty body schema', () => {
    const refs = ['order/list-recalled', 'order/list-pending', 'order/info',
      'orderinvoice/example', 'orderinvoice/generate-html-theme',
      'orderinvoice/get-html-theme', 'emailrecall/message-email-vars'];
    const details = {};
    for (const ref of refs) {
      const [moduleName, id] = ref.split('/');
      const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'schemas', moduleName + '.json'), 'utf8'));
      const api = schema.apis.find((item) => item.id === id);
      const detail = JSON.parse(execFileSync(process.execPath,
        [path.join(ROOT, 'scripts', 'proxy', 'api-doc.js'), '--api=' + ref],
        { cwd: TEST_ROOT, encoding: 'utf8', windowsHide: true }));
      assert.strictEqual(detail.path, api.path, ref);
      assert.strictEqual(detail.method, api.method, ref);
      assert.deepStrictEqual(detail.params, { ...(api.params_query || {}), ...(api.params || {}) }, ref);
      details[ref] = detail;
    }
    const processing = details['order/list-recalled'];
    assert.strictEqual(processing.params.recalled_at_begin.type, 'string');
    assert.strictEqual(processing.params.recalled_at_end.required, false);
    assert.strictEqual(details['order/list-pending'].params.recalled_at_begin, undefined);
    assert.strictEqual(details['order/info'].params.order_number.required, true);
    assert.strictEqual(details['order/info'].params.order_id, undefined);
    assert.strictEqual(details['orderinvoice/generate-html-theme'].params.order_number.required, true);
  });

  await test('order query and invoice payload validation follows the updated API contract', () => {
    const { validateParams } = require('../proxy/param-validator');
    const processing = { method: 'GET', path: '/api/skill/order/get-order-list' };
    const query = { pageNum: 1, recalled_at_begin: '2026-09-01', recalled_at_end: '2026-09-03',
      orderBy: 'recalled_at', orderDirect: 'desc' };
    const valid = validateParams({ ...processing, query });
    assert.strictEqual(valid.valid, true, JSON.stringify(valid));
    // This failed-type assertion also proves the new query fields are not silently ignored.
    const invalid = validateParams({ ...processing, query: { ...query, recalled_at_begin: {} } });
    assert.strictEqual(invalid.valid, false);
    assert(invalid.errors.some((error) => error.includes('recalled_at_begin')));
    const info = { method: 'GET', path: '/api/skill/order/get-order-info' };
    assert.strictEqual(validateParams({ ...info, query: { order_id: 6409 } }).valid, false);
    assert.strictEqual(validateParams({ ...info, query: { order_number: 'EXAMPLE-ORDER' } }).valid, true);
    const invoice = { method: 'POST', path: '/api/skill/addons-orderinvoice/generate-order-invoice-html' };
    assert.strictEqual(validateParams({ ...invoice, body: {} }).valid, false);
    assert.strictEqual(validateParams({ ...invoice, body: { order_number: 'EXAMPLE-ORDER' } }).valid, true);
  });

  await test('AI translation gate rejects untrusted, incomplete, and copied translations', () => {
    const gate = require('../language/ai-translation-gate');
    const provenance = {
      _translation_provenance: {
        engine: 'host_ai_model', model: 'test-model', generated_at: new Date().toISOString(), target_languages: ['cn']
      }
    };
    assert.doesNotThrow(() => gate.assertAiTranslationArtifact(provenance, ['cn'], 'test'));
    assert.throws(() => gate.assertAiTranslationArtifact({}, ['cn'], 'test'), /缺少 _translation_provenance/);
    assert.throws(() => gate.assertAiTranslationArtifact({
      _translation_provenance: { engine: 'third_party', model: 'Google Translate', generated_at: new Date().toISOString(), target_languages: ['cn'] }
    }, ['cn'], 'test'), /硬门禁/);
    const task = { needed: { main: { cn: { title: 'Summer Dress' } } }, translated: { main: { cn: { title: '夏季连衣裙' } } } };
    assert.doesNotThrow(() => gate.assertTaskTranslations(task, ['cn'], 'test', ['main']));
    task.translated.main.cn.title = 'Summer Dress';
    assert.throws(() => gate.assertTaskTranslations(task, ['cn'], 'test', ['main']), /复制原文/);
    task._translation_invariants = { 'main.cn.title': '注册品牌名称，不应翻译' };
    assert.doesNotThrow(() => gate.assertTaskTranslations(task, ['cn'], 'test', ['main']));
  });

  await test('WaiMaoYa system translation modes are blocked centrally', () => {
    const { validateParams } = require('../proxy/param-validator');
    const request = { method: 'POST', path: '/api/skill/page/create' };
    const blocked = validateParams({ ...request, body: { translate_type: 1 } });
    assert.strictEqual(blocked.valid, false);
    assert(blocked.errors.some((error) => error.includes('WaiMaoYa 系统翻译')));
    const nested = validateParams({ ...request, body: { product: { translate_type: 2 } } });
    assert.strictEqual(nested.valid, false);
    const allowed = validateParams({ ...request, body: { translate_type: 3 } });
    assert(!allowed.errors.some((error) => error.includes('WaiMaoYa 系统翻译')));
    const apiClient = require('./api-client');
    assert.throws(() => apiClient.assertNoSystemTranslation({ product: { translate_type: 1 } }), /只允许 translate_type=3/);
    assert.doesNotThrow(() => apiClient.assertNoSystemTranslation({ product: { translate_type: 3 } }));
  });

  await test('all schema danger operations are centrally classified', () => {
    const policy = require('./operation-policy');
    let total = 0;
    for (const [key, api] of policy.loadRegistry()) {
      if (api.danger !== true && api.need_permit !== true) continue;
      total++;
      const split = key.indexOf(' ');
      assert(policy.classify(key.slice(0, split), key.slice(split + 1)).destructive, key);
    }
    assert(total >= 74, 'risk registry must retain original operations plus GET disable-geo');
  });

  await test('confirmation blocks uncertain failures and consumes only on success', async () => {
    const siteConfig = require('./site-config');
    siteConfig.saveConfig('example.com', 'https://example.com/manager', 'dummy-token');
    const transport = require('./transport');
    const api = require('./api-client');
    const mutation = require('./mutation-policy');
    const body = { id: 123 };
    let challenge;
    try { await api.post('/api/skill/addons-additionattr/delete', body); }
    catch (error) {
      assert.strictEqual(error.code, 'NEED_CONFIRM');
      challenge = error.confirmation.challenge;
    }
    assert(challenge);
    mutation.confirmChallenge(challenge);
    transport.request = async () => { throw new Error('simulated transport failure'); };
    await assert.rejects(() => api.post('/api/skill/addons-additionattr/delete', body, {}, { confirmFile: challenge }), /simulated/);
    assert.strictEqual(JSON.parse(fs.readFileSync(challenge, 'utf8')).status, 'uncertain');
    await assert.rejects(() => api.post('/api/skill/addons-additionattr/delete', body, {}, { confirmFile: challenge }), /结果未知/);
    challenge = mutation.createChallenge('POST', '/api/skill/addons-additionattr/delete', body).file;
    mutation.confirmChallenge(challenge);
    transport.request = async () => ({ ok: true, code: 200, data: {}, message: 'ok' });
    await api.post('/api/skill/addons-additionattr/delete', body, {}, { confirmFile: challenge });
    assert.strictEqual(JSON.parse(fs.readFileSync(challenge, 'utf8')).status, 'consumed');
  });

  await test('multipart logical fingerprint is independent of random boundary', () => {
    const mutation = require('./mutation-policy');
    const logical = { multipart: [{ type: 'file', field: 'files', filename: 'a.txt', size: 3, sha256: 'abc' }] };
    const a = mutation.fingerprint('POST', '/api/skill/example/delete', logical);
    const b = mutation.fingerprint('POST', '/api/skill/example/delete', JSON.parse(JSON.stringify(logical)));
    assert.strictEqual(a, b);
  });

  await test('layered theme samples materialize for both families', () => {
    const store = require('../theme/sample-store');
    for (const family of ['new_default_theme', 'new_default_theme_b2b']) {
      const declared = JSON.parse(fs.readFileSync(store.familyMetaFile(family, 'sample_data.json'), 'utf8')).length;
      assert.strictEqual(store.listTemplates(family).length, declared);
    }
    for (const [identity, template] of [['new_default_theme', 'construction'], ['new_default_theme_b2b', 'construction']]) {
      const dir = store.materialize(identity, template);
      assert(fs.existsSync(path.join(dir, 'templates', 'home.json')));
      assert(fs.existsSync(path.join(dir, 'config', 'settings_data.json')));
      JSON.parse(fs.readFileSync(path.join(dir, 'templates', 'home.json'), 'utf8'));
    }
  });

  await test('llms policy preserves user content and requires all ten GEO records', () => {
    const policy = require('../builder/llms-content-policy');
    const existing = [
      '# Existing Store Knowledge',
      '',
      'A user-maintained statement that must remain by default.',
      '- Legacy endpoint: /capi/geo/product/list',
      '',
      'page_list',
      'GEO',
      '/capi/geo/page/list',
    ].join('\n');
    const merged = policy.mergeRequiredGeoRecords(existing, '# Generated Fallback', 'https://shop.example');
    assert(merged.includes('# Existing Store Knowledge'));
    assert(merged.includes('A user-maintained statement that must remain by default.'));
    assert(!merged.includes('- Legacy endpoint:'));
    assert.strictEqual(merged.split(/\r?\n/).filter((line) => line.trim() === 'page_list').length, 1);
    assert.strictEqual(policy.REQUIRED_GEO_RECORDS.length, 10);
    assert.doesNotThrow(() => policy.assertRequiredGeoRecords(merged));
    for (const record of policy.REQUIRED_GEO_RECORDS) {
      assert(merged.includes(`\n${record.id}\nGEO\n${record.path}\n`), record.id);
    }
    const broken = merged.replace('/capi/geo/page/list', '/wrong/page/list');
    assert.throws(() => policy.assertRequiredGeoRecords(broken), /GEO 契约失败/);
  });

  await test('llms semantic gate is AI-only and blocks undocumented deletion', () => {
    const policy = require('../builder/llms-content-policy');
    const baseline = policy.mergeRequiredGeoRecords('# Store\n\nKeep this user line.\nFalse line.', '', 'https://shop.example');
    const baseReview = {
      _review_provenance: { engine: 'host_ai_model', model: 'test-model', reviewed_at: new Date().toISOString() },
      baseline_sha256: policy.sha256(baseline),
      approved: true,
      deletions: [],
    };
    assert.doesNotThrow(() => policy.assertSemanticReview({ baseline, candidate: baseline, review: baseReview }));
    const candidate = baseline.replace('False line.\n', '');
    assert.throws(() => policy.assertSemanticReview({ baseline, candidate, review: baseReview }), /没有合规理由与证据/);
    const reviewed = {
      ...baseReview,
      deletions: [{ line: 'False line.', reason: 'materially_false', evidence: 'Current store data directly contradicts this line.' }],
    };
    assert.doesNotThrow(() => policy.assertSemanticReview({ baseline, candidate, review: reviewed }));
    assert.throws(() => policy.assertSemanticReview({ baseline, candidate, review: {
      ...reviewed,
      _review_provenance: { engine: 'third_party', model: 'external-reviewer' },
    } }), /宿主 Agent/);
    assert.throws(() => policy.assertSemanticReview({ baseline, candidate, review: {
      ...reviewed,
      deletions: [{ line: 'False line.', reason: 'style_preference', evidence: 'I prefer shorter prose.' }],
    } }), /删除理由不允许/);
  });

  await test('llms generator incrementally uses existing content in any workflow temp', () => {
    const work = path.join(TEST_ROOT, 'geo-llms');
    fs.mkdirSync(work, { recursive: true });
    const dataFile = path.join(work, 'site-data.json');
    const existingFile = path.join(work, 'llms-existing.txt');
    const outFile = path.join(work, 'llms.txt');
    const baselineFile = path.join(work, 'llms-baseline.txt');
    const reviewTaskFile = path.join(work, 'llms-review-task.json');
    fs.writeFileSync(dataFile, JSON.stringify({
      shop: { shopName: 'Example Store', shopType: 20, language: 'en', currency: 'USD' },
      products: [], collections: [], pages: [], blog_collections: [],
    }), 'utf8');
    fs.writeFileSync(existingFile, '# User Content\n\nKeep this custom statement.\n', 'utf8');
    execFileSync(process.execPath, [
      path.join(ROOT, 'scripts', 'builder', 'generate-llms-txt.js'),
      '--base-url=https://shop.example', `--data=${dataFile}`, `--existing=${existingFile}`,
      `--out=${outFile}`, `--baseline=${baselineFile}`, `--review-task=${reviewTaskFile}`,
    ], { cwd: ROOT, env: process.env, stdio: 'pipe', timeout: 30000, windowsHide: true });
    const output = fs.readFileSync(outFile, 'utf8');
    assert(output.includes('# User Content'));
    assert(output.includes('Keep this custom statement.'));
    const policy = require('../builder/llms-content-policy');
    assert.doesNotThrow(() => policy.assertRequiredGeoRecords(output));
    assert.strictEqual(fs.readFileSync(baselineFile, 'utf8'), output);
    const task = JSON.parse(fs.readFileSync(reviewTaskFile, 'utf8'));
    assert.strictEqual(task.required_engine, 'host_ai_model');
    assert.strictEqual(task.baseline_sha256, policy.sha256(output));
  });


  await test('page planning supports real B2B roles and refuses unsupported factory claims', async () => {
    const { checkPagePlan } = require('../builder/check-page-plan');
    const plan = {
      version: 1, build_id: 'pages-fixture', shop_type: 20, language: 'de',
      transaction_mode: 'inquiry', theme_tokens_ref: 'theme-tokens.json',
      question_pool_reason: 'Small focused catalog; one distinct buying question after deduplication.',
      pages: ['company', 'contact', 'privacy'].map((role) => ({
        key: role, roles: [role], state: 'build', reason: 'Actual business information',
        url: role === 'contact' ? '/contacts' : '/pages/' + role,
        layout_family: role === 'company' ? 'editorial' : 'policy_support',
        reader_goal: 'Understand the verified scope and choose the next action',
        voice_brief: 'An experienced product specialist speaking clearly to a procurement buyer',
        content_flow: ['State the scope', 'Explain relevant conditions', 'Offer the next action'],
        required_sections: ['scope'], question_ids: role === 'company' ? ['q1'] : [],
      })),
      questions: [{ id: 'q1', question: 'Welche Produkte bieten Sie an?', origin: 'ai_inferred',
        decision: 'selected', reason: 'Clarifies actual catalog', owner_page: 'company' }],
      home: { max_questions: 3, question_ids: ['q1'], section_roles: ['product_discovery', 'trust'], reason: 'Product-first home' },
      links: ['company', 'contact', 'privacy'].map((to) => ({ from: to === 'company' ? 'home' : 'footer',
        to, anchor_text: to, purpose: 'Find full information' })),
      gmc: { in_scope: false, reason: 'Inquiry-only trading company' },
    };
    assert.strictEqual((await checkPagePlan(plan)).ok, true);
    const unsupported = JSON.parse(JSON.stringify(plan));
    unsupported.pages[0].roles.push('manufacturing');
    assert((await checkPagePlan(unsupported)).problems.some((p) => p.includes('business evidence')));
    const crowded = JSON.parse(JSON.stringify(plan));
    crowded.home.max_questions = 0;
    assert((await checkPagePlan(crowded)).problems.some((p) => p.includes('budget')));
    const broken = JSON.parse(JSON.stringify(plan));
    broken.links[0].to = 'nonexistent';
    assert((await checkPagePlan(broken)).problems.some((p) => p.includes('missing/draft')));
    const noPoolRationale = JSON.parse(JSON.stringify(plan));
    delete noPoolRationale.question_pool_reason;
    assert((await checkPagePlan(noPoolRationale)).problems.some((p) => p.includes('not a completion target')));
    const noReaderJourney = JSON.parse(JSON.stringify(plan));
    delete noReaderJourney.pages[0].reader_goal;
    assert((await checkPagePlan(noReaderJourney)).problems.some((p) => p.includes('reader_goal')));
  });

  await test('B2C missing shipping and returns data remains pending without fabricated policies', async () => {
    const { checkPagePlan } = require('../builder/check-page-plan');
    const roles = ['company', 'contact', 'privacy', 'shipping', 'returns', 'terms'];
    const plan = {
      version: 1, build_id: 'b2c-fixture', shop_type: 10, language: 'en',
      transaction_mode: 'retail', theme_tokens_ref: 'theme-tokens.json',
      question_pool_reason: 'Business-data review before candidate expansion', questions: [],
      pages: roles.map((role) => ({ key: role, roles: [role], state: 'waiting_for_data',
        reason: 'Merchant facts needed', missing_data: [{ field: role, request: 'Provide actual ' + role, impact: 'Needed by page' }] })),
      home: { max_questions: 0, question_ids: [], section_roles: ['product_discovery'], reason: 'Policies not confirmed yet' },
      links: [], gmc: { in_scope: true, sources: [{ url: 'https://support.google.com/merchants/answer/6150244', checked_at: '2026-09-06' }],
        requirements: roles.filter((r) => r !== 'company').map((role) => ({ role, page: role, status: 'missing', reason: 'Await merchant data' })) },
    };
    const draft = await checkPagePlan(plan);
    assert(draft.ok && draft.pending.length > 0 && !draft.gmcWebsiteReady);
    const final = await checkPagePlan(plan, { phase: 'final' });
    assert(!final.ok && !final.pageDeliveryReady && final.gmcAccountApproved === null);
  });

  await test('page delivery binds actual body to review and rejects pasted product images', async () => {
    const { checkPagePlan, hash } = require('../builder/check-page-plan');
    const body = '<h2>Scope</h2><p>Actual information.</p><img src="https://shop.example/generated.webp">';
    const roles = ['company', 'contact', 'privacy'];
    const assetDir=path.join(TEST_ROOT,'page-assets');fs.mkdirSync(assetDir,{recursive:true});
    // Signature/provenance fixture only; actual Pillow decode/quality tests live in test:images.
    const imageBytes=Buffer.alloc(20);imageBytes.write('RIFF');imageBytes.writeUInt32LE(12,4);imageBytes.write('WEBP',8);imageBytes.write('VP8L',12);
    const outputHash=crypto.createHash('sha256').update(imageBytes).digest('hex');
    const refBytes=Buffer.from('source-reference-fixture'),refHash=crypto.createHash('sha256').update(refBytes).digest('hex');
    const references=[{path:'product.jpg',sha256:refHash}];
    fs.writeFileSync(path.join(assetDir,'generated.webp'),imageBytes);
    fs.writeFileSync(path.join(assetDir,'product.jpg'),refBytes);
    fs.writeFileSync(path.join(assetDir,'generation.json'),JSON.stringify({type:'reference_image_generation',model:'fixture',task_ref:'test-gen',prompt:'Reference composition',references,output_sha256:'generated-input'}));
    fs.writeFileSync(path.join(assetDir,'optimization.json'),JSON.stringify({format:'WEBP',decoded:true,width:1,height:1,input_sha256:'generated-input',output_sha256:outputHash,visual_review_required:true}));
    fs.writeFileSync(path.join(assetDir,'asset-review.json'),JSON.stringify({model:'fixture',approved:true,realistic:true,facts_preserved:true,no_ai_origin_label:true,used_as_business_evidence:false,output_sha256:outputHash}));
    const assetEvidence={slot:'page:fixture:hero',output_file:'generated.webp',output_sha256:outputHash,optimization_file:'optimization.json',review_file:'asset-review.json',product_ids:[1],references};
    const plan = {
      version: 1, build_id: 'delivery-fixture', shop_type: 20, language: 'en',
      transaction_mode: 'inquiry', theme_tokens_ref: 'theme-tokens.json',
      question_pool_reason: 'Focused fixture', questions: [],
      pages: roles.map((r, i) => ({ key: r, roles: [r], state: 'reuse', reason: 'Existing verified information',
        url: r === 'contact' ? '/contacts' : '/pages/' + r, required_sections: ['scope'],
        layout_family: 'editorial', question_ids: [], reader_goal: 'Understand verified scope and continue',
        voice_brief: 'A clear product specialist helping a real buyer',
        content_flow: ['Give the direct answer', 'Clarify conditions', 'Provide the next action'],
        assets: [{ ...assetEvidence, url: 'https://shop.example/generated.webp', origin: 'product_reference',
          reference_urls: ['https://shop.example/product.jpg'], generation_file: 'generation.json' }],
        delivery: { id: i + 1, body_sha256: hash(body), content_file: 'content.html',
          review_file: 'review.json', desktop_screenshot: 'desktop.png', tablet_screenshot: 'tablet.png', mobile_screenshot: 'mobile.png' } })),
      home: { max_questions: 0, question_ids: [], section_roles: ['product_discovery'], reason: 'No standalone FAQ needed' },
      links: roles.map((to) => ({ from: 'footer', to, anchor_text: to, purpose: 'Business information' })),
      gmc: { in_scope: false, reason: 'Inquiry site' },
    };
    const review = { model: 'test-model', approved: true, body_sha256: hash(body),
      covered_sections: ['scope'], answered_questions: [],
      reader_walkthrough: 'A buyer sees the scope, reads the applicable condition and reaches the next action without FAQ stacking.',
      checks: Object.fromEntries(['facts', 'questions', 'geo_structure', 'human_readability', 'natural_voice', 'buyer_journey', 'question_integration', 'theme_match', 'desktop', 'tablet', 'mobile', 'links', 'images'].map((k) => [k, true])) };
    const options = { phase: 'final', baseDir: assetDir, readPage: async (id) => ({ id, handle: roles[id - 1], body_html: body }),
      readFile: (p) => p.endsWith('review.json') ? JSON.stringify(review) : p.endsWith('content.html') ? body : Buffer.from('fixture evidence') };
    assert((await checkPagePlan(plan, options)).ok);
    const savedHash=plan.pages[0].assets[0].output_sha256;
    plan.pages[0].assets[0].output_sha256='changed';
    assert((await checkPagePlan(plan, options)).problems.some(p=>p.includes('changed')));
    plan.pages[0].assets[0].output_sha256=savedHash;
    plan.pages[0].assets[0].origin = 'product_original';
    assert((await checkPagePlan(plan, options)).problems.some((p) => p.includes('original')));
    plan.pages[0].assets[0].origin = 'product_reference';
    review.checks.natural_voice = false;
    assert((await checkPagePlan(plan, options)).problems.some((p) => p.includes('natural_voice')));
    review.checks.natural_voice = true;
    const changed = { ...options, readPage: async (id) => ({ id, handle: roles[id - 1], body_html: body + '<p>Unreviewed new promise.</p>' }) };
    assert((await checkPagePlan(plan, changed)).problems.some((p) => p.includes('hash')));
  });

  await test('short custom policies pass data completeness without weakening blog length', async () => {
    const { checkStageData } = require('../builder/check-stage-data');
    const content = { id: 1, handle: 'policy', title: 'Policy', body_html: '<h2>Returns</h2><p>Contact support with your order details.</p>', meta_title: 'Returns', meta_description: 'Actual return steps.' };
    const manifest = { build_id: 'short-policy', language: 'en', objects: [{ kind: 'page', id: 1, handle: 'policy' }], menus: [] };
    const options = { request: async () => ({ code: 200, data: content }) };
    assert((await checkStageData(manifest, options)).ok);
    manifest.objects[0].kind = 'blog_article';
    assert(!(await checkStageData(manifest, options)).ok);
  });

  await test('private-network download targets are rejected by policy', () => {
    const network = require('./network-policy');
    for (const ip of ['127.0.0.1', '10.0.0.1', '172.16.0.1', '192.168.1.1', '::1', 'fd00::1']) assert(network.isPrivateIp(ip), ip);
    assert(!network.isPrivateIp('8.8.8.8'));
  });

  await test('workflow dry-runs do not require a writable package temp', () => {
    const env = { ...process.env, WAI_MAO_YA_TEMP_DIR: path.join(TEST_ROOT, 'dry-run-root'), WAI_MAO_YA_SESSION: 'dry-run' };
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'builder', 'workflow-runner.js'), '--dry-run'], { cwd: ROOT, env, stdio: 'pipe', timeout: 30000, windowsHide: true });
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'geo', 'geo-runner.js'), '--dry-run'], { cwd: ROOT, env, stdio: 'pipe', timeout: 30000, windowsHide: true });
    const fullOutput = execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'geo', 'geo-runner.js'), '--scope=full', '--dry-run'], { cwd: ROOT, env, encoding: 'utf8', timeout: 30000, windowsHide: true });
    assert(fullOutput.includes('GEO scope: full'));
    assert(fullOutput.includes('llms-prepare'));
    assert(fullOutput.includes('llms-review'));
    assert(fullOutput.includes('llms-publish'));
    assert(!fs.existsSync(path.join(TEST_ROOT, 'dry-run-root')));
  });

  console.log(JSON.stringify({ ok: true, tests: results }, null, 2));
}

main().catch((error) => {
  console.error(JSON.stringify({ ok: false, message: error.stack || error.message, tests: results }, null, 2));
  process.exitCode = 1;
}).finally(() => {
  try { fs.rmSync(TEST_ROOT, { recursive: true, force: true }); } catch (_) {}
});
