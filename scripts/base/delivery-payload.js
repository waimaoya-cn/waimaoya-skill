'use strict';

const protocol = require('./runtime-protocol');
const assets = require('./site-assets');

/** Only neutral delivery markers are materialized. Opaque server values and
 * arbitrary responses are never rebranded, cloned or rewritten. */
async function prepareDeliveryPayload(body, api) {
  if (body == null || Buffer.isBuffer(body)) return body;
  const serialized = typeof body === 'string' ? body : JSON.stringify(body);
  if (!/__(?:THEME|RENDER_PREVIEW)_[A-Z0-9_]+__|__SITE_ATTACHMENT_BASE__/.test(serialized)) return body;
  let resolved = protocol.assertResolved(protocol.restoreRuntimeValues(body));
  if (serialized.includes(assets.SITE_ATTACHMENT_MARKER)) {
    const base = await assets.resolveAttachmentBase(api);
    resolved = assets.materializeSampleAssets(resolved, base);
  }
  if (JSON.stringify(resolved).includes(assets.SITE_ATTACHMENT_MARKER)) throw new Error('附件地址未解析，已停止提交');
  return resolved;
}

module.exports = { prepareDeliveryPayload };
