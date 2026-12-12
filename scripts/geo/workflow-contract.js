/** GEO confirmation and execution contract. No network calls. */
'use strict';
const fs = require('fs');
const path = require('path');
const runtime = require('../base/runtime-context');
const { bindingFingerprint } = require('../base/mutation-policy');
const { hasLevel, handleOk } = require('./confirm-shared');
const DEFAULTS = { scope:'all', title_level:5, body_level:5, meta_level:5, handle_choice:'sync', concurrency:{geo:5,read:10,crawler:8,api:5}, enable_geo:true, research_budget:'default' };
function normalize(answers) {
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) throw new Error('确认必须为 object');
  const c = {...answers};
  // Translate old choices BEFORE defaults; never upgrade protected level 1 to 5.
  if (c.product_optimization_level !== undefined || c.field_levels !== undefined) {
    const f = c.field_levels || {}, old = c.product_optimization_level;
    if (c.title_level === undefined) c.title_level = f.title ?? old;
    if (c.body_level === undefined) c.body_level = f.body_html ?? old;
    const meta = ['meta_title','meta_keywords','meta_description'].map(k=>f[k] ?? old);
    if (c.meta_level === undefined) {
      if (new Set(meta.map(Number)).size !== 1) throw new Error('旧 Meta 逐字段等级不同，请用户明确新的统一 Meta 等级');
      c.meta_level = meta[0];
    }
  }
  for (const [key,value] of Object.entries(DEFAULTS)) if (c[key] === undefined) c[key] = typeof value === 'object' ? {...value} : value;
  delete c.product_optimization_level; delete c.field_levels;
  return c;
}
function valid(c, optimize = false) {
  return !!c && c.user_confirmed === true && (optimize ? ['products','custom'] : ['all','products','entities','custom']).includes(c.scope)
    && ['title_level','body_level','meta_level'].every(k=>hasLevel(c[k])) && handleOk(c.handle_choice)
    && (c.scope !== 'custom' || (Array.isArray(c.product_ids) && c.product_ids.length > 0 && c.product_ids.every(id=>Number.isSafeInteger(Number(id)) && Number(id)>0)))
    && (optimize || (!!c.concurrency && ['geo','read','crawler','api'].every(k=>Number.isSafeInteger(Number(c.concurrency[k])) && Number(c.concurrency[k])>0) && typeof c.enable_geo==='boolean' && !!c.research_budget));
}
function stamp(c) { return {...c, version:2, binding:bindingFingerprint(), session:runtime.getSessionContext().id, at:new Date().toISOString()}; }
function assertBound(c, optimize = false) {
  if (!valid(c,optimize) || c.version!==2 || c.session!==runtime.getSessionContext().id || c.binding!==bindingFingerprint()) throw new Error('GEO 确认缺失、无效或店铺/会话已变化；请重新展示并确认');
  return c;
}
function readConfirm(optimize = false) {
  const file = runtime.tempPath('geo-workflow', optimize ? 'optimize-confirm.json' : 'geo-confirm.json');
  const c = assertBound(JSON.parse(fs.readFileSync(file,'utf8')),optimize);
  if (optimize) return c;
  const stateFile=runtime.tempPath('geo-workflow','task-state.json');
  return fs.existsSync(stateFile) ? executionScope(c,JSON.parse(fs.readFileSync(stateFile,'utf8'))) : c;
}
function executionScope(c,state) {
  if (!state || !['incremental','repair'].includes(state.scope)) return c;
  if (state.binding!==c.binding || state.session!==c.session) throw new Error('增量范围属于其他店铺/会话');
  if (!Array.isArray(state.targetIds) || !state.targetIds.length || state.targetIds.some(id=>!Number.isSafeInteger(Number(id))||Number(id)<=0)) throw new Error('增量目标 ID 无效');
  assertItems(c,state.targetIds.map(id=>({entity:'product',product_id:id})));
  return {...c,scope:'custom',product_ids:state.targetIds};
}
function invalidateDescendants(tasks,state,id) {
  const changed=new Set([id]);
  for(const taskId of topoOrder(tasks)) {
    const task=tasks.find(t=>t.id===taskId);
    if (taskId===id || !(task.deps||[]).some(d=>changed.has(d))) continue;
    changed.add(taskId);
    const prev=state.tasks[taskId];
    if (!prev) continue;
    const wasWrite=task.mode==='auto' && Number(task.stage)>=3 && ['success','done','running'].includes(prev.status);
    state.tasks[taskId]={status:wasWrite?'needs-reconciliation':'pending',reason:'upstream changed: '+id};
  }
}
function assertItems(c, items) {
  for (const item of items) {
    const product = item.entity === 'product';
    if ((c.scope==='entities' && product) || (['products','custom'].includes(c.scope) && !product)) throw new Error('GEO 数据超出已确认实体范围');
    if (c.scope==='custom' && !c.product_ids.map(String).includes(String(item.product_id ?? item.id))) throw new Error('商品超出已确认 ID 范围');
  }
}
function optimizationRequested(c) { return c.scope!=='entities' && ['title_level','body_level','meta_level'].some(k=>Number(c[k])>1); }
function protectFields(confirmation, desired, current) {
  const out = {...desired};
  for (const field of ['title','body_html','meta_title','meta_keywords','meta_description']) {
    const level = Number(confirmation[field==='title' ? 'title_level' : field==='body_html' ? 'body_level' : 'meta_level']);
    if (level===1 || (level===2 && String(current[field] ?? '').trim()!=='')) delete out[field];
  }
  if (confirmation.handle_choice==='keep' || out.title===undefined || out.title===current.title) delete out.handle;
  return out;
}
function taskExcluded(id,c) {
  if (!c) return false;
  const product = ['product-geo-write','product-knowledge-gate','product-geo-save','optimize-write','score-gate','optimize-apply'];
  return (c.scope==='entities' && product.includes(id)) || (['products','custom'].includes(c.scope) && ['entity-geo-write','entity-geo-save'].includes(id));
}
function topoOrder(tasks) {
  const map = new Map(), order = [], done = new Set(), active = new Set();
  for (const t of tasks) { if (!t.id || map.has(t.id)) throw new Error('Duplicate task: '+t.id); map.set(t.id,t); }
  function visit(id) {
    if (done.has(id)) return;
    if (!map.has(id)) throw new Error('Unknown dependency: '+id);
    if (active.has(id)) throw new Error('Dependency cycle: '+id);
    active.add(id); for(const dep of map.get(id).deps||[]) visit(dep); active.delete(id); done.add(id); order.push(id);
  }
  for(const id of map.keys()) visit(id);
  return order;
}
function depsDone(task,state) { return (task.deps||[]).every(id=>['done','success'].includes(state.tasks[id]?.status)); }
function assertState(state) {
  const binding = bindingFingerprint(), session=runtime.getSessionContext().id;
  if ((state.binding && state.binding!==binding) || (state.session && state.session!==session) || (!state.binding && Object.keys(state.tasks||{}).length)) throw new Error('工作流状态未绑定或属于其他店铺；先显式 --reset，禁止继承旧任务');
  return Object.assign(state,{binding,session});
}
module.exports = {normalize,valid,stamp,assertBound,readConfirm,assertItems,executionScope,invalidateDescendants,optimizationRequested,protectFields,taskExcluded,topoOrder,depsDone,assertState};
