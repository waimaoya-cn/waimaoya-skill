'use strict';
// Shared by standalone decoration and site-builder; no dependency on a builder state file.
const fs=require('fs'),path=require('path');
const W=require('../builder/workflow-state');
const text=v=>typeof v==='string'&&v.trim().length>0;
function readAssets(base, themeId) {
  const manifest = W.readJson(path.join(base, 'decoration-assets.json'));
  if (manifest.version !== 1 || !text(manifest.language) || String(manifest.theme_id) !== String(themeId) ||
      !Array.isArray(manifest.assets)) throw Error('Mismatched decoration asset manifest');
  return manifest;
}
function approvedAsset(manifest, slot, base, actualFile) {
  const items = manifest.assets.filter(a => a.slot === slot);
  if (items.length !== 1) throw Error('Missing/duplicate reviewed decoration asset: ' + slot);
  const a = items[0], output = W.fileEvidence(base, a.output_file);
  if (output.sha256 !== a.output_sha256 || (actualFile && W.digest(fs.readFileSync(actualFile)) !== output.sha256)) throw Error('Decoration asset changed after review: ' + slot);
  if (!['product_reference', 'ai_generated', 'business_original', 'licensed', 'icon'].includes(a.origin)) throw Error('Product originals/sample placeholders cannot be decoration assets');
  require('./optimize-webp').assertWebpBuffer(fs.readFileSync(W.containedFile(base, a.output_file)));
  if (!/\.webp$/i.test(a.output_file)) throw Error('Approved output filename must be .webp');
  const review = W.readJson(W.containedFile(base, a.review_file));
  if (review.output_sha256 !== output.sha256 || !text(review.model) || review.approved !== true ||
      review.realistic !== true || review.facts_preserved !== true || review.no_ai_origin_label !== true) throw Error('Asset needs actual visual/factual/origin-label review: ' + slot);
  if (['product_reference','ai_generated'].includes(a.origin) && review.used_as_business_evidence !== false) throw Error('AI image cannot be accepted as factory/certificate/test/case evidence: ' + slot);
  const optimization = W.readJson(W.containedFile(base, a.optimization_file));
  if (optimization.output_sha256 !== output.sha256 || optimization.format !== 'WEBP' || optimization.decoded !== true ||
      !(optimization.width > 0 && optimization.height > 0) || optimization.visual_review_required !== true) throw Error('Missing/stale WebP optimization report');
  if (a.origin === 'product_reference') {
    if (!Array.isArray(a.product_ids) || !a.product_ids.length || !a.product_ids.every(n => Number.isInteger(n) && n > 0) ||
        !Array.isArray(a.references) || !a.references.length) throw Error('Missing actual product references');
    for (const ref of a.references) {
      if (W.fileEvidence(base, ref.path).sha256 !== ref.sha256 || ref.sha256 === output.sha256) throw Error('Original product file reused or changed');
    }
    const gen = W.readJson(W.containedFile(base, a.generation_file));
    if (gen.type !== 'reference_image_generation' || !text(gen.model) || !text(gen.task_ref) || !text(gen.prompt) ||
        gen.output_sha256 !== optimization.input_sha256 || JSON.stringify(gen.references) !== JSON.stringify(a.references)) throw Error('Resize/crop/reformat is not AI reference generation');
  }
  if (['licensed','business_original','icon'].includes(a.origin) && !text(a.source_ref)) throw Error('Missing source/license/business evidence');
  return W.containedFile(base, a.output_file);
}

function resolveAssets(themeId, args = process.argv.slice(2)) {
  const runtime=require('../base/runtime-context');
  const value=args.find(x=>x.startsWith('--assets='))?.slice(9);
  const file=value?runtime.resolveRuntimePath(value):runtime.tempPath('theme-decoration',String(themeId),'decoration-assets.json');
  const base=path.dirname(file);
  if(path.basename(file)!=='decoration-assets.json')throw Error('--assets must name decoration-assets.json');
  return {base,manifest:readAssets(base,themeId),file};
}
module.exports={readAssets,approvedAsset,resolveAssets};
