'use strict';
require('./legacy-compat').importLegacyEnvironment();


const dns = require('dns').promises;
const net = require('net');

function isPrivateIp(value) {
  const ip = String(value || '').toLowerCase();
  if (net.isIPv4(ip)) {
    const octets = ip.split('.').map(Number);
    return octets[0] === 10 || octets[0] === 127 || octets[0] === 0 ||
      (octets[0] === 169 && octets[1] === 254) ||
      (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
      (octets[0] === 192 && octets[1] === 168) ||
      (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127) ||
      octets[0] >= 224;
  }
  if (net.isIPv6(ip)) {
    if (ip.startsWith('::ffff:')) {
      const mapped = ip.slice(7);
      if (net.isIPv4(mapped)) return isPrivateIp(mapped);
      const groups = mapped.split(':');
      if (groups.length === 2 && groups.every(x => /^[0-9a-f]{1,4}$/.test(x))) {
        const n = groups.map(x => parseInt(x, 16));
        return isPrivateIp([n[0] >> 8, n[0] & 255, n[1] >> 8, n[1] & 255].join('.'));
      }
    }
    return ip === '::1' || ip === '::' || ip.startsWith('fe8') || ip.startsWith('fe9') ||
      ip.startsWith('fea') || ip.startsWith('feb') || ip.startsWith('fc') || ip.startsWith('fd') ||
      ip.startsWith('::ffff:127.') || ip.startsWith('::ffff:10.') || ip.startsWith('::ffff:192.168.');
  }
  return false;
}

async function assertPublicHttpUrl(value, options = {}) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error(`不支持的 URL 协议: ${url.protocol}`);
  if (url.username || url.password) throw new Error('URL 不得包含用户名或密码');
  if (options.allowPrivate || process.env.WAI_MAO_YA_ALLOW_PRIVATE_NETWORK === '1') return url;
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || isPrivateIp(host)) throw new Error('拒绝访问本机或私有网络地址');
  let addresses;
  try { addresses = await dns.lookup(host, { all: true, verbatim: true }); }
  catch (error) { throw new Error(`域名解析失败: ${error.message}`); }
  if (!addresses.length || addresses.some((item) => isPrivateIp(item.address))) throw new Error('域名解析到本机或私有网络地址');
  return url;
}

module.exports = { isPrivateIp, assertPublicHttpUrl };
