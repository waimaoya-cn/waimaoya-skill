'use strict';
const { restoreRuntimeValues, RUNTIME_VALUES } = require('../base/runtime-protocol');

const crypto = require('crypto');
const { performance } = require('perf_hooks');
const API_PATH = '/api/skill/base/get-render-preview-token';
// 参数名与服务端一致；随机 key 每次重新生成，用于避开旧 CDN 缓存并核对响应。
const PARAMETER = RUNTIME_VALUES.previewParameter;
const randomKey = () => crypto.randomBytes(16).toString('hex');

/**
 * 当前脚本进程专用的预览客户端。
 * 凭证只保存在内存中，新进程重新领取，不写共享文件。
 * 注入请求、店铺绑定和时间来源，便于测试续期、切换店铺和电脑休眠等情况。
 */
function createPreviewClient({ request, binding, clock = () => performance.now(), wallClock = Date.now }) {
  let cached = null, pending = null;
  async function credential(force = false) {
    // 对当前绑定生成指纹，切换域名或 Skill Token 后不复用旧店铺凭证。
    const current = binding();
    const identity = crypto.createHash('sha256').update(JSON.stringify(current)).digest('hex');
    // 同时检查单调时钟与系统时间；休眠、到期或时间回拨均触发重新领取。
    if (!force && cached && cached.identity === identity && clock() >= cached.started && clock() < cached.refreshAt
        && wallClock() >= cached.wallStarted && wallClock() < cached.wallRefreshAt) return cached.data;
    // 同一绑定的并发调用合并为一个 API 请求，减少重复领取和服务器开销。
    if (pending && pending.identity === identity) return pending.promise;
    const started = clock(), wallStarted = wallClock(), job = { identity };
    job.promise = (async () => {
      const response = await request('POST', API_PATH, {});
      const data = response && response.data;
      // 必须收到完整的新接口契约；接口缺失或异常时停止，不自动关闭正式商城缓存。
      if (!response || response.code !== 200 || !data || data.parameter_name !== PARAMETER
          || !/^[A-Za-z0-9_-]+\.[a-f0-9]{64}$/.test(data.parameter_value || '')
          || !Number.isInteger(data.shop_id) || data.shop_id <= 0
          || !Number.isInteger(data.expires_in) || data.expires_in <= 600 || data.expires_in > 14400
          || !Number.isInteger(data.refresh_after) || data.refresh_after <= 0 || data.refresh_after > data.expires_in - 600
          || !Number.isInteger(data.server_time) || data.expires_at !== data.server_time + data.expires_in) {
        throw new Error('预览 API 返回不完整；请更新服务端，不得自动关闭店铺缓存。');
      }
      const publicUrl = new URL(data.public_url);
      // 前台地址由当前店铺 API 返回，校验 HTTPS 和 URL 结构，避免把凭证发到错误地址。
      if (publicUrl.protocol !== 'https:' || publicUrl.username || publicUrl.password || publicUrl.search || publicUrl.hash) throw new Error('预览前台地址不安全。');
      if (crypto.createHash('sha256').update(JSON.stringify(binding())).digest('hex') !== identity) throw new Error('店铺绑定已改变，请重新生成预览地址。');
      // 刷新阈值从请求发起时计算，包含网络耗时；冻结数据避免调用者修改内存凭证。
      cached = { identity, data: Object.freeze({ ...data }), started, wallStarted,
        refreshAt: started + data.refresh_after * 1000, wallRefreshAt: wallStarted + data.refresh_after * 1000 };
      if (clock() < started || clock() >= cached.refreshAt || wallClock() < wallStarted || wallClock() >= cached.wallRefreshAt) {
        cached = null;
        throw new Error('领取预览凭证耗时异常，请重试。');
      }
      return cached.data;
    })();
    pending = job;
    try { return await job.promise; } finally { if (pending === job) pending = null; }
  }
  async function previewUrl(themeId, base, pathname = '', opts = {}) {
    // 本方法为异步方法，调用者必须 await。每次生成地址都使用新的随机 key。
    const data = await credential(!!opts.force);
    const allowed = new URL(data.public_url), root = new URL(base || data.public_url);
    const url = new URL(pathname || root.href, root.href.replace(/\/$/, '') + '/');
    if (root.origin !== allowed.origin || url.origin !== allowed.origin || url.username || url.password) throw new Error('拒绝向其他域名发送预览凭证，请使用 API 返回的 public_url。');
    if (/^\/(?:api|admin|manager)/i.test(url.pathname)) throw new Error('预览地址必须是前台商城。');
    // Skill 验收完整前台页面，拒绝残留的 iframe 临时装修或局部区块预览参数。
    // 不静默删除它们，以免把调用者指定的临时内容误当作正式页面验收。
    for (const name of url.searchParams.keys()) {
      if (/^(?:oseid|section_preview_key)(?:\[|$)/.test(name)) {
        throw new Error('预览地址含临时装修或局部区块参数，请使用完整前台页面地址。');
      }
    }
    // live 模式检查已发布的默认模版；其他模式只接受明确的正整数模版 ID。
    if (opts.live) url.searchParams.delete('preview_theme_id');
    else {
      if (!/^[1-9]\d*$/.test(String(themeId))) throw new Error('预览模版 ID 无效。');
      url.searchParams.set('preview_theme_id', String(themeId));
    }
    url.searchParams.set(data.parameter_name, data.parameter_value);
    url.searchParams.set('key', randomKey());
    return url.href;
  }
  return { credential, previewUrl };
}
let client;
function currentClient() {
  // 统一通过已有 api-client 调用 Skill API，沿用当前会话的绑定和鉴权。
  if (!client) client = createPreviewClient({
    request: (...args) => require('../base/api-client').request(...args),
    binding: () => {
      const cfg = require('../base/site-config').getCurrentConfig();
      if (!cfg || !cfg.url || !cfg.token) throw new Error('请先绑定当前店铺。');
      return { url: cfg.url, token: cfg.token };
    },
  });
  return client;
}
const previewUrl = (...args) => currentClient().previewUrl(...args);
const ensurePreviewReady = () => currentClient().credential();
function assertPreviewState(status, nonce, url) {
  // 先核对本次随机 key，再检查 active；旧缓存即使带成功状态也不能通过验收。
  const expected = new URL(url).searchParams.get('key');
  if (!/^[a-f0-9]{32}$/.test(expected || '') || nonce !== expected) throw new Error('预览校验失败：旧缓存或预览未生效。');
  if (status !== 'active') {
    const error = new Error(status === 'access_required'
      ? '免费店铺需要先在当前浏览器完成体验访问，再生成新预览地址。'
      : '预览未生效 (' + (status || 'missing') + ')，不得作为装修验收。');
    error.code = status;
    throw error;
  }
}
/** 从本次浏览器输出的 DOM 中读取标记；不允许重复标记或凭旧 HTML 判定成功。 */
function previewStateFromHtml(html) {
  const found = new Map();
  // 只读真实 head 标记，排除注释、脚本文字和正文示例中的伪 meta。
  const head = String(html).match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  if (!head) throw new Error('浏览器 DOM 缺少完整 head，不得作为验收通过。');
  const markup = head[1].replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  for (const tag of markup.match(/<meta\b[^>]*>/gi) || []) {
    const attrs = {};
    for (const attr of tag.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      const name = attr[1].toLowerCase();
      if (Object.hasOwn(attrs, name)) throw new Error('预览 meta 属性重复，不能确认实际标记。');
      attrs[name] = attr[2] ?? attr[3] ?? attr[4];
    }
    if (![RUNTIME_VALUES.previewStatusMeta, RUNTIME_VALUES.previewKeyMeta].includes(attrs.name)) continue;
    if (found.has(attrs.name)) throw new Error('预览页面标记重复，不得作为验收通过。');
    found.set(attrs.name, attrs.content);
  }
  return { status: found.get(RUNTIME_VALUES.previewStatusMeta), nonce: found.get(RUNTIME_VALUES.previewKeyMeta) };
}
/** 每次实际抓取都生成新地址；只有本次响应确实过期才允许重新领取一次。 */
async function inspectPreview(themeId, base, pathname, inspect, opts = {}, dependencies = {}) {
  const makeUrl = dependencies.previewUrl || previewUrl;
  for (let attempt = 0; attempt < 2; attempt++) {
    const url = await makeUrl(themeId, base, pathname, { ...opts, force: !!opts.force || attempt > 0 });
    const result = await inspect(url);
    if (!result) throw new Error('预览检查没有返回实际页面证据。');
    if (attempt === 0 && result.status === 'expired' && result.nonce === new URL(url).searchParams.get('key')) continue;
    assertPreviewState(result.status, result.nonce, url);
    return { url, result };
  }
}
/** 报告只保留页面路径和模版 ID，不把临时凭证和随机 key 写入长期产物。 */
function redactPreviewUrl(value) {
  const url = new URL(value);
  for (const name of [...url.searchParams.keys()]) {
    if (name.toLowerCase().startsWith(RUNTIME_VALUES.previewPrefix) || /^(?:key|access-token|token)$/i.test(name)) url.searchParams.delete(name);
  }
  url.username = ''; url.password = '';
  return url.href;
}
/** 递归清理截图和数值检查的长期证据，包括异常文本中的临时凭证。 */
function redactPreviewEvidence(value) {
  if (typeof value === 'string') {
    if (/^https?:\/\//i.test(value)) {
      try { return redactPreviewUrl(value); } catch (_) {}
    }
    return value.replace(new RegExp('([?&]' + RUNTIME_VALUES.previewPrefix + '[^=&#\\s"\']+=)[^&#\\s"\']+', 'gi'), '$1redacted');
  }
  if (Array.isArray(value)) return value.map(redactPreviewEvidence);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, redactPreviewEvidence(item)]));
  return value;
}
/** 默认前台域名取签发 API，不能把商家后台域名或复刻源站推断成商城。 */
async function resolvePreviewBase(base) {
  const data = await ensurePreviewReady();
  const url = new URL(base || data.public_url);
  if (url.origin !== new URL(data.public_url).origin || url.username || url.password || url.search || url.hash
    || /^\/(?:api|admin|manager)/i.test(url.pathname)) throw new Error('预览目标必须是当前店铺 API 返回的前台域名。');
  return url.href;
}
/** 在截图/动效结束时再确认当前页面，避免初始验证后发生跳转仍被记为通过。 */
async function assertBrowserPreview(send, url) {
  const result = await send('Runtime.evaluate', { returnByValue: true, expression: restoreRuntimeValues('(() => ({href:location.href,ready:document.readyState,status:document.querySelector(\'meta[name="__RENDER_PREVIEW_STATUS_META__"]\')?.content,nonce:document.querySelector(\'meta[name="__RENDER_PREVIEW_KEY_META__"]\')?.content}))()') });
  const state = result.result && result.result.value;
  if (result.exceptionDetails || !state || state.href !== url || state.ready !== 'complete') throw new Error('预览页面已跳转或未加载完成，请生成新地址重测。');
  assertPreviewState(state.status, state.nonce, url);
}
async function navigatePreview(send, themeId, base, pathname = '', opts = {}, dependencies = {}) {
  // 在实际浏览器中检查最终 URL、加载状态和 HTML 标记，不以单独抓取结果代替验收。
  const makeUrl = dependencies.previewUrl || previewUrl;
  const pause = dependencies.pause || (() => new Promise(r => setTimeout(r, 250)));
  for (let attempt = 0; attempt < 2; attempt++) {
    const url = await makeUrl(themeId, base, pathname, { ...opts, force: !!opts.force || attempt > 0 });
    const nav = await send('Page.navigate', { url });
    if (nav.errorText) throw new Error('预览页面导航失败。');
    let state, loaded = false;
    // 有限次数等待，避免无限重试或把尚未完成加载的页面记为成功。
    for (let i = 0; i < 40; i++) {
      let result;
      try {
        result = await send('Runtime.evaluate', { returnByValue: true, expression: restoreRuntimeValues('(() => ({href: location.href, ready: document.readyState, status: document.querySelector(\'meta[name="__RENDER_PREVIEW_STATUS_META__"]\')?.content, nonce: document.querySelector(\'meta[name="__RENDER_PREVIEW_KEY_META__"]\')?.content}))()') });
      } catch (error) {
        // 导航切换页面时，旧执行上下文可能短暂消失；只等待这些明确的过渡异常。
        // 仍受原有循环次数限制，连接失败、权限错误等其他异常立即向上抛出。
        if (!/execution context was destroyed|cannot find context with specified id|cannot find default execution context/i.test(String(error.message || ''))) throw error;
        await pause();
        continue;
      }
      state = result.result && result.result.value;
      if (state && state.href === url && state.ready === 'complete') { loaded = true; break; }
      await pause();
    }
    if (!loaded) throw new Error('预览跳转或加载超时，不得作为验收通过。');
    // 仅当前请求确实返回 expired 时续期重试一次；其他错误或旧响应立即失败。
    if (state.status === 'expired' && state.nonce === new URL(url).searchParams.get('key') && attempt === 0) continue;
    assertPreviewState(state.status, state.nonce, url);
    return url;
  }
}
module.exports = { API_PATH, PARAMETER, createPreviewClient, previewUrl, randomKey, ensurePreviewReady, assertPreviewState, navigatePreview, inspectPreview, previewStateFromHtml, redactPreviewUrl, redactPreviewEvidence, resolvePreviewBase, assertBrowserPreview };
if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2), data = await ensurePreviewReady();
    const pathArg = args.find(x => x.startsWith('--path='));
    const themeArg = args.find(x => x.startsWith('--theme-id='));
    const url = await previewUrl(themeArg && themeArg.slice(11), data.public_url, pathArg ? pathArg.slice(7) : '/', { live: !themeArg });
    // 输出仅供打开预览浏览器；临时 URL 不应放入报告、网站正文或公开消息。
    process.stdout.write(JSON.stringify({ preview_url: url, expires_at: data.expires_at }) + '\n');
  })().catch(() => { console.error('无法取得预览地址，请检查绑定和服务端预览配置；未更改缓存设置。'); process.exitCode = 2; });
}
