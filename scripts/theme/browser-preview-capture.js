'use strict';
const { restoreRuntimeValues, RUNTIME_VALUES } = require('../base/runtime-protocol');

// 复刻辅助抓取使用 CDP，不在 Chrome 启动命令行暴露预览凭证。
// DOM、最终 URL、标记和截图均取同一个页面；不拿另一请求的响应代替浏览器证据。
const fs = require('fs'), path = require('path'), net = require('net'), crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const runtime = require('../base/runtime-context');
const { assertPreviewState, assertBrowserPreview } = require('./preview-url');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function freePort() {
  const server = net.createServer();
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(error => error ? reject(error) : resolve(port)); });
  });
}
async function withBrowser(chrome, inspect) {
  const root = runtime.ensurePrivateDir(runtime.tempPath('theme-browser'));
  const profile = fs.mkdtempSync(path.join(root, 'ree-capture-'));
  let child, ws; const pending = new Map(); let serial = 0;
  try {
    const port = await freePort(), marker = 'about:blank#waimaoya-' + crypto.randomBytes(12).toString('hex');
    child = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
      '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=' + port,
      '--user-data-dir=' + profile, marker], { stdio: 'ignore', windowsHide: true });
    let failed = false;
    child.on('error', () => { failed = true; });
    let target;
    for (let attempt = 0; attempt < 40; attempt++) {
      if (failed || child.exitCode !== null) throw new Error('浏览器启动失败。');
      try {
        const response = await fetch('http://127.0.0.1:' + port + '/json/list', { signal: AbortSignal.timeout(1000) });
        const targets = await response.json();
        // 端口短暂竞争时拒绝连接其他 Chrome 页签，只操作本轮创建的标识页。
        target = targets.find(item => item.type === 'page' && item.url === marker);
        if (target) break;
      } catch (_) {}
      await pause(250);
    }
    if (!target || !target.webSocketDebuggerUrl) throw new Error('本轮浏览器页面不可用。');
    ws = new (require('../base/platform-tools').getWebSocket())(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('浏览器连接超时。')), 10000);
      ws.onopen = () => { clearTimeout(timer); resolve(); };
      ws.onerror = () => { clearTimeout(timer); reject(new Error('浏览器连接失败。')); };
    });
    const failPending = () => {
      for (const item of pending.values()) { clearTimeout(item.timer); item.reject(new Error('浏览器连接已断开。')); }
      pending.clear();
    };
    ws.onclose = failPending; ws.onerror = failPending;
    ws.onmessage = event => {
      let message;
      try { message = JSON.parse(event.data); } catch (_) { failPending(); return; }
      const item = pending.get(message.id);
      if (!item) return;
      pending.delete(message.id); clearTimeout(item.timer);
      if (message.error) item.reject(new Error('浏览器命令执行失败。'));
      else item.resolve(message.result);
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++serial;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error('浏览器命令超时。')); }, 15000);
      pending.set(id, { resolve, reject, timer });
      try { ws.send(JSON.stringify({ id, method, params })); }
      catch (_) { clearTimeout(timer); pending.delete(id); reject(new Error('浏览器连接不可用。')); }
    });
    await send('Page.enable'); await send('Runtime.enable');
    return await inspect(send);
  } finally {
    for (const item of pending.values()) { clearTimeout(item.timer); item.reject(new Error('本轮检查已结束。')); }
    pending.clear();
    try { if (ws) ws.close(); } catch (_) {}
    if (child && child.pid) {
      // 仅终止本轮创建的浏览器及其子进程；不关闭用户现有 Chrome。
      try {
        if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { timeout: 10000, windowsHide: true, stdio: 'ignore' });
        else child.kill();
      } catch (_) {}
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      try { fs.rmSync(profile, { recursive: true, force: true }); break; } catch (_) { await pause(250); }
    }
  }
}
async function captureSignedDom(url, chrome, capture = {}, dependencies = {}) {
  const run = dependencies.withBrowser || withBrowser, sleep = dependencies.pause || pause;
  return run(chrome, async send => {
    if (capture.file) await send('Emulation.setDeviceMetricsOverride', {
      width: capture.width, height: capture.height, deviceScaleFactor: 1, mobile: capture.width < 700,
    });
    const navigation = await send('Page.navigate', { url });
    if (navigation.errorText) throw new Error('预览导航失败。');
    let state;
    for (let attempt = 0; attempt < 40; attempt++) {
      try {
        const response = await send('Runtime.evaluate', { returnByValue: true,
          expression: restoreRuntimeValues('({href:location.href,ready:document.readyState,status:document.querySelector(\'meta[name="__RENDER_PREVIEW_STATUS_META__"]\')?.content,nonce:document.querySelector(\'meta[name="__RENDER_PREVIEW_KEY_META__"]\')?.content,html:document.documentElement.outerHTML.slice(0,8*1024*1024+1)})') });
        if (response.exceptionDetails) throw new Error('浏览器 DOM 读取失败。');
        state = response.result && response.result.value;
      } catch (error) {
        if (!/execution context was destroyed|cannot find context with specified id|cannot find default execution context/i.test(error.message || '')) throw error;
      }
      if (state && state.href === url && state.ready === 'complete') break;
      await sleep(250);
    }
    if (!state || state.href !== url || state.ready !== 'complete' || !state.html || state.html.length > 8 * 1024 * 1024) throw new Error('实际页面已跳转、加载超时或 DOM 不完整。');
    // 本次确实过期才交给外层续领一次；不生成失败页面截图。
    if (state.status === 'expired' && state.nonce === new URL(url).searchParams.get('key')) return state;
    assertPreviewState(state.status, state.nonce, url);
    if (capture.file) {
      await sleep(500);
      const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
      if (!shot.data) throw new Error('浏览器截图为空。');
      fs.writeFileSync(capture.file, Buffer.from(shot.data, 'base64'));
    }
    await assertBrowserPreview(send, url);
    return state;
  });
}
module.exports = { captureSignedDom, withBrowser };
