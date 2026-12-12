'use strict';
const { restoreRuntimeValues, RUNTIME_VALUES } = require('../base/runtime-protocol');
require('../base/legacy-compat').importLegacyEnvironment();

// 只用隔离目录、模拟 API 和模拟浏览器；不修改店铺，不启动真实浏览器或连接远程 Linux。
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'waimaoya-preview-entry-'));
process.env.WAI_MAO_YA_TEMP_DIR = path.join(scratch, 'runtime');
process.env.WAI_MAO_YA_SESSION = 'preview-entry-tests';
const preview = require('./preview-url');
const qa = require('./ree-qa');
const { parseArgs } = require('./ree-interaction');
const tests = [];
async function test(name, run) { await run(); tests.push(name); }
function dom(url, status = 'active', nonce = new URL(url).searchParams.get('key')) {
  return restoreRuntimeValues(`<html><head><meta content='${status}' name='__RENDER_PREVIEW_STATUS_META__'><meta name="__RENDER_PREVIEW_KEY_META__" content="${nonce}"></head><body><h1>Example</h1></body></html>`);
}
async function main() {
  let calls = 0;
  const client = preview.createPreviewClient({ binding: () => ({ url: 'https://admin.example.com/apimanager666', token: 'fixture' }),
    request: async () => { calls++; return { code: 200, data: { shop_id: 5, public_url: 'https://shop.example.com',
      parameter_name: preview.PARAMETER, parameter_value: 'fixture.' + 'a'.repeat(64), server_time: 1000,
      expires_at: 15400, expires_in: 14400, refresh_after: 13800 } }; } });
  const urls = [], dependencies = { previewUrl: (...args) => client.previewUrl(...args), fetchDom: (url, chrome, capture) => {
    urls.push(url);
    if (capture.file) fs.writeFileSync(capture.file, 'simulated screenshot');
    return dom(url);
  } };
  await test('DOM plus three screenshots each use a fresh URL with one in-memory credential', async () => {
    const result = await qa.capturePreview(22, 'simulated-browser', {}, dependencies);
    assert.equal(result.result.status, 'active');
    const shots = await qa.screenshot(22, path.join(scratch, 'shots'), 'simulated-browser', dependencies);
    assert.equal(shots.length, 3);
    assert.equal(urls.length, 4); assert.equal(new Set(urls).size, 4); assert.equal(calls, 1);
    for (const url of urls) {
      assert.equal(new URL(url).origin, 'https://shop.example.com');
      assert.equal(new URL(url).searchParams.get('preview_theme_id'), '22');
      assert.equal(new URL(url).searchParams.get(preview.PARAMETER), 'fixture.' + 'a'.repeat(64));
    }
  });
  await test('stale CDN DOM fails before accepting any screenshot', async () => {
    const stale = dom(urls[0]); let visits = 0;
    await assert.rejects(qa.capturePreview(22, 'simulated-browser', {}, { ...dependencies, fetchDom: () => { visits++; return stale; } }), /旧缓存/);
    assert.equal(visits, 1);
  });
  await test('only current expired response renews once; stale expired and access gate stop', async () => {
    const forces = []; let visits = 0;
    const make = async (...args) => { forces.push(args[3].force); return client.previewUrl(...args); };
    await qa.capturePreview(22, 'simulated-browser', {}, { previewUrl: make,
      fetchDom: url => dom(url, visits++ === 0 ? 'expired' : 'active') });
    assert.deepEqual(forces, [false, true]);
    visits = 0;
    await assert.rejects(qa.capturePreview(22, 'simulated-browser', {}, { previewUrl: make,
      fetchDom: url => { visits++; return dom(url, 'expired'); } }));
    assert.equal(visits, 2);
    visits = 0;
    await assert.rejects(qa.capturePreview(22, 'simulated-browser', {}, { previewUrl: make,
      fetchDom: url => { visits++; return dom(url, 'expired', 'old'); } }));
    assert.equal(visits, 1);
    await assert.rejects(qa.capturePreview(22, 'simulated-browser', {}, { previewUrl: make,
      fetchDom: url => dom(url, 'access_required') }), /免费店铺/);
  });
  await test('Chrome errors cannot pass by returning partial stdout; profile cleanup remains isolated', () => {
    assert.throws(() => qa.fetchDom(urls[0], 'simulated-browser', {}, () => {
      const error = new Error('timed out ' + urls[0]); error.stdout = dom(urls[0]); throw error;
    }), /抓取失败/);
    assert.throws(() => qa.fetchDom(urls[0], 'simulated-browser', {}, () => ''), /抓取失败/);
    assert.throws(() => qa.fetchDom(urls[0], 'simulated-browser', { file: path.join(scratch, 'missing.png'), width: 390, height: 844 }, () => dom(urls[0])), /抓取失败/);
    const folders = fs.readdirSync(path.join(scratch, 'runtime', 'sessions', 'preview-entry-tests', 'theme-browser'));
    assert.equal(folders.length, 0);
  });
  await test('HTML markers ignore body, scripts and comments; duplicated real markers fail', () => {
    const markup = dom(urls[0]);
    assert.equal(preview.previewStateFromHtml(markup).status, 'active');
    assert.throws(() => preview.previewStateFromHtml('<h1>Incomplete DOM</h1>'));
    const fake = restoreRuntimeValues('<head><!--<meta name="__RENDER_PREVIEW_STATUS_META__" content="active">--><script>"<meta name=\'__RENDER_PREVIEW_STATUS_META__\' content=\'active\'>"</script></head><body><meta name="__RENDER_PREVIEW_STATUS_META__" content="active"></body>');
    assert.equal(preview.previewStateFromHtml(fake).status, undefined);
    assert.throws(() => preview.previewStateFromHtml(markup.replace('</head>', restoreRuntimeValues('<meta name="__RENDER_PREVIEW_STATUS_META__" content="active"></head>'))), /重复/);
  });
  await test('report redaction preserves business query and never stores preview secret', () => {
    const url = new URL(urls[0]); url.searchParams.set('q', 'business');
    const evidence = preview.redactPreviewEvidence({ nested: [{ url: url.href }], error: 'request failed ' + url.href });
    assert.equal(new URL(evidence.nested[0].url).searchParams.get('q'), 'business');
    assert.equal(new URL(evidence.nested[0].url).searchParams.get(preview.PARAMETER), null);
    assert.equal(new URL(evidence.nested[0].url).searchParams.get('key'), null);
    assert(!JSON.stringify(evidence).includes('fixture.'));
  });
  await test('end-of-capture checks reject page redirects and changed nonce', async () => {
    const url = urls[0], state = { href: url, ready: 'complete', status: 'active', nonce: new URL(url).searchParams.get('key') };
    const send = async () => ({ result: { value: state } });
    await preview.assertBrowserPreview(send, url);
    state.href = 'https://reference.example.com'; await assert.rejects(preview.assertBrowserPreview(send, url));
    state.href = url; state.nonce = 'stale'; await assert.rejects(preview.assertBrowserPreview(send, url));
  });
  await test('same browser navigation supplies DOM and screenshot; redirects and failed navigation stop', async () => {
    const { captureSignedDom } = require('./browser-preview-capture');
    const url = urls[0], key = new URL(url).searchParams.get('key'), file = path.join(scratch, 'cdp.png');
    const state = { href: url, ready: 'complete', status: 'active', nonce: key, html: dom(url) };
    const actions = [];
    const send = async (method, params) => {
      actions.push(method);
      if (method === 'Page.navigate') { assert.equal(params.url, url); return {}; }
      if (method === 'Page.captureScreenshot') return { data: Buffer.from('simulated screenshot').toString('base64') };
      if (method === 'Runtime.evaluate') return { result: { value: state } };
      return {};
    };
    const dependencies = { withBrowser: async (chrome, inspect) => inspect(send), pause: async () => {} };
    const captured = await captureSignedDom(url, 'simulated-browser', { file, width: 390, height: 844 }, dependencies);
    assert.equal(captured.html, state.html); assert.equal(captured.status, 'active'); assert.equal(actions.filter(item => item === 'Page.navigate').length, 1);
    assert.equal(actions.filter(item => item === 'Page.captureScreenshot').length, 1);
    assert.equal(fs.readFileSync(file, 'utf8'), 'simulated screenshot');
    state.href = 'https://shop.example.com/other';
    await assert.rejects(captureSignedDom(url, 'simulated-browser', {}, dependencies), /跳转/);
    state.href = url; state.status = 'expired'; actions.length = 0;
    await captureSignedDom(url, 'simulated-browser', { file, width: 390, height: 844 }, dependencies);
    assert(!actions.includes('Page.captureScreenshot'));
    await assert.rejects(captureSignedDom(url, 'simulated-browser', {}, {
      ...dependencies, withBrowser: async (chrome, inspect) => inspect(async () => ({ errorText: 'failed' })),
    }), /导航失败/);
  });
  await test('all current-store QA entries use central signed flow; source URL cannot select target', () => {
    const options = parseArgs(['22', '--source-url=https://reference.example.com', '--chrome=simulated-browser']);
    assert.equal(options.chrome, 'simulated-browser');
    const root = path.resolve(__dirname, '../..');
    for (const file of ['ree-qa.js', 'ree-interaction.js', 'qa-rendered-visual.js', 'check-rendered-layout.js', 'ree-generate.js', 'theme-new.js']) {
      const source = fs.readFileSync(path.join(__dirname, file), 'utf8');
      assert(!/[?&]preview_theme_id=/.test(source), file + ' must not handcraft preview links');
      assert(!/cache-set/.test(source), file + ' must not change cache settings for previews');
    }
    const interaction = fs.readFileSync(path.join(__dirname, 'ree-interaction.js'), 'utf8');
    assert(!interaction.includes('resolveHost')); assert(interaction.includes('navigatePreview(send, themeId, null'));
    const document = fs.readFileSync(path.join(root, 'docs/theme/page-cache-gate.md'), 'utf8');
    assert(document.includes('不修改 CF 规则')); assert(document.includes('业务数据缓存'));
  });
  await test('legacy Vue content submits skip Liquid credentials; new or unknown themes never silently skip', async () => {
    const { ensureRenderPreview } = require('./ensure-render-preview');
    let tokenCalls = 0;
    const dependencies = { ensurePreviewReady: async () => { tokenCalls++; } };
    const init = identity => ({ request: async (method, api) => {
      assert.equal(method, 'GET'); assert.equal(api, '/api/skill/base/init');
      return { code: 200, data: { shop_theme_identity: identity } };
    } });
    for (const identity of ['default_theme', 'platform_theme']) {
      const result = await ensureRenderPreview(init(identity), { allowLegacyVue: true }, dependencies);
      assert.equal(result.applicable, false);
    }
    assert.equal(tokenCalls, 0);
    await ensureRenderPreview(init('new_default_theme'), { allowLegacyVue: true }, dependencies);
    await ensureRenderPreview(init('new_default_theme_b2b'), { allowLegacyVue: true }, dependencies);
    await ensureRenderPreview(init('custom_unknown'), { allowLegacyVue: true }, dependencies);
    assert.equal(tokenCalls, 3);
    // 创建新架构主题即使当前默认主题是 Vue，也必须准备新主题的签名预览。
    await ensureRenderPreview(init('default_theme'), {}, dependencies); assert.equal(tokenCalls, 4);
    await assert.rejects(ensureRenderPreview({ request: async () => ({ code: 400 }) }, { allowLegacyVue: true }, dependencies));
    assert.equal(tokenCalls, 4);
  });
  console.log(JSON.stringify({ ok: true, tests }, null, 2));
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => fs.rmSync(scratch, { recursive: true, force: true }));
