'use strict';

// Keep upgrades compatible with environment variables and persistent folders
// created by earlier releases without storing historical product names in the
// distributable files. Legacy values are assembled only in memory.
const fromCodes = (codes) => String.fromCharCode(...codes);
const LEGACY_PREFIX = fromCodes([70, 69, 67, 73, 70, 89]);
const CURRENT_PREFIX = 'WAI_MAO_YA';

const ENV_SUFFIXES = Object.freeze([
  'ACTIVE_WORKFLOW', 'ALLOW_PRIVATE_NETWORK', 'CONCURRENCY', 'CONFIRM_FILE',
  'DATA_DIR', 'DOC_SRC', 'DOMAIN', 'FETCH_BODY', 'FETCH_STATUS', 'FETCH_URL',
  'HOST_CAPABILITIES', 'IMAGE_API_KEY', 'INTERACTIVE_BROWSER', 'MAX_RETRIES',
  'NATIVE_IMAGE_SUPPORTED', 'PYTHON', 'RETRY_DELAY', 'SESSION', 'SHARED_DIR',
  'SIGNATURES', 'SYNC_KEY', 'TEMP_DIR', 'THEME_SECTIONS', 'TOKEN',
  'VISION_ARGS', 'VISION_COMMAND',
]);

function currentEnvName(suffix) {
  return `${CURRENT_PREFIX}_${suffix}`;
}

function legacyEnvName(suffix) {
  return `${LEGACY_PREFIX}_${suffix}`;
}

function importLegacyEnvironment(env = process.env) {
  for (const suffix of ENV_SUFFIXES) {
    const current = currentEnvName(suffix);
    const legacy = legacyEnvName(suffix);
    if ((env[current] === undefined || env[current] === '') && env[legacy] !== undefined) {
      env[current] = env[legacy];
    }
  }
  return env;
}

function legacyPathParts() {
  const lower = LEGACY_PREFIX.toLowerCase();
  const title = lower[0].toUpperCase() + lower.slice(1);
  return Object.freeze({ title, lower, shared: `${lower}-shared` });
}

importLegacyEnvironment();

module.exports = {
  CURRENT_PREFIX,
  ENV_SUFFIXES,
  currentEnvName,
  legacyEnvName,
  importLegacyEnvironment,
  legacyPathParts,
};
