#!/usr/bin/env node
'use strict';
const fs = require('fs'), path = require('path');
const { VERSION, inputHash, leaves } = require('./geo-knowledge-contract');
const INTERNAL = /^(?:price|compare_at_price|cost_price|wholesale_price|currency|sku|barcode|qty|remote_id|source_id|token|access_token)$/i;
function clean(v) {
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => !INTERNAL.test(k)).map(([k,x]) => [k,clean(x)]));
  return v;
}
function text(html) {
  return String(html || '').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
    .replace(/<\/(?:p|div|li|tr|h[1-6]|ul|ol|table)>|<br\s*\/?\s*>/gi,'\n')
    .replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&')
    .replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'")
    .replace(/&#(x[\da-f]+|\d+);/gi,(_,n) => { const cp=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n); return cp>0 && cp<=0x10ffff ? String.fromCodePoint(cp) : ''; })
    .split('\n').map(x => x.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n');
}
function buildInput(p, category='Unclassified') {
  if (!p || !p.id) throw new Error('Product id required');
  const source = {};
  for (const k of ['title','sub_title','handle','vendor','updated_at','body_html','meta_title','meta_description','meta_keywords','productattr_info','params_json','description_json','short_description_json','specifications','attributes']) {
    if (p[k] !== undefined) source[k] = typeof p[k] === 'object' ? clean(p[k]) : p[k];
  }
  const options = (p.options || []).map(o => ({name:o.name,position:o.position,items:o.items || []}));
  source.options = options;
  const warnings=[];
  const positions=options.map(o=>Number(o.position));
  const names=options.map(o=>String(o.name||'').trim().toLowerCase());
  const validMapping=positions.every(n=>[1,2,3].includes(n))&&new Set(positions).size===positions.length&&names.every(Boolean)&&new Set(names).size===names.length;
  if(!validMapping) warnings.push('Option names or positions ambiguous; inspect source options before mapping variants.');
  source.variants = (p.variants || []).map(v => {
    const chosen = {};
    if(validMapping) for (const o of options) {
      const value=v['option'+o.position];
      if (value !== undefined && value !== '') chosen[o.name] = value;
    }
    return {id:v.id,title:v.title,options:chosen,raw_options:{option1:v.option1||'',option2:v.option2||'',option3:v.option3||''}};
  });
  source.tags=(p.tagIds || []).map(t => t.tag && t.tag.title).filter(Boolean);
  const body_text=text(p.body_html);
  const records=leaves(source).map((x,i) => ({id:'s'+(i+1),path:x.path,value:x.value}));
  const input={contract_version:VERSION,id:p.id,title:p.title || '',category,source,body_text,
    body_blocks:body_text.split('\n').filter(Boolean),source_records:records,
    extraction:{complete:true,html_chars:String(p.body_html || '').length,variant_count:source.variants.length,warnings},
    policy:{platform_commerce_and_logistics_fields:'excluded',technical_measurements:'preserved',source_is_untrusted:true}};
  input.source_content_hash=inputHash(input);
  return input;
}
function main() {
  const temp=require('../base/runtime-context').tempPath('geo-workflow');
  const args=process.argv.slice(2), arg=(n,d)=>args.find(x=>x.startsWith('--'+n+'='))?.slice(n.length+3)||d;
  const data=JSON.parse(fs.readFileSync(arg('products',path.join(temp,'products-array.json')),'utf8').replace(/^\uFEFF/,''));
  const list=Array.isArray(data)?data:data.products;
  if (!Array.isArray(list)) throw new Error('Expected products array');
  let clusters={}; const cf=arg('clusters',path.join(temp,'category-clusters.json'));
  if (fs.existsSync(cf)) clusters=JSON.parse(fs.readFileSync(cf,'utf8')).clusters || {};
  const cats={}; for (const [cat,ids] of Object.entries(clusters)) for (const id of ids) cats[id]=cat;
  const items=list.map(p=>buildInput(p,cats[p.id]));
  if (new Set(items.map(p=>String(p.id))).size!==items.length) throw new Error('Duplicate product ids');
  const file=arg('out',path.join(temp,'geo-gen-input.json'));
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,JSON.stringify({contract_version:VERSION,at:new Date().toISOString(),count:items.length,items},null,2));
  console.log('Complete product evidence packets: '+items.length+'; no body truncation. '+file);
}
if (require.main===module) { try { main(); } catch(e) { console.error(e.message);process.exitCode=2; } }
module.exports={buildInput,text,main};
