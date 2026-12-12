'use strict';
// Shared, offline contracts. Business gaps never authorize an unsafe or unknown write.
const fs = require('fs');
const path = require('path');
const W = require('./workflow-state');
const GAP_CATEGORIES = ['contact', 'company', 'policy', 'business_evidence'];
const DEFER_TASKS = ['data-content', 'page-render', 'navigation', 'theme-finalize', 'seo-finalize', 'operations', 'acceptance'];
const text = v => typeof v === 'string' && v.trim().length > 0;
function validateBusinessGaps(receipt, task) {
  if (!DEFER_TASKS.includes(task.id)) throw Error('This prerequisite cannot be deferred as business data');
  if (receipt.continuation?.safe !== true || receipt.continuation?.unresolved_writes !== false ||
      !Array.isArray(receipt.pending) || !receipt.pending.length) throw Error('Deferral requires safe continuation and known write outcomes');
  const seen = new Set();
  for (const g of receipt.pending) {
    if (!text(g.id) || seen.has(g.id) || g.kind !== 'business_data' || !GAP_CATEGORIES.includes(g.category) ||
        !text(g.field) || !text(g.request) || !text(g.impact) || !Array.isArray(g.targets) || !g.targets.length ||
        !g.targets.every(text) || !['omit_unverified', 'retain_verified'].includes(g.safe_action) ||
        !Array.isArray(g.resume_tasks) || !g.resume_tasks.length || !g.resume_tasks.every(id => DEFER_TASKS.includes(id))) {
      throw Error('Invalid business gap: provide stable id/category/field/request/impact/targets/safe_action/resume_tasks');
    }
    seen.add(g.id);
  }
  return receipt.pending;
}
function pendingBusiness(st) {
  const entries = [];
  for (const [task, r] of Object.entries(st.tasks || {})) if (r.status === 'completed_with_gaps') {
    entries.push(...(r.receipt?.pending || []).map(g => ({ ...g, task })));
  }
  return entries;
}
function loadBusinessGaps(base) {
  const c = W.readJson(path.join(base, 'build-context.json')), st = W.readJson(path.join(base, 'task-state.json'));
  W.reconcileState(st, W.readJson(path.join(__dirname, 'build-tasks.json')).tasks, c, base, st.task_args || c.task_args || {});
  return pendingBusiness(st);
}
function normalizeLanguage(v) {
  const s = String(v || '').trim().replace(/_/g, '-').toLowerCase();
  return ({ cn: 'zh-cn', zh: 'zh-cn', tw: 'zh-tw' })[s] || s;
}
async function assertDefaultLanguage(context, request) {
  const r = await request('GET', '/api/skill/system-setting/basic-get');
  if (Number(r?.code) !== 200 || !text(r.data?.language)) throw Error('Default language unavailable; do independent work, never guess or use English fallback');
  if (normalizeLanguage(r.data.language) !== normalizeLanguage(context.language)) throw Error('Shop default language changed; reconcile affected content before writing');
  return r.data.language;
}
module.exports = { GAP_CATEGORIES, DEFER_TASKS, validateBusinessGaps, pendingBusiness, loadBusinessGaps, normalizeLanguage, assertDefaultLanguage };
