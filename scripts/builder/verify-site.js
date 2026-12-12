/* eslint-disable */
/**
 * 智能建站-验收检查
 * 检查：首页 SEO（siteseo）、sitemap、robots（公开 GET，customfile 仅记录来源）、运营就绪（支付/物流/邮件，仅提示）
 * 用法：node scripts/builder/verify-site.js
 * 退出码：0 全部通过；1 存在阻断项（SEO/sitemap/robots）
 */
const path = require('path');
const fs = require('fs');
const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const api = require(path.join(SKILL_ROOT, 'scripts/base/api-client'));
const { REQUIRED_GEO_RECORDS, assertRequiredGeoRecords } = require('./llms-content-policy');

// robots 的存在性以公开响应为准；后台文件记录不能证明已发布。
async function checkPublicRobots(baseR, cfR, customFiles) {
  const result = {
    ok: false,
    files: customFiles,
    customfile_present: customFiles.some((n) => /^robots\.txt$/i.test(n)),
    customfile_status: cfR.code,
    source: 'public_get',
    base_url_source: '/api/skill/base/get-site-base-url.data.public_url',
    url: null, final_url: null, http_status: null, content_type: null,
    reason: null,
  };
  let url;
  try {
    if (baseR.code !== 200 || !baseR.data || !baseR.data.public_url) throw new Error('missing public_url');
    const base = new URL(baseR.data.public_url);
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password) throw new Error('invalid public_url');
    url = new URL('/robots.txt', base).href;
    result.url = url;
  } catch (_) {
    result.reason = 'public_url_unavailable';
    return result;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    // 不带后台认证信息；仅获取官方 public_url 的公开 robots.txt。
    const response = await fetch(url, { method: 'GET', redirect: 'follow', signal: controller.signal });
    result.http_status = response.status;
    result.final_url = response.url || url;
    result.content_type = response.headers.get('content-type') || '';
    if (!response.ok) {
      result.reason = 'http_status';
      return result;
    }
    const text = (await response.text()).replace(/^\uFEFF/, '');
    result.content_length = text.length;
    // 检查内容，不能让 200 的登录页、HTML 错误页或 JSON 错误通过。
    if (/\b(?:text\/html|application\/xhtml\+xml)\b/i.test(result.content_type) ||
        /<!doctype\s+html\b|<\/?(?:html|head|body|title|script|div|p|h[1-6])(?:\s|>)/i.test(text)) {
      result.reason = 'html_response';
      return result;
    }
    const lines = text.split(/\r?\n/).map((line) => line.replace(/#.*/, '').trim()).filter(Boolean);
    // 空白/纯注释的 text/plain 是有效的空规则集，不额外要求放行或禁止策略。
    const emptyRules = lines.length === 0 && /^text\/plain\b/i.test(result.content_type);
    const hasDirective = lines.some((line) => /^(?:user-agent|allow|disallow|sitemap|crawl-delay)\s*:/i.test(line));
    result.empty_rule_set = emptyRules;
    result.has_robots_directive = hasDirective;
    result.ok = emptyRules || hasDirective;
    result.reason = result.ok ? 'public_robots_available' : 'unrecognized_content';
  } catch (e) {
    result.reason = controller.signal.aborted ? 'request_timeout' : 'request_failed';
    result.error = String(e.message || e);
  } finally {
    clearTimeout(timer);
  }
  return result;
}

async function checkPublicLlms(baseR, llmsR) {
  const records = (llmsR.data && llmsR.data.list) || [];
  const result = {
    ok: false,
    customfile_present: records.some((item) => /^llms\.txt$/i.test(String(item.file_name || ''))),
    source: 'public_get',
    base_url_source: '/api/skill/base/get-site-base-url.data.public_url',
    url: null,
    http_status: null,
    content_type: null,
    required_geo_records: REQUIRED_GEO_RECORDS.length,
    reason: null,
  };
  let url;
  try {
    if (baseR.code !== 200 || !baseR.data || !baseR.data.public_url) throw new Error('missing public_url');
    const base = new URL(baseR.data.public_url);
    if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password) throw new Error('invalid public_url');
    url = new URL('/llms.txt', base).href;
    result.url = url;
  } catch (_) {
    result.reason = 'public_url_unavailable';
    return result;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, { method: 'GET', redirect: 'follow', signal: controller.signal });
    result.http_status = response.status;
    result.content_type = response.headers.get('content-type') || '';
    if (!response.ok) { result.reason = 'http_status'; return result; }
    const text = (await response.text()).replace(/^\uFEFF/, '');
    result.content_length = text.length;
    if (/\b(?:text\/html|application\/xhtml\+xml)\b/i.test(result.content_type) || /<!doctype\s+html\b|<html(?:\s|>)/i.test(text)) {
      result.reason = 'html_response';
      return result;
    }
    assertRequiredGeoRecords(text);
    result.ok = true;
    result.reason = 'public_llms_contract_valid';
  } catch (error) {
    result.reason = controller.signal.aborted ? 'request_timeout' : 'contract_or_request_failed';
    result.error = String(error.message || error);
  } finally {
    clearTimeout(timer);
  }
  return result;
}

async function main() {
  const report = { links: null, seo: null, sitemap: null, robots: null, llms: null, ops: null, config: null };

  // 可选数据源安全捕获：插件未开通（10000014）等失败时记录为未就绪/缺口，不中断其他检查
  const safe = (fn) => fn().catch((e) => ({ code: -1, message: String(e.message || e), data: null }));
  const [seoR, smR, cfR, llmsR, payR, shipR, mailR, baseR] = await Promise.all([
    safe(() => api.request('GET', '/api/skill/addons-siteseo/get')),
    safe(() => api.request('GET', '/api/skill/addons-sitemap/get-sitemap-info')),
    safe(() => api.request('GET', '/api/skill/addons-customfile/list')),
    safe(() => api.request('GET', '/api/skill/addons-customfile/list?pageNum=1&pageSize=20&file_name=llms.txt')),
    safe(() => api.request('GET', '/api/skill/payment/active-payment-list')),
    safe(() => api.request('GET', '/api/skill/shipping/get-shipping-list')),
    safe(() => api.request('GET', '/api/skill/addons-notice/get')),
    safe(() => api.request('GET', '/api/skill/base/get-site-base-url')),
  ]);

  const seo = (seoR.data && seoR.data.seo) || {};
  report.seo = { ok: !!(seo.seo_title && seo.seo_description), seo_title: seo.seo_title || '', seo_description: seo.seo_description || '' };
  report.sitemap = { ok: !!(smR.data && smR.data.is_exist), is_exist: !!(smR.data && smR.data.is_exist) };
  const customFiles = ((cfR.data && cfR.data.list) || []).map((x) => String(x.file_name || x.name || ''));
  report.robots = await checkPublicRobots(baseR, cfR, customFiles);
  report.llms = await checkPublicLlms(baseR, llmsR);
  const pay = (payR.data || []);
  const ship = ((shipR.data && shipR.data.list) || []);
  const mailStatus = mailR.data && mailR.data.email_status;
  report.ops = {
    payment: { ok: pay.length > 0, count: pay.length },
    shipping: { ok: ship.length > 0, count: ship.length },
    email: { ok: String(mailStatus) === '1', status: mailStatus },
  };

  // 配置环境检查（只提示，不阻断）：基础四项 / notice 邮件 / goseo / gcookie / scripttag / tag / language / currency
  const [cfgBasic, cfgNotice, cfgGoseo, cfgGcookie, cfgScript, cfgTag, cfgLang, cfgCur] = await Promise.all([
    safe(() => api.request('GET', '/api/skill/system-setting/basic-get')),
    safe(() => api.request('GET', '/api/skill/addons-notice/get')),
    safe(() => api.request('GET', '/api/skill/addons-goseo/get')),
    safe(() => api.request('GET', '/api/skill/addons-gcookie/get')),
    safe(() => api.request('GET', '/api/skill/addons-scripttag/list')),
    safe(() => api.request('GET', '/api/skill/product-tag/list?pageNum=1&pageSize=1')),
    safe(() => api.request('GET', '/api/skill/addons-language/get')),
    safe(() => api.request('GET', '/api/skill/addons-currency/get-currency')),
  ]);
  const bd = cfgBasic.data || {};
  const nd = cfgNotice.data || {};
  const gd = cfgGoseo.data || {};
  const cd = cfgGcookie.data || {};
  const sd = cfgScript.data || {};
  const tagTotal = (cfgTag.data && (cfgTag.data.total != null ? cfgTag.data.total : (cfgTag.data.list || []).length)) || 0;
  report.config = {
    basic: { site_name: !!bd.site_name, site_logo: !!bd.site_logo, site_email: !!bd.site_email, language: bd.language, currency: bd.currency },
    notice: { email_status: nd.email_status, store_name: !!nd.store_name, email_address: !!nd.email_address },
    goseo: { logo_status: gd.logo_status, sitelinks_search_box: gd.sitelinks_search_box, product_review: gd.product_review },
    gcookie: { status: cd.status },
    scripttag: { count: (sd.list || sd.data || []).length },
    tag: { tagCount: tagTotal },
    language: { status: cfgLang.data && cfgLang.data.status },
    currency: { enable: cfgCur.data && (cfgCur.data.enable != null ? cfgCur.data.enable : cfgCur.data.currency_enable) },
  };

  const blockers = [];
  if (!report.seo.ok) blockers.push('首页 SEO 缺失或未开通 siteseo 插件（seo_title/seo_description）');
  if (!report.sitemap.ok) blockers.push('sitemap 未就绪（系统自动生成、异步中，稍后重跑本脚本确认；未开通 sitemap 插件则记录缺口）');
  if (!report.robots.ok) blockers.push('公开 robots.txt 未通过核查（' + report.robots.reason + '；详见 robots 响应证据，后台记录不代表公开可访问）');
  if (!report.llms.ok) blockers.push('公开 llms.txt 未通过 10 组 GEO 记录契约（' + report.llms.reason + '；按 docs/llms.md 增量更新并完成 AI 核验后重试）');
  const reportJson = { checkedAt: new Date().toISOString(), ...report, blockers, ok: blockers.length === 0 };
  const outFile = require('../base/runtime-context').tempPath('site-builder', 'verify-report.json');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify(reportJson, null, 2), 'utf8');
  console.log(JSON.stringify({ seo: report.seo, sitemap: report.sitemap.ok, robots: report.robots.ok, llms: report.llms.ok, ops: report.ops, config: report.config, blockers, ok: reportJson.ok, outFile }, null, 2));
  process.exit(reportJson.ok ? 0 : 1);
}

main().catch((e) => { console.error('ERROR: ' + e.message); process.exit(1); });
