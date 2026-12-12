#!/usr/bin/env node
'use strict';
const fs=require('fs'), path=require('path');
const {VERSION,FIELDS,digest,payload,inputHash,leaves}=require('./geo-knowledge-contract');
const KINDS=new Set(['fact','inference','guidance','unknown','conflict']);
const INTENTS=['identity','selection','use_conditions','boundaries','procurement'];
const STATUSES=new Set(['answered','conditional','unknown','not_applicable']);
const DECISION_ROLES=new Set(INTENTS);
const FACT_DISPOSITIONS=new Set(['published','withheld_conflict','withheld_unverified','omitted_redundant','omitted_irrelevant']);
const INTERNAL_CONFLICT=/\b(?:(?:source|record|entry|entries|field|data|backend|database)\w*\s+(?:differ|differs|conflict|conflicts|contradict|contradicts|disagree|inconsistent)|(?:conflicting|contradictory|inconsistent)\s+(?:data|records?|entries|fields?|sources?))\b/i;
function validate(items, inputs, reviews) {
  const errors=[],metrics=[];
  const fail=(id,message)=>errors.push({product_id:id,message});
  if (!Array.isArray(items)||!Array.isArray(inputs)||!Array.isArray(reviews)) return {pass:false,errors:[{message:'Expected task/input/review arrays'}],metrics};
  if(!items.some(x=>x.entity==='product'))fail(null,'No product tasks: product task records require entity="product"; an empty check is not a successful review');
  for(const x of items)if(x.product_id!==undefined&&x.entity!=='product')fail(x.product_id,'Product task requires entity="product"');
  const index=(arr,key)=>{const m=new Map();for(const x of arr){const id=String(x[key]);if(m.has(id))fail(id,'Duplicate '+key);m.set(id,x);}return m;};
  const ins=index(inputs,'id'), revs=index(reviews,'product_id');
  index(items.filter(x=>x.entity==='product'),'product_id');
  for(const item of items.filter(x=>x.entity==='product')) {
    const id=String(item.product_id), input=ins.get(id), review=revs.get(id);
    if(!Number.isSafeInteger(item.product_id)||item.product_id<=0)fail(id,'Positive integer product_id required');
    if(!input||!review){fail(id,'Missing evidence packet or semantic review');continue;}
    if(input.contract_version!==VERSION||review.contract_version!==VERSION)fail(id,'Knowledge contract version mismatch');
    if(input.extraction?.complete!==true||input.source_content_hash!==inputHash(input))fail(id,'Incomplete or changed source packet');
    if(item.source_content_hash!==input.source_content_hash||review.source_content_hash!==input.source_content_hash)fail(id,'Stale source hash');
    if(review.payload_hash!==digest(payload(item)))fail(id,'Review does not match current API payload');
    if(!['pass','partial'].includes(review.verdict)||!String(review.reviewer_notes||'').trim())fail(id,'Semantic review missing, blocked or unexplained');
    if(item.language_code!=='en')fail(id,'Expected language_code=en under current GEO language contract');
    for(const k of ['summary','semantic_content','product_type'])if(item[k]!==undefined&&typeof item[k]!=='string')fail(id,'Expected string: '+k);
    for(const k of ['category_path','key_features','benefits','purchase_reasons','differentiators','applications','use_cases','target_users','limitations','not_suitable_for','search_terms'])if(item[k]!==undefined&&(!Array.isArray(item[k])||item[k].some(x=>typeof x!=='string')))fail(id,'Expected string array: '+k);
    for(const k of ['faq','compatibility','solution_scenarios'])if(item[k]!==undefined&&(!Array.isArray(item[k])||item[k].some(x=>!x||typeof x!=='object'||Array.isArray(x))))fail(id,'Expected object array: '+k);
    for(const [i,x] of (item.faq||[]).entries())if(typeof x.question!=='string'||!x.question.trim()||typeof x.answer!=='string'||!x.answer.trim())fail(id,'FAQ needs non-empty question and answer: '+i);
    for(const k of ['product_attributes','specifications','commercial_info'])if(item[k]!==undefined&&(!item[k]||typeof item[k]!=='object'||Array.isArray(item[k])))fail(id,'Expected object: '+k);
    if(item.geo_score!==undefined&&(!Number.isFinite(item.geo_score)||item.geo_score<0||item.geo_score>100))fail(id,'geo_score must be a finite number from 0 to 100');
    for(const key of Object.keys(item))if(!FIELDS.includes(key)&&!['entity','category'].includes(key))fail(id,'Unsupported API field: '+key);
    const records=new Map((input.source_records||[]).map(r=>[r.id,r]));
    if(records.size!==(input.source_records||[]).length)fail(id,'Duplicate source record ids');
    const sourceLeaves=new Map(leaves(input.source).map(r=>[r.path,r.value]));
    for(const r of records.values())if(!sourceLeaves.has(r.path)||JSON.stringify(sourceLeaves.get(r.path))!==JSON.stringify(r.value))fail(id,'Source record differs from source: '+r.id);
    function checkRefs(refs,required) {
      if(!Array.isArray(refs)||required&&!refs.length){fail(id,'Evidence references required');return;}
      for(const ref of refs){const r=records.get(ref.source_id);if(!r||!String(ref.quote||'').trim()||!String(r.value).includes(String(ref.quote)))fail(id,'Invalid source quote: '+ref.source_id);}
    }
    const content={...payload(item)};for(const key of ['product_id','language_code','source_content_hash','geo_score'])delete content[key];
    const output=new Map(leaves(content).map(x=>[x.path,x.value]));
    const publicText=JSON.stringify(content);
    if(INTERNAL_CONFLICT.test(publicText))fail(id,'Public GEO copy exposes internal source/data conflict wording; keep exact disagreement in review and publish only a buyer-facing boundary');
    const covered=new Set();
    for(const a of review.assertions||[]) {
      if(!output.has(a.output_path)||JSON.stringify(output.get(a.output_path))!==JSON.stringify(a.value)){fail(id,'Assertion/value mismatch: '+a.output_path);continue;}
      if(covered.has(a.output_path))fail(id,'Duplicate assertion receipt: '+a.output_path);
      covered.add(a.output_path);
      if(!KINDS.has(a.kind))fail(id,'Invalid assertion kind');
      checkRefs(a.source_refs,['fact','inference','conflict'].includes(a.kind));
      if(a.kind!=='fact'&&!String(a.reason||'').trim())fail(id,'Non-fact assertion needs reason/conditions');
      if(a.kind!=='fact'&&/^\/(specifications|product_attributes|commercial_info|compatibility|not_suitable_for)\//.test(a.output_path))fail(id,'Unconfirmed claim in factual field: '+a.output_path);
    }
    for(const key of output.keys())if(!covered.has(key))fail(id,'Unreviewed output: '+key);
    const questions=review.questions||[], counts={answered:0,conditional:0,unknown:0,not_applicable:0};
    for(const intent of INTENTS)if(!questions.some(q=>q.intent===intent))fail(id,'Decision dimension not assessed: '+intent);
    for(const q of questions){
      if(!INTENTS.includes(q.intent)||!STATUSES.has(q.status)||!String(q.question||'').trim()||!String(q.reason||'').trim())fail(id,'Incomplete decision question');
      else counts[q.status]++;
      if(['answered','conditional'].includes(q.status)&&(!Array.isArray(q.output_paths)||!q.output_paths.length))fail(id,'Answered question must locate output');
      for(const p of q.output_paths||[])if(!output.has(p))fail(id,'Question refers to missing output: '+p);
      if(q.critical===true&&['unknown','conditional'].includes(q.status)&&(!q.next_evidence||review.verdict!=='partial'))fail(id,'Critical unknown requires evidence request and partial verdict');
    }
    if(!Array.isArray(review.conflicts)||!Array.isArray(review.gaps))fail(id,'Explicit conflicts and gaps arrays required, including when empty');
    for(const c of review.conflicts||[]) {
      checkRefs(c.source_refs,true);
      if((c.source_refs||[]).length<2||!['withheld','qualified','resolved'].includes(c.resolution)||!String(c.reason||'').trim())fail(id,'Conflict needs both sources and disposition');
      for(const p of c.output_paths||[])if(!output.has(p))fail(id,'Conflict refers to missing output');
      if(c.resolution==='resolved'&&!c.resolution_evidence?.length)fail(id,'Resolved conflict requires additional evidence');
      if(c.resolution==='withheld'&&(c.output_paths||[]).length)fail(id,'Withheld conflict cannot point to published output');
      if(c.resolution==='qualified'&&!(c.output_paths||[]).length)fail(id,'Qualified conflict must locate the buyer-facing boundary');
      if(c.resolution_evidence)checkRefs(c.resolution_evidence,true);
    }
    if(!Array.isArray(review.decision_facts)||!review.decision_facts.length)fail(id,'Decision-fact inventory is required');
    for(const f of review.decision_facts||[]){
      if(!String(f.name||'').trim()||!DECISION_ROLES.has(f.role)||!FACT_DISPOSITIONS.has(f.disposition)||!String(f.reason||'').trim())fail(id,'Incomplete decision-fact disposition');
      checkRefs(f.source_refs,true);
      if(f.disposition==='published'){
        if(!Array.isArray(f.output_paths)||!f.output_paths.length)fail(id,'Published decision fact must locate output');
        for(const p of f.output_paths||[])if(!output.has(p))fail(id,'Decision fact refers to missing output: '+p);
      }else if((f.output_paths||[]).length)fail(id,'Omitted/withheld decision fact cannot locate published output');
      if(f.disposition==='withheld_conflict'){
        const ids=new Set((f.source_refs||[]).map(x=>x.source_id));
        const linked=(review.conflicts||[]).some(c=>(c.source_refs||[]).some(x=>ids.has(x.source_id))&&['withheld','qualified'].includes(c.resolution));
        if(!linked)fail(id,'Withheld decision fact must link to a recorded unresolved conflict');
      }
    }
    if(Array.isArray(item.search_terms)){
      const seen=new Set();
      for(const term of item.search_terms){const key=String(term).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();if(seen.has(key))fail(id,'Duplicate search term: '+term);seen.add(key);}
    }
    if(review.verdict==='partial'&&!(review.gaps||[]).length)fail(id,'Partial result requires explicit gaps');
    if(!questions.some(q=>q.intent==='identity'&&q.status==='answered'))fail(id,'Identity must be answerable');
    const rec=review.recommendation;
    if(!rec||!['recommend','conditional','insufficient_evidence'].includes(rec.status)||!String(rec.buyer_query||'').trim()||!String(rec.reason||'').trim())fail(id,'Buyer-query recommendation assessment required');
    if(rec?.status==='recommend'&&questions.some(q=>q.critical&&['unknown','conditional'].includes(q.status)))fail(id,'Unconditional recommendation conflicts with critical unknown');
    metrics.push({product_id:id,verdict:review.verdict,reviewed_leaves:covered.size,questions:counts,gaps:(review.gaps||[]).length,conflicts:(review.conflicts||[]).length,recommendation:rec?.status});
  }
  return {pass:errors.length===0,errors,metrics,note:'Checks evidence linkage and review coverage, not semantic truth or search ranking.'};
}
function read(p){return JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));}
function checkFiles(tasksFile,inputFile,reviewFile){const data=read(inputFile);return validate(read(tasksFile),data.items,read(reviewFile));}
function main(){
  const temp=require('../base/runtime-context').tempPath('geo-workflow'),args=process.argv.slice(2);
  const arg=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)||d;
  const result=checkFiles(arg('data',path.join(temp,'geo-tasks.json')),arg('input',path.join(temp,'geo-gen-input.json')),arg('review',path.join(temp,'geo-knowledge-review.json')));
  const report=arg('report',path.join(temp,'geo-knowledge-report.json'));fs.mkdirSync(path.dirname(report),{recursive:true});fs.writeFileSync(report,JSON.stringify(result,null,2));
  console.log(JSON.stringify({pass:result.pass,errors:result.errors.slice(0,15),products:result.metrics.length,report}));process.exitCode=result.pass?0:2;
}
if(require.main===module){try{main();}catch(e){console.error('Knowledge gate: '+e.message);process.exitCode=2;}}
module.exports={validate,checkFiles};
