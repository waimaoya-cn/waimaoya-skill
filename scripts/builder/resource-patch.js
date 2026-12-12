'use strict';
// Compare only owned fields. Unrelated fields always come from the latest read.
const { digest } = require('./workflow-state');
function preparePatch(before, live, changes) {
  const conflicts = [], patch = {};
  for (const [key, desired] of Object.entries(changes)) {
    if (digest(live[key] ?? null) === digest(desired ?? null)) continue;
    if (digest(before[key] ?? null) !== digest(live[key] ?? null)) conflicts.push(key);
    else patch[key] = desired;
  }
  return { ok: !conflicts.length, conflicts, noop: !Object.keys(patch).length && !conflicts.length, value: { ...live, ...patch }, changedFields: Object.keys(patch) };
}
function mergeTags(existing, desired) {
  const map = new Map();
  for (const t of [...existing, ...desired]) {
    const id = Number(t.id);
    if (id > 0) map.set(id, { id, title: t.title });
  }
  return [...map.values()];
}
function comparableAssignments(value) {
  return (value || []).map(x => ({ attr_id: Number(x.attr_id), item_ids: [...(x.item_ids || [])].map(Number).sort((a,b) => a-b) })).sort((a,b) => a.attr_id-b.attr_id);
}
module.exports = { preparePatch, mergeTags, comparableAssignments };
