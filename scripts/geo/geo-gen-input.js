#!/usr/bin/env node
'use strict';
// Stable CLI entry point; complete evidence extraction replaces the old 600-char excerpt.
const input = require('./geo-evidence-input');
if (require.main === module) { try { input.main(); } catch (e) { console.error(e.message); process.exitCode=2; } }
module.exports = input;
