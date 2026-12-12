'use strict';
// Evidence completeness gate, not a substitute for actually reading/rendering the website.
const path = require('path');
const fs = require('fs');
const W = require('./workflow-state');
const D = require('./delivery-policy');
const publicImageCopyPolicy = require('../theme/public-image-copy-policy');
const DEVICES = ['desktop','tablet','mobile'];
const CHECKS = ['language','typography','spacing','links','contact_actions','navigation','images','responsive','console_network','keyboard_forms','content_truth','no_ai_image_origin_labels'];
const text = v => typeof v === 'string' && v.trim().length > 0;
function validateDeliveryReview(r, c, base, expectedPages = []) {
  const problems = [], fail = m => problems.push(m);
  function evidence(e) {
    try {
      if (!e || W.fileEvidence(base,e.path).sha256 !== e.sha256) throw Error('changed');
      return W.containedFile(base,e.path);
    }
    catch (_) { fail('Missing/stale evidence: ' + (e?.path || '?')); return null; }
  }
  if (!r || r.version !== 1 || r.build_id !== c.build_id || D.normalizeLanguage(r.language) !== D.normalizeLanguage(c.language)) return {ok:false,problems:['Review build/language mismatch']};
  if (!text(r.model) || !Array.isArray(r.inputs) || !r.inputs.length) fail('Model and final content input hashes required');
  (r.inputs || []).forEach(evidence);
  const cases = r.cases || [];
  const visual = c.modules.some(m => ['theme','pages'].includes(m));
  const targets = [...new Set([...(visual ? ['/'] : []), ...expectedPages])];
  if (visual) {
    if (!Array.isArray(r.targets) || !r.targets.length || r.targets.some(t => !text(t.path) || !text(t.reason) || !/^\/(?!\/)/.test(t.path))) fail('Page coverage plan required');
    for (const t of r.targets || []) targets.push(t.path);
    for (const url of new Set(targets)) for (const device of DEVICES) {
      const matching = cases.filter(x => x.path === url && x.device === device);
      if (matching.length !== 1) { fail('Missing/duplicate real QA: '+url+' '+device); continue; }
      const test = matching[0], w = test.viewport?.width, h = test.viewport?.height;
      if (!Number.isInteger(w) || !Number.isInteger(h) || h < 500 ||
          (device==='desktop' ? w<1200 : device==='tablet' ? w<700 || w>1100 : w<320 || w>500)) fail('Invalid device viewport: '+device);
      if (!Number.isFinite(Date.parse(test.checked_at)) || !['host_browser','playwright','cdp'].includes(test.engine) || !text(test.url)) fail('Real browser evidence required');
      if (String(test.theme_id) !== String(r.theme_id)) fail('QA theme mismatch');
      try { const u=new URL(test.url); if (!['http:','https:'].includes(u.protocol) || u.pathname!==url) fail('QA URL/path mismatch'); } catch (_) { fail('Invalid QA URL'); }
      evidence(test.screenshot); const domFile=evidence(test.dom); evidence(test.interaction_log);
      if(domFile){
        const labels=publicImageCopyPolicy.scanPublicHtml(fs.readFileSync(domFile,'utf8'),`${url}.${device}.dom`);
        for(const hit of labels)fail(`${url} ${device} AI image origin label: ${hit.excerpt}`);
      }
      for (const key of CHECKS) if (test.checks?.[key] !== true) fail(url+' '+device+' unverified: '+key);
      if (test.content_inputs_sha256 !== W.digest(r.inputs)) fail('QA does not bind final reviewed inputs');
    }
    if (c.modules.includes('theme')) {
      for (const kind of ['navigation','capacity','assets']) if (r.design_review?.[kind] !== true) fail('Unreviewed design decision: '+kind);
    }
  }
  if (!Array.isArray(r.issues)) fail('Issue ledger required, even when empty');
  for (const issue of r.issues || []) {
    if (!text(issue.id) || !text(issue.problem) || !['fixed','not_applicable','open'].includes(issue.status)) { fail('Invalid QA issue'); continue; }
    if (issue.status==='open') fail('Unresolved QA defect: '+issue.id);
    else if (issue.status==='fixed') {
      if (!text(issue.fix) || !Array.isArray(issue.retests) || !issue.retests.length) fail('Fix lacks regression evidence: '+issue.id);
      (issue.retests || []).forEach(evidence);
    } else { if (!text(issue.reason)) fail('Issue exclusion needs evidence-based rationale'); evidence(issue.evidence); }
  }
  return {ok:!problems.length,problems,devices:DEVICES,targets:[...new Set(targets)],note:'Evidence hashes prove consistency/completeness only, not authenticity, semantic truth or visual quality.'};
}
function validateDecorationReview(r, shopUrl, themeId, base) {
  if (!r || !text(r.task_ref) || !text(r.shop_url) || String(r.theme_id)!==String(themeId))
    return {ok:false,problems:['Standalone review needs task_ref/shop_url/exact theme_id']};
  try { if(W.siteKey(r.shop_url)!==W.siteKey(shopUrl)) throw Error('mismatch'); }
  catch(_){ return {ok:false,problems:['Standalone review belongs to a different shop']}; }
  // Reuse only the pure evidence validator. No build-context/page-plan/task-state is read.
  return validateDeliveryReview({...r,build_id:r.task_ref},{build_id:r.task_ref,language:r.language,modules:['theme']},base);
}
async function checkStandalone(args) {
  const themeId=args.find(v=>v.startsWith('--decoration='))?.slice(13);
  if(!/^[1-9]\d*$/.test(themeId||''))throw Error('--decoration requires the actual theme ID');
  const runtime=require('../base/runtime-context'),config=require('../base/site-config').getCurrentConfig();
  if(!config?.url)throw Error('Bound shop required');
  const reviewArg=args.find(v=>v.startsWith('--review='))?.slice(9);
  const file=reviewArg?runtime.resolveRuntimePath(reviewArg):runtime.tempPath('theme-decoration',themeId,'delivery-review.json');
  const base=path.dirname(file),r=W.readJson(file),api=require('../base/api-client');
  const report=validateDecorationReview(r,config.url,themeId,base);
  await D.assertDefaultLanguage({language:r.language},(...v)=>api.request(...v));
  const live=await api.get('/api/skill/theme/get-shop-theme-list');
  if(live.code!==200 || !Array.isArray(live.data) || !live.data.some(t=>String(t.id)===String(themeId)))report.problems.push('Actual theme not found in bound shop');
  const policy=require('../theme/decoration-policy'),resolved=policy.resolveAssets(themeId,args);
  if(D.normalizeLanguage(resolved.manifest.language)!==D.normalizeLanguage(r.language))report.problems.push('Asset language differs from reviewed default language');
  if(!resolved.manifest.assets.length&&!text(resolved.manifest.no_assets_reason))report.problems.push('No assets or scoped no-assets reason');
  for(const a of resolved.manifest.assets){try{policy.approvedAsset(resolved.manifest,a.slot,resolved.base);}catch(e){report.problems.push(e.message);}}
  report.ok=!report.problems.length;
  console.log(JSON.stringify(report,null,2));process.exitCode=report.ok?0:2;
}
async function main() {
  if (process.argv.includes('--dry-run') || process.argv.includes('--help')) { console.log('Read-only delivery-review.json + live default language/home SEO; three-device evidence and closed issue ledger. Standalone decoration: --decoration=<theme_id> [--review=<temp/file.json>] [--assets=<temp/decoration-assets.json>]; no builder state files required.'); return; }
  if(process.argv.some(v=>v.startsWith('--decoration=')))return checkStandalone(process.argv.slice(2));
  const runtime=require('../base/runtime-context'), base=runtime.tempPath('site-builder');
  const c=W.readJson(path.join(base,'build-context.json')), r=W.readJson(path.join(base,'delivery-review.json'));
  const config=require('../base/site-config').getCurrentConfig();
  if (!config || W.siteKey(config.url)!==W.siteKey(c.shop_url)) throw Error('Bound shop mismatch');
  const api=require('../base/api-client');
  await D.assertDefaultLanguage(c,(...v)=>api.request(...v));
  let pages=[];
  if(c.modules.includes('pages')) pages=W.readJson(path.join(base,'page-plan.json')).pages.filter(p=>['build','reuse'].includes(p.state)).map(p=>p.url);
  const report=validateDeliveryReview(r,c,base,pages);
  if(c.modules.includes('theme')) {
    const target=W.readJson(path.join(base,'target-theme.json'));
    if(target.build_id!==c.build_id || String(target.theme_id)!==String(r.theme_id)) report.problems.push('Actual target theme mismatch');
    const imagePolicy=require('../theme/decoration-policy');
    const assets=imagePolicy.readAssets(base,target.theme_id);
    if(assets.build_id!==c.build_id)report.problems.push('Decoration assets belong to another build');
    if (!assets.assets.length && !text(assets.no_assets_reason)) report.problems.push('No decoration assets or reason');
    for(const a of assets.assets) { try { imagePolicy.approvedAsset(assets,a.slot,base); } catch(e) { report.problems.push(e.message); } }
  }
  if(c.modules.includes('seo')) {
    const live=await api.request('GET','/api/skill/addons-siteseo/get');
    if(Number(live?.code)!==200) report.problems.push('Website SEO plugin unavailable; do not bypass permissions');
    for(const k of ['seo_title','seo_description','seo_keywords']) {
      if(!text(r.home_seo?.[k]) || live.data?.seo?.[k]!==r.home_seo[k]) report.problems.push('Homepage SEO differs from AI-reviewed payload: '+k);
    }
    if(r.home_seo_review?.engine!=='host_ai_model' || !text(r.home_seo_review?.model) || r.home_seo_review?.approved!==true ||
      r.home_seo_review?.payload_sha256!==W.digest(r.home_seo)) report.problems.push('Homepage SEO requires language/fact-aware AI review');
    if(r.home_seo_review?.rendered_head_verified!==true) report.problems.push('Homepage rendered title/meta not verified');
    try { if(W.fileEvidence(base,r.home_seo_review.head_evidence.path).sha256!==r.home_seo_review.head_evidence.sha256) throw Error('stale'); }
    catch(_){report.problems.push('Missing/stale homepage rendered head evidence');}
  }
  report.ok=!report.problems.length;
  console.log(JSON.stringify(report,null,2)); process.exitCode=report.ok?0:2;
}
module.exports={validateDeliveryReview,validateDecorationReview,DEVICES,CHECKS};
if(require.main===module) main().catch(e=>{console.error(e.message);process.exitCode=2;});
