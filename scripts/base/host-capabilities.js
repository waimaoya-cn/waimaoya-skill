#!/usr/bin/env node
'use strict';
require('./legacy-compat').importLegacyEnvironment();


function parseBool(value) {
  if (typeof value === 'boolean') return value;
  if (value === undefined || value === null || value === '') return undefined;
  return ['1', 'true', 'yes', 'y', 'on'].includes(String(value).trim().toLowerCase());
}

function parseJsonCapabilities() {
  const candidates = [
    ['WAI_MAO_YA_HOST_CAPABILITIES', process.env.WAI_MAO_YA_HOST_CAPABILITIES],
    ['AGENT_MODEL_CAPABILITIES', process.env.AGENT_MODEL_CAPABILITIES],
    ['CODEX_MODEL_CAPABILITIES', process.env.CODEX_MODEL_CAPABILITIES],
  ];
  for (const [source, raw] of candidates) {
    if (!raw) continue;
    try { return { source, value: JSON.parse(raw) }; }
    catch (_) { return { source, value: {}, invalid: true }; }
  }
  return { source: 'none', value: {} };
}

function firstDefined(values, fallback = false) {
  for (const value of values) if (value !== undefined) return value;
  return fallback;
}

function detect(overrides = {}) {
  const parsed = parseJsonCapabilities();
  const raw = parsed.value || {};
  const imageGeneration = firstDefined([
    parseBool(overrides.image_generation),
    parseBool(process.env.WAI_MAO_YA_NATIVE_IMAGE_SUPPORTED),
    parseBool(process.env.AGENT_NATIVE_IMAGE_SUPPORTED),
    parseBool(process.env.CODEX_NATIVE_IMAGE_SUPPORTED),
    parseBool(process.env.CODEX_IMAGE_GENERATION_SUPPORTED),
    parseBool(raw.image_generation), parseBool(raw.imageGeneration), parseBool(raw.images),
  ]);
  const browser = firstDefined([
    parseBool(overrides.interactive_browser),
    parseBool(process.env.WAI_MAO_YA_INTERACTIVE_BROWSER),
    parseBool(raw.interactive_browser), parseBool(raw.browser),
  ]);
  return {
    version: 1,
    source: parsed.source,
    invalidCapabilityJson: !!parsed.invalid,
    capabilities: {
      image_generation: imageGeneration,
      image_understanding: firstDefined([parseBool(overrides.image_understanding), parseBool(raw.image_understanding), parseBool(raw.vision)]),
      interactive_browser: browser,
      playwright_tab: firstDefined([parseBool(overrides.playwright_tab), parseBool(raw.playwright_tab), parseBool(raw.playwright)]),
      secure_secret_input: firstDefined([parseBool(overrides.secure_secret_input), parseBool(raw.secure_secret_input)]),
    },
  };
}

if (require.main === module) console.log(JSON.stringify(detect(), null, 2));

module.exports = { detect, parseBool };
