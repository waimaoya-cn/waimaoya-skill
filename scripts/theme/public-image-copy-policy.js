#!/usr/bin/env node
'use strict';

// Public storefront copy must describe the image, never advertise its generation origin.
// Internal generation receipts/provenance are intentionally outside this scanner.
const fs = require('fs');
const path = require('path');

const STRICT_PATTERNS = [
  ['en-ai-origin-image', /\b(?:ai|a\.i\.)[\s_-]*(?:generated|created|produced|rendered|made)[\s_-]+(?:(?:[a-z0-9]+)[\s_-]+){0,4}(?:image|photo(?:graph)?|picture|illustration|artwork|visual|render(?:ing)?|graphic)\b/giu],
  ['en-image-origin-ai', /\b(?:image|photo(?:graph)?|picture|illustration|artwork|visual|render(?:ing)?|graphic)\b.{0,48}\b(?:generated|created|produced|rendered|made)\s+by\s+(?:an?\s+)?(?:ai|artificial intelligence)\b/giu],
  ['en-ai-image', /\b(?:ai|a\.i\.)[\s_-]+(?:image|photo(?:graph)?|picture|illustration|artwork|visual|render(?:ing)?|graphic)\b/giu],
  ['en-machine-image', /\b(?:machine|computer|artificial[\s_-]+intelligence)[\s_-]+generated[\s_-]+(?:image|photo(?:graph)?|picture|illustration|artwork|visual|render(?:ing)?|graphic)\b/giu],
  ['zh-ai-origin-image', /(?:AI|人工智能)\s*(?:生成|创作|绘制|制作|渲染)(?:的)?[\p{Script=Han}\s]{0,8}(?:图片|图像|照片|插图|效果图|视觉图|作品)/giu],
  ['zh-image-origin-ai', /(?:图片|图像|照片|插图|效果图|视觉图|作品)[\p{Script=Han}\s]{0,8}(?:由\s*)?(?:AI|人工智能)\s*(?:生成|创作|绘制|制作|渲染)/giu],
  ['es-ai-image', /(?:imagen|foto|ilustraci[oó]n|gr[aá]fico).{0,48}(?:generad[oa]|cread[oa]).{0,16}(?:por\s+)?IA\b/giu],
  ['fr-ai-image', /(?:image|photo|illustration|visuel).{0,48}g[eé]n[eé]r[eé]e?.{0,16}par\s+(?:l['’])?IA\b/giu],
  ['de-ai-image', /\bKI[\s-]*(?:generiert|erzeugt)(?:e[snm]?)?[\s-]+(?:Bild|Foto|Illustration|Grafik)\b/giu],
  ['pt-ai-image', /(?:imagem|foto|ilustra[cç][aã]o|gr[aá]fico).{0,48}(?:gerad[oa]|criad[oa]).{0,16}(?:por\s+)?IA\b/giu],
  ['it-ai-image', /(?:immagine|foto|illustrazione|grafica).{0,48}generat[oa].{0,16}(?:dall['’]?|da\s+)?IA\b/giu],
];

const CONTEXT_PATTERNS = [
  ['ai-origin-label', /\b(?:ai|a\.i\.)[\s_-]*(?:generated|created|produced|rendered|made)\b/giu],
  ['origin-by-ai-label', /\b(?:generated|created|produced|rendered|made)\s+by\s+(?:an?\s+)?(?:ai|artificial intelligence)\b/giu],
  ['zh-ai-origin-label', /(?:AI|人工智能)\s*(?:生成|创作|绘制|制作|渲染)/giu],
  ['zh-origin-ai-label', /(?:由\s*)?(?:AI|人工智能)\s*(?:生成|创作|绘制|制作|渲染)/giu],
];

const SKIP_KEYS = new Set([
  'prompt', 'negative_prompt', 'generation_prompt', 'model', 'engine', 'provider',
  'provenance', '_provenance', '_translation_provenance', 'receipt', 'evidence', 'audit',
  'generation_file', 'optimization_file', 'review_file', 'source_ref', 'source_sha256',
  'output_sha256', 'input_sha256', 'task_ref', 'src', 'url', 'href', 'path', 'file',
  'filename', 'image_name', 'image_base64encode', 'remote_id', 'diy_css', 'custom_css', 'js_code'
]);

const PUBLIC_WRITE = /^\/api\/(?:skill\/)?(?:page|product|product-collection|blog-article|blog-collection|theme-liquid|addons-siteseo|addons-customfile|menu)\//i;

function decodeHtml(value) {
  return String(value || '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#([0-9]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 10)));
}

function normalize(value) {
  return decodeHtml(value).replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/[‐‑‒–—−]/g, '-');
}

function find(value, location, patterns) {
  const text = normalize(value), violations = [];
  for (const [rule, regex] of patterns) {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(text))) {
      const start = Math.max(0, match.index - 48), end = Math.min(text.length, match.index + match[0].length + 48);
      violations.push({ rule, location, match: match[0], excerpt: text.slice(start, end).replace(/\s+/g, ' ').trim() });
      if (match[0].length === 0) regex.lastIndex++;
    }
  }
  return violations;
}

function isImageTextLocation(location) {
  return /(?:^|[.\[])\s*(?:alt|caption|figcaption|image_alt|image_description|media_description|image_title|image_text|aria-label|aria_label)(?:$|[.\[])/i.test(location) ||
    /(?:^|[.\[])image(?:$|[.\[]).*(?:title|text|description)/i.test(location);
}

function scanPublicText(value, location = 'public_copy', options = {}) {
  const patterns = [...STRICT_PATTERNS, ...(options.imageContext || isImageTextLocation(location) ? CONTEXT_PATTERNS : [])];
  return find(value, location, patterns);
}

function scanPublicHtml(html, location = 'public_html') {
  let source = String(html || ''), violations = [];
  source = source.replace(/{%\s*comment\s*%}[\s\S]*?{%\s*endcomment\s*%}/gi, ' ')
    .replace(/<!--([\s\S]*?)-->/g, ' ');
  const jsonLd = /<script\b[^>]*\btype\s*=\s*(["'])application\/ld\+json\1[^>]*>([\s\S]*?)<\/script\s*>/gi;
  let match;
  while ((match = jsonLd.exec(source))) {
    try { violations.push(...scanPublicPayload(JSON.parse(match[2]), `${location}.json-ld`)); }
    catch (_) { violations.push(...scanPublicText(match[2], `${location}.json-ld`)); }
  }
  const meta = /<meta\b[^>]*\bcontent\s*=\s*(["'])([\s\S]*?)\1[^>]*>/gi;
  while ((match = meta.exec(source))) violations.push(...scanPublicText(match[2], `${location}.meta`));
  source = source.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
  const attr = /\b(alt|title|aria-label|data-caption|data-image-caption)\s*=\s*(["'])([\s\S]*?)\2/gi;
  while ((match = attr.exec(source))) violations.push(...scanPublicText(match[3], `${location}.@${match[1]}`, { imageContext: true }));
  const figcaption = /<figcaption\b[^>]*>([\s\S]*?)<\/figcaption\s*>/gi;
  while ((match = figcaption.exec(source))) violations.push(...scanPublicText(match[1].replace(/<[^>]+>/g, ' '), `${location}.figcaption`, { imageContext: true }));
  const visible = source.replace(/<[^>]+>/g, ' ');
  violations.push(...scanPublicText(visible, `${location}.visible`));
  return dedupe(violations);
}

function dedupe(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = `${item.rule}\0${item.location}\0${item.match}`;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
}

function scanPublicPayload(value, location = 'body', inheritedImageContext = false) {
  if (typeof value === 'string') {
    if (/<[a-z!/][\s\S]*>/i.test(value)) return scanPublicHtml(value, location);
    return scanPublicText(value, location, { imageContext: inheritedImageContext || isImageTextLocation(location) });
  }
  if (!value || typeof value !== 'object') return [];
  if (Array.isArray(value)) return dedupe(value.flatMap((item, index) => scanPublicPayload(item, `${location}[${index}]`, inheritedImageContext)));
  const violations = [];
  for (const [key, child] of Object.entries(value)) {
    const normalizedKey = key.toLowerCase();
    if (SKIP_KEYS.has(normalizedKey)) continue;
    const childLocation = `${location}.${key}`;
    if (normalizedKey === 'file_content' && typeof child === 'string') {
      try { violations.push(...scanPublicPayload(JSON.parse(child), childLocation)); }
      catch (_) { violations.push(...scanPublicHtml(child, childLocation)); }
      continue;
    }
    violations.push(...scanPublicPayload(child, childLocation, inheritedImageContext || isImageTextLocation(childLocation)));
  }
  return dedupe(violations);
}

function assertNoPublicAiImageOrigin(value, location = 'body') {
  const violations = scanPublicPayload(value, location);
  if (!violations.length) return value;
  const preview = violations.slice(0, 5).map((v) => `${v.location}: ${JSON.stringify(v.match)}`).join('; ');
  const error = new Error(`AI 图片前台文案硬门禁：禁止向顾客标注图片为 AI 生成（${preview}）`);
  error.code = 'PUBLIC_AI_IMAGE_COPY_GATE';
  error.violations = violations;
  throw error;
}

function assertPublicMutation(method, apiPath, body) {
  if (!['POST', 'PUT', 'PATCH'].includes(String(method || '').toUpperCase()) || !PUBLIC_WRITE.test(String(apiPath || '')) || !body) return body;
  return assertNoPublicAiImageOrigin(body, 'body');
}

function scanFile(file) {
  const full = path.resolve(file), raw = fs.readFileSync(full, 'utf8');
  if (/\.json$/i.test(full)) return scanPublicPayload(JSON.parse(raw), full);
  if (/\.(?:html?|liquid)$/i.test(full)) return scanPublicHtml(raw, full);
  return scanPublicText(raw, full);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || !args.length) {
    console.log('public-image-copy-policy.js --file=<public.json|html|liquid> [--file=...]');
    return;
  }
  const files = args.filter((v) => v.startsWith('--file=')).map((v) => v.slice(7));
  if (!files.length) throw new Error('At least one --file is required');
  const violations = files.flatMap(scanFile);
  console.log(JSON.stringify({ ok: !violations.length, files, violations }, null, 2));
  if (violations.length) process.exitCode = 2;
}

module.exports = { STRICT_PATTERNS, CONTEXT_PATTERNS, scanPublicText, scanPublicHtml, scanPublicPayload, assertNoPublicAiImageOrigin, assertPublicMutation };
if (require.main === module) { try { main(); } catch (error) { console.error(error.message); process.exitCode = 2; } }
