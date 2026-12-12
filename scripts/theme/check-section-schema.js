'use strict';
/** Check settings/blocks against this theme's live Liquid schema. Examples are not schemas. */
const api=require('../base/api-client'),tf=require('./theme-file');
const {resolveIdentity,familyFolder}=require('./sample-refs');
const {validateSection,parseSchema}=require('./section-schema-contract');
async function main(){
 const args=process.argv.slice(2),id=args.find(x=>!x.startsWith('--'))||'';
 if(!/^\d+$/.test(id))throw Error('Use check-section-schema.js <theme_id> [--strict]');
 const identity=await resolveIdentity(id,api),requested=(args.find(x=>x.startsWith('--identity='))||'').slice(11);
 if(!identity||!identity.startsWith('new_'))throw Error('Actual new-architecture theme identity required');
 if(requested&&requested!==identity)throw Error('Requested identity differs from actual theme');
 const schemas=new Map(),problems=[],checked=[],files=[['templates','home.json'],['sections','header-group.json'],['sections','footer-group.json']];
 for(const [dir,file]of files){
  let theme;try{theme=JSON.parse(await tf.read(Number(id),dir,file));}catch(e){problems.push(file+': read/parse failed: '+e.message);continue;}
  if(!theme.sections||!Array.isArray(theme.order)){problems.push(file+': sections/order missing');continue;}
  const keys=Object.keys(theme.sections);if(keys.length!==theme.order.length||new Set(theme.order).size!==theme.order.length||theme.order.some(k=>!keys.includes(k)))problems.push(file+': section order differs');
  for(const [sid,section]of Object.entries(theme.sections)){
   const label=file+'.sections.'+sid,type=section.type;
   if(typeof type!=='string'||!/^[a-z0-9_-]+$/i.test(type)){problems.push(label+': invalid section type');continue;}
   if(!schemas.has(type))try{schemas.set(type,parseSchema(await tf.read(Number(id),'sections',type+'.liquid')));}catch(e){schemas.set(type,{error:e.message});}
   const schema=schemas.get(type);if(schema.error){problems.push(label+': current schema read failed: '+schema.error);continue;}
   problems.push(...validateSection(section,schema,label));checked.push({file,section:sid,type,schemaSource:'sections/'+type+'.liquid'});
  }
 }
 console.log(JSON.stringify({identity,family:familyFolder(identity),themeId:id,basis:'actual-theme-liquid-schema',checked,problems,infos:[]},null,2));process.exitCode=problems.length?2:0;
}
if(require.main===module)main().catch(e=>{console.error('FATAL: '+e.message);process.exitCode=1;});
