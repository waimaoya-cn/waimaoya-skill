/* eslint-disable */
/**
 * Shared source policy for theme assets.
 *
 * Priority is deliberately data-driven and must not be duplicated by callers:
 * explicit mapping -> native host result -> local asset -> configured external
 * provider -> sample-theme fallback.  Native generation is a delegated host
 * operation; Node never substitutes an external provider for it.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const NATIVE_DELEGATION_EXIT = 3;

function isCoreMobileAsset(sectionType, field) {
  const mobile = /^mb_|^mobile_/.test(String(field || ''));
  return mobile && ['slider', 'banner-with-slider', 'image-with-text-2', 'image-with-text-overlay', 'hero'].includes(String(sectionType || ''));
}

function createNativeTaskManifest({ themeId, product, outDir, tasks }) {
  const manifest = {
    version: 1,
    type: 'waimaoya-native-image-delegation',
    themeId: Number(themeId),
    product: product || '',
    createdAt: new Date().toISOString(),
    instructions: 'Generate every task with the host native image capability. Save each local output and return a result manifest with jobs:[{id,path}]. Do not use an external provider as a substitute.',
    jobs: tasks.map((task) => ({
      id: String(task.globalIndex),
      sectionKey: task.sectionKey || '',
      blockKey: task.blockKey || null,
      field: task.field,
      prompt: task.prompt,
      width: task.size.width,
      height: task.size.height,
      targetPath: task.outFile,
      role: isCoreMobileAsset(task.sectionType, task.field) ? 'independent-mobile-hero' : 'image',
    })),
  };
  const output = path.join(outDir, 'native-image-tasks.json');
  fs.writeFileSync(output, JSON.stringify(manifest, null, 2), 'utf8');
  return { output, manifest };
}

function loadNativeResults(file, tasks) {
  if (!file) return new Map();
  const data = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  if (!data || data.version !== 1 || !Array.isArray(data.jobs)) throw new Error('Invalid native image result manifest');
  const byId = new Map(data.jobs.map((job) => [String(job.id), job]));
  const resolved = new Map();
  for (const task of tasks) {
    const item = byId.get(String(task.globalIndex));
    if (!item) continue;
    const source = path.resolve(String(item.path || ''));
    if (!source || !fs.existsSync(source) || !fs.statSync(source).isFile()) throw new Error('Native result is missing: ' + task.globalIndex);
    resolved.set(task.globalIndex, source);
  }
  return resolved;
}

function sourceLabel({ explicit, native, local, external, sample }) {
  if (explicit) return 'explicit';
  if (native) return 'native';
  if (local) return 'local';
  if (external) return 'external';
  if (sample) return 'sample-fallback';
  return 'missing';
}

module.exports = { NATIVE_DELEGATION_EXIT, isCoreMobileAsset, createNativeTaskManifest, loadNativeResults, sourceLabel };
