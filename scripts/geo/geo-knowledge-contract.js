'use strict';
const crypto = require('crypto');
const VERSION = 'product-knowledge-v2';
const FIELDS = ['product_id','language_code','summary','semantic_content','product_type','category_path','key_features','benefits','purchase_reasons','differentiators','applications','use_cases','solution_scenarios','target_users','product_attributes','specifications','compatibility','limitations','not_suitable_for','commercial_info','faq','search_terms','geo_score','source_content_hash'];
function stable(v) {
  if (Array.isArray(v)) return v.map(stable);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, stable(v[k])]));
  return v;
}
function digest(v) { return crypto.createHash('sha256').update(JSON.stringify(stable(v))).digest('hex').slice(0,63); }
function payload(item) { return Object.fromEntries(FIELDS.filter(k => item[k] !== undefined).map(k => [k, item[k]])); }
function inputHash(input) { const v = {...input}; delete v.source_content_hash; return digest(v); }
function leaves(v, prefix='') {
  if (v && typeof v === 'object') return Object.entries(v).flatMap(([k,x]) => leaves(x, prefix+'/'+k.replace(/~/g,'~0').replace(/\//g,'~1')));
  return v === undefined || v === null || v === '' ? [] : [{path:prefix, value:v}];
}
module.exports = { VERSION, FIELDS, digest, payload, inputHash, leaves };
