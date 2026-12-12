#!/usr/bin/env node
'use strict';
// Objective plan/content checks. AI factual and visual review remains a separate obligation.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const hash = (text) => crypto.createHash('sha256').update(String(text)).digest('hex');
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const array = (value) => Array.isArray(value) ? value : [];
const publicPath = (value) => typeof value === 'string' && /^\/(?!\/)/.test(value) && !/[\s<>]/.test(value);
const CAPABILITY_ROLES = ['manufacturing', 'quality', 'certifications', 'customization'];
const STATES = ['build', 'reuse', 'waiting_for_data', 'omit'];
const publicImageCopyPolicy = require('../theme/public-image-copy-policy');

async function checkPagePlan(plan, options = {}) {
  const phase = options.phase || 'plan';
  const problems = [], pending = [], warnings = [], checked = [];
  const fail = (msg) => problems.push(msg);
  const baseDir = options.baseDir || process.cwd();
  function readEvidence(file) {
    if (!nonempty(file)) throw new Error('Missing evidence file');
    return (options.readFile || ((p) => fs.readFileSync(p)))(path.resolve(baseDir, file));
  }
  if (!['plan', 'available', 'final'].includes(phase)) fail('Unknown phase: ' + phase);
  if (!plan || plan.version !== 1 || !nonempty(plan.build_id) || ![10, 20].includes(plan.shop_type) || !nonempty(plan.language)) {
    return { ok: false, problems: ['page-plan requires version=1, build_id, shop_type=10/20 and language'], pending, warnings };
  }
  const pages = array(plan.pages), questions = array(plan.questions), links = array(plan.links);
  const byKey = new Map(), byQuestion = new Map();
  if (!pages.length) fail('Page plan is empty');
  if (!['retail', 'inquiry', 'hybrid'].includes(plan.transaction_mode)) fail('Missing actual transaction_mode');
  if (!nonempty(plan.theme_tokens_ref)) fail('Missing shared theme_tokens_ref');
  for (const p of pages) {
    if (!nonempty(p.key) || byKey.has(p.key)) fail('Missing/duplicate page key: ' + p.key);
    byKey.set(p.key, p);
    if (!STATES.includes(p.state)) fail(p.key + ': invalid state');
    if (!array(p.roles).length || !nonempty(p.reason)) fail(p.key + ': roles and applicability reason required');
    if (p.state === 'omit') continue;
    if (p.state === 'waiting_for_data') {
      pending.push({ page: p.key, gaps: array(p.missing_data) });
      if (!array(p.missing_data).length) fail(p.key + ': waiting page requires missing_data');
      for (const gap of array(p.missing_data)) {
        if (!nonempty(gap.field) || !nonempty(gap.request) || !nonempty(gap.impact)) fail(p.key + ': gap needs field/request/impact');
      }
      continue;
    }
    if (!nonempty(p.layout_family) || !array(p.required_sections).length) fail(p.key + ': layout and required_sections required');
    if (!nonempty(p.reader_goal) || !nonempty(p.voice_brief) || !array(p.content_flow).length || array(p.content_flow).some((step) => !nonempty(step))) {
      fail(p.key + ': reader_goal, voice_brief and non-empty content_flow required');
    }
    if (array(p.roles).some((r) => CAPABILITY_ROLES.includes(r)) && !array(p.evidence_refs).length) fail(p.key + ': capability page lacks business evidence');
    if (array(p.roles).includes('contact') && p.url !== '/contacts') fail(p.key + ': contact must use /contacts');
    if (!publicPath(p.url)) fail(p.key + ': expected site-relative URL');
  }
  const required = ['company', 'contact', 'privacy'];
  if (['retail', 'hybrid'].includes(plan.transaction_mode)) required.push('shipping', 'returns', 'terms');
  for (const role of required) {
    if (!pages.some((p) => p.state !== 'omit' && array(p.roles).includes(role))) fail('Unplanned business information: ' + role);
  }
  if (!nonempty(plan.question_pool_reason)) fail('Question pool scope rationale required; question count is not a completion target');
  for (const q of questions) {
    if (!nonempty(q.id) || byQuestion.has(q.id)) fail('Missing/duplicate question id: ' + q.id);
    byQuestion.set(q.id, q);
    if (!nonempty(q.question) || !nonempty(q.reason) || !['selected', 'deferred', 'rejected'].includes(q.decision)) fail(q.id + ': missing question/decision/reason');
    if (!['ai_inferred', 'customer', 'product', 'research'].includes(q.origin)) fail(q.id + ': unknown origin');
    if (q.origin !== 'ai_inferred' && !array(q.source_refs).length) fail(q.id + ': observed question needs a source');
    if (q.decision === 'selected') {
      const owner = byKey.get(q.owner_page);
      if (!owner || !['build', 'reuse'].includes(owner.state)) fail(q.id + ': selected answer needs an active owner page');
      if (!owner || !array(owner.question_ids).includes(q.id)) fail(q.id + ': owner page does not cover selected question');
    }
  }
  for (const p of pages) for (const id of array(p.question_ids)) {
    const q = byQuestion.get(id);
    if (!q || q.decision !== 'selected' || q.owner_page !== p.key) fail(p.key + ': invalid owned question ' + id);
  }
  const home = plan.home || {};
  if (!Number.isInteger(home.max_questions) || home.max_questions < 0) fail('Home question budget must be a non-negative integer');
  if (!nonempty(home.reason) || !array(home.section_roles).includes('product_discovery')) fail('Home needs a rationale and product discovery alongside trust/answers');
  const homeIds = array(home.question_ids);
  if (new Set(homeIds).size !== homeIds.length || homeIds.length > home.max_questions) fail('Home exceeds its question budget or repeats questions');
  for (const id of homeIds) {
    const q = byQuestion.get(id);
    if (!q || q.decision !== 'selected') fail('Home uses unselected question: ' + id);
    else if (!links.some((l) => l.from === 'home' && l.to === q.owner_page)) fail('Home answer lacks link to full answer: ' + id);
  }
  for (const link of links) {
    const target = byKey.get(link.to);
    if (!target || !['build', 'reuse'].includes(target.state)) fail('Link targets missing/draft page: ' + link.to);
    if (!nonempty(link.from) || !nonempty(link.anchor_text) || !nonempty(link.purpose)) fail('Link needs source, anchor text and purpose');
  }
  for (const p of pages.filter((p) => ['build', 'reuse'].includes(p.state))) {
    if (!links.some((l) => l.to === p.key)) fail(p.key + ': orphan page, no planned incoming link');
  }

  const gmc = plan.gmc || {};
  if (typeof gmc.in_scope !== 'boolean') fail('GMC scope must be explicit');
  if (plan.shop_type === 10 && gmc.in_scope === false && !nonempty(gmc.reason)) fail('B2C GMC exclusion needs the actual scope reason');
  if (gmc.in_scope) {
    if (plan.transaction_mode === 'inquiry') pending.push({ area: 'gmc', reason: 'Direct purchase is not established' });
    const sources = array(gmc.sources);
    if (!sources.length || sources.some((s) => !/^https:\/\/support\.google\.com\/merchants\//.test(s.url || '') || !Number.isFinite(Date.parse(s.checked_at)))) fail('GMC requires dated official source checks');
    const requirements = array(gmc.requirements);
    for (const role of ['contact', 'shipping', 'returns', 'privacy', 'terms']) {
      if (!requirements.some((r) => r.role === role)) fail('GMC content review lacks role: ' + role);
    }
    for (const r of requirements) {
      if (!['verified', 'missing', 'not_applicable'].includes(r.status) || !nonempty(r.reason)) fail('Invalid GMC requirement: ' + r.role);
      const p = byKey.get(r.page);
      if (r.status === 'verified' && (!p || !['build', 'reuse'].includes(p.state) || !array(p.roles).includes(r.role) || !array(r.evidence_refs).length)) fail('GMC verified requirement lacks matching page/evidence: ' + r.role);
      if (r.status === 'missing') pending.push({ area: 'gmc', role: r.role, reason: r.reason });
      if (r.role === 'returns' && r.status !== 'not_applicable' && p && array(p.roles).some((x) => ['privacy', 'terms', 'faq'].includes(x))) fail('GMC return policy requires its own page URL');
    }
  }

  if (phase !== 'plan') for (const p of pages.filter((p) => ['build', 'reuse'].includes(p.state))) {
    try {
      const d = p.delivery || {};
      let body;
      if (array(p.roles).includes('contact')) {
        body = String(readEvidence(d.content_file));
      } else {
        if (!Number.isInteger(d.id) || d.id <= 0 || typeof options.readPage !== 'function') throw new Error('Actual page id and live readback required');
        const actual = await options.readPage(d.id);
        if (!actual || Number(actual.id) !== d.id || p.url !== '/pages/' + actual.handle) throw new Error('Actual page/handle differs from plan');
        body = String(actual.body_html || '');
      }
      if (!body.trim() || hash(body) !== d.body_sha256) throw new Error('Readback body missing or differs from reviewed body hash');
      const originLabels = publicImageCopyPolicy.scanPublicHtml(body, `${p.key}.body_html`);
      if (originLabels.length) throw new Error('AI image origin label in public page copy: ' + originLabels[0].excerpt);
      const review = JSON.parse(String(readEvidence(d.review_file)));
      if (review.body_sha256 !== d.body_sha256 || review.approved !== true || !nonempty(review.model)) throw new Error('Review is missing or stale');
      for (const name of ['facts', 'questions', 'geo_structure', 'human_readability', 'natural_voice', 'buyer_journey', 'question_integration', 'theme_match', 'desktop', 'tablet', 'mobile', 'links', 'images']) {
        if (review.checks?.[name] !== true) throw new Error('Review incomplete: ' + name);
      }
      if (!nonempty(review.reader_walkthrough)) throw new Error('Review missing actual buyer reader walkthrough');
      for (const section of p.required_sections) if (!array(review.covered_sections).includes(section)) throw new Error('Unreviewed required section: ' + section);
      for (const id of array(p.question_ids)) if (!array(review.answered_questions).includes(id)) throw new Error('Unreviewed buyer question: ' + id);
      for (const shot of [d.desktop_screenshot, d.tablet_screenshot, d.mobile_screenshot]) if (!readEvidence(shot).length) throw new Error('Empty screenshot evidence');
      const images = [...body.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
      for (const url of images) {
        const asset = array(p.assets).find((a) => a.url === url);
        if (!asset) throw new Error('Rendered image missing source record: ' + url);
        if (!nonempty(asset.slot)) throw new Error('Rendered image missing shared asset slot: ' + url);
        require('../theme/decoration-policy').approvedAsset({assets:array(p.assets)}, asset.slot, baseDir);
        if (asset.origin === 'product_original') throw new Error('Custom page must generate from product reference, not paste original');
        if (asset.origin === 'product_reference') {
          if (!array(asset.reference_urls).length || asset.reference_urls.includes(url) || !readEvidence(asset.generation_file).length) throw new Error('Product-reference image lacks generated output/evidence');
        }
        if (!['product_reference', 'ai_generated', 'business_original', 'licensed'].includes(asset.origin)) throw new Error('Unknown image origin');
      }
      checked.push({ page: p.key, id: d.id || null, body_sha256: d.body_sha256 });
    } catch (error) { fail(p.key + ': ' + error.message); }
  }
  if (phase === 'available') {
    const gaps = options.businessGaps || [];
    for (const p of pending) {
      const key = p.page || ('gmc:' + (p.role || 'transaction'));
      if (!gaps.some(g => g.kind === 'business_data' && g.targets?.includes(key))) fail('Unregistered deferred business information: ' + key);
    }
  }
  const complete = phase === 'final' && !problems.length && !pending.length;
  return { ok: !problems.length && (phase !== 'final' || !pending.length), phase, buildId: plan.build_id,
    requiredRoles: required, problems, pending, warnings, checked, pageDeliveryReady: complete,
    gmcWebsiteReady: gmc.in_scope ? complete : null, gmcAccountApproved: null,
    note: 'File/hash checks bind review evidence; semantic truth, actual pixels and GMC account approval are not established by this script.' };
}

async function main() {
  const runtime = require('../base/runtime-context');
  const args = process.argv.slice(2);
  const arg = (key) => args.find((x) => x.startsWith('--' + key + '='))?.slice(key.length + 3);
  if (args.includes('--help')) { console.log('check-page-plan.js [--phase=plan|available|final] [--plan=<page-plan.json>]'); return; }
  const file = runtime.resolveRuntimePath(arg('plan') || runtime.tempPath('site-builder', 'page-plan.json'));
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  const report = await checkPagePlan(plan, { phase: arg('phase') || 'plan', businessGaps: arg('phase') === 'available' ? require('./delivery-policy').loadBusinessGaps(path.dirname(file)) : [], baseDir: path.dirname(file),
    readPage: async (id) => {
      const r = await require('../base/api-client').request('POST', '/api/skill/page/info?id=' + id);
      if (Number(r?.code) !== 200) throw new Error('page/info failed');
      return r.data;
    } });
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.ok ? 0 : 2;
}
module.exports = { checkPagePlan, hash };
if (require.main === module) main().catch((error) => { console.error(error.message); process.exitCode = 2; });
