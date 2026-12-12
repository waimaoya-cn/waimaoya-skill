'use strict';
// Validate current section definitions, not example values used as incidental defaults.
const PLATFORM=new Set(['cardID','visibility','custom_class','custom_css','animations']);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'||object(x)&&typeof x.text==='string'&&(x.lang_params===undefined||object(x.lang_params)||Array.isArray(x.lang_params));
function valueError(value,field){
 const type=field.type;
 if(value===null){return field.default===null?'':'null has no declared default';}
 if(type==='language_input')return text(value)?'':'expected localized text';
 if(['text','textarea','time_picker','color_scheme','color'].includes(type))return typeof value==='string'?'':'expected string';
 if(type==='checkbox')return typeof value==='boolean'?'':'expected boolean';
 if(type==='range'||type==='number'){
  if(typeof value!=='number'||!Number.isFinite(value))return 'expected finite number';
  if(field.min!==undefined&&value<field.min||field.max!==undefined&&value>field.max)return 'outside declared range';return '';
 }
 if(type==='select'||type==='radio')return (field.options||[]).some(o=>o.value===value)?'':'not a declared option';
 if(type==='image_picker')return object(value)&&typeof value.src==='string'?'':'expected image object with src';
 if(type==='url')return object(value)&&typeof value.url_value==='string'&&Number.isInteger(value.url_type)?'':'expected structured URL';
 if(type.startsWith('section_item_type:')){
  const expected=type.slice(18);return object(value)&&value.section_item_type===expected&&object(value.section_item_param)&&typeof value.section_item_data==='string'?'':'expected '+expected+' selector';
 }
 if(type==='selector_contact_us')return object(value)&&value.section_item_type===type&&(object(value.section_item_param)||value.section_item_param==='')&&typeof value.section_item_data==='string'?'':'expected native contact selector';
 if(type==='link_list')return object(value)&&value.section_item_type==='menu'&&object(value.section_item_param)&&typeof value.section_item_data==='string'?'':'expected menu selector';
 if(type==='language'||type==='currency')return typeof value==='string'||object(value)?'':'expected native language/currency setting';
 if(['video','video_url','collection','collection_tag_select'].includes(type)){
  if(field.default!==undefined&&field.default!==null){const dt=Array.isArray(field.default)?'array':typeof field.default,vt=Array.isArray(value)?'array':typeof value;return dt===vt?'':'type differs from declared default';}
  return typeof value==='string'||object(value)||Array.isArray(value)?'':'invalid native field shape';
 }
 return 'unsupported schema type '+type;
}
function validateSettings(values,fields,label){
 const errors=[],map=new Map((fields||[]).filter(x=>x.id).map(x=>[x.id,x]));
 for(const field of map.values())if(field.required&&!(field.id in values))errors.push(label+'.'+field.id+': required setting missing');
 for(const [key,value]of Object.entries(values||{})){
  const field=map.get(key);
  if(!field){if(!PLATFORM.has(key))errors.push(label+'.'+key+': not in current schema');else if(['cardID','custom_class','custom_css'].includes(key)&&value!==null&&typeof value!=='string')errors.push(label+'.'+key+': expected platform string');continue;}
  const err=valueError(value,field);if(err)errors.push(label+'.'+key+': '+err);
 }
 return errors;
}
function validateSection(section,schema,label){
 if(!schema||!Array.isArray(schema.settings))return[label+': current schema unavailable'];
 const errors=validateSettings(section.settings||{},schema.settings,label+'.settings');
 const blocks=new Map((schema.blocks||[]).map(b=>[b.type,b]));
 for(const [key,block]of Object.entries(section.blocks||{})){
  const def=blocks.get(block.type);if(!def){errors.push(label+'.blocks.'+key+': undeclared block type '+block.type);continue;}
  errors.push(...validateSettings(block.settings||{},def.settings,label+'.blocks.'+key+'.settings'));
 }
 const keys=Object.keys(section.blocks||{}),order=section.block_order||[];
 if(keys.length!==order.length||new Set(order).size!==order.length||order.some(k=>!keys.includes(k)))errors.push(label+': block_order differs from blocks');
 return errors;
}
function parseSchema(source){const m=source.match(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/);if(!m)throw Error('Current Liquid section has no schema');const value=JSON.parse(m[1]);if(!Array.isArray(value.settings))throw Error('Current schema.settings is not an array');return value;}
module.exports={valueError,validateSettings,validateSection,parseSchema};
