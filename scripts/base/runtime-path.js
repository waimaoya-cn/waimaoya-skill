#!/usr/bin/env node
/** Print the current session runtime path without requiring callers to guess it. */

const path = require('path');
const runtime = require('./runtime-context');

const args = process.argv.slice(2);
const json = args.includes('--json');
const relative = args.filter((x) => !x.startsWith('--')).join(path.sep);

try {
  const value = relative ? runtime.tempPath(relative) : runtime.getTempRoot();
  if (json) {
    console.log(JSON.stringify({
      path: value,
      session: runtime.getSessionContext(),
      internal: value.startsWith(runtime.INTERNAL_TEMP_ROOT + path.sep),
    }));
  } else {
    process.stdout.write(value);
  }
} catch (error) {
  console.error(JSON.stringify({ code: -1, message: error.message }));
  process.exit(1);
}
