'use strict';
// Read-only evidence for omitting an attribute filter when every planned group is single-valued.
const positive=(value)=>Number.isInteger(Number(value))&&Number(value)>0;
const sorted=(items)=>[...new Set(items.map(Number))].sort((a,b)=>a-b);
const same=(a,b)=>JSON.stringify(sorted(a))===JSON.stringify(sorted(b));
function analyzeScope({scope,master,tagPlan,products,memberships,tagCatalog}){
  const problems=[],counts=new Map();
  try{
    if(!scope?.key||!scope.collectionIds?.length||!scope.productIds?.length)throw Error('Scope lacks collection/product membership.');
    if(!master?.attributes?.length||!master.assignments?.length||!tagPlan?.products?.length)throw Error('Master/assignment/tag-plan evidence is incomplete.');
    const values=new Map(),attrs=new Map(),catalog=new Map((tagCatalog||[]).map(t=>[Number(t.id),t.title]));
    for(const attr of master.attributes){
      if(!attr.name||!attr.values?.length||attrs.has(attr.name))throw Error('Invalid or duplicate master attribute.');
      attrs.set(attr.name,attr);
      for(const value of attr.values){
        if(!positive(value.tagId)||!value.value||!value.tagTitle||values.has(Number(value.tagId)))throw Error('Invalid/duplicate resolved tag in master.');
        if(catalog.get(Number(value.tagId))!==value.tagTitle)throw Error('Live tag catalog differs from master: '+value.tagId);
        values.set(Number(value.tagId),{...value,attribute:attr.name});counts.set(Number(value.tagId),0);
      }
    }
    const union=[];
    for(const cid of scope.collectionIds){const ids=memberships[String(cid)];if(!Array.isArray(ids)||ids.some(x=>!positive(x)))throw Error('Missing live collection membership: '+cid);union.push(...ids);}
    if(!same(union,scope.productIds))throw Error('Live membership differs from scoped productIds.');
    const assignments=new Map(master.assignments.map(row=>[Number(row.productId),row]));
    const plans=new Map(tagPlan.products.map(row=>[Number(row.productId),row]));
    const actuals=new Map(products.map(row=>[Number(row.id),row]));
    for(const pid of sorted(union)){
      const planned=plans.get(pid),assignment=assignments.get(pid),actual=actuals.get(pid);
      if(!planned||!assignment||!actual||!Array.isArray(actual.tagIds)||!Array.isArray(actual.collectionIds))throw Error('Missing live product/assignment/tag evidence: '+pid);
      if(!scope.collectionIds.some(cid=>actual.collectionIds.map(Number).includes(Number(cid))))throw Error('Product readback lacks scope association: '+pid);
      const expected=[];
      for(const [name,raw] of Object.entries(assignment.attributes||{})){
        const attr=attrs.get(name);if(!attr)throw Error('Assignment references unknown attribute: '+name);
        for(const label of (Array.isArray(raw)?raw:[raw])){const value=attr.values.find(v=>v.value===label);if(!value)throw Error('Assignment references unknown value: '+name+'/'+label);expected.push(Number(value.tagId));}
      }
      const plannedIds=[];
      for(const tag of planned.tags||[]){
        const value=values.get(Number(tag.tagId));
        if(!value||value.attribute!==tag.attrName||value.value!==tag.value||value.tagTitle!==tag.tagTitle)throw Error('Tag plan/master mismatch: '+pid);
        plannedIds.push(Number(tag.tagId));
      }
      if(!expected.length||!same(expected,plannedIds))throw Error('Incomplete or conflicting planned assignments: '+pid);
      const liveIds=actual.tagIds.map(t=>{const id=Number(t.tag_id??t.tag?.id??t.id);if(!positive(id))throw Error('Invalid actual product tag: '+pid);return id;});
      const managed=liveIds.filter(id=>values.has(id));
      if(!same(managed,expected))throw Error('Live managed tags differ from planned assignment: '+pid);
      for(const id of sorted(managed))counts.set(id,counts.get(id)+1);
    }
    const groups=master.attributes.map(attr=>({name:attr.name,design:attr.design||'default',values:attr.values.map(value=>({title:value.value,id:Number(value.tagId),count:counts.get(Number(value.tagId)),hex:value.hex||null})).filter(value=>value.count>0).sort((a,b)=>b.count-a.count)}));
    const eligible=groups.filter(group=>group.values.length>1);
    return {ok:true,scope:scope.key,productCount:sorted(union).length,collectionIds:scope.collectionIds,groups,eligibleGroups:eligible,mayOmitAttributeFilters:eligible.length===0,reason:eligible.length===0?'No planned attribute has multiple values in the complete verified scope.':'Verified multi-value attributes require filter blocks.',permissionEffect:'none'};
  }catch(error){problems.push(error.message);return{ok:false,scope:scope?.key,mayOmitAttributeFilters:false,problems,permissionEffect:'none'};}
}
async function readScopeEvidence({scope,master,tagPlan,request,cache=new Map()}){
  const get=async(url)=>{if(!cache.has(url)){const result=await request('GET',url);if(Number(result?.code)!==200||result.data==null)throw Error('Read failed: '+url);cache.set(url,result.data);}return cache.get(url);};
  async function all(prefix){const output=[],seen=new Set();let page=1,total=null;while(true){const data=await get(prefix+(prefix.includes('?')?'&':'?')+'pageNum='+page+'&pageSize=200');if(!Array.isArray(data.list)||!Number.isFinite(Number(data.total)))throw Error('Incomplete list evidence.');if(total!==null&&total!==Number(data.total))throw Error('List changed during pagination.');total=Number(data.total);for(const row of data.list){const id=Number(row.product_id??row.product?.id??row.id);if(!positive(id)||seen.has(id))throw Error('Invalid or duplicated paged record.');seen.add(id);output.push(row);}if(output.length===total)return output;if(output.length>total||!data.list.length||page++>10000)throw Error('Incomplete pagination.');}}
  const tagCatalog=await all('/api/skill/product-tag/list'),memberships={};
  for(const cid of scope.collectionIds){const rows=await all('/api/skill/product-collection/get-collect-product-list?collection_id='+Number(cid));memberships[String(cid)]=rows.map(row=>Number(row.product_id??row.product?.id));}
  const ids=sorted(Object.values(memberships).flat()),products=[];
  for(let i=0;i<ids.length;i+=4){const batch=await Promise.all(ids.slice(i,i+4).map(async id=>{const record=await get('/api/skill/product/info?id='+id);if(Number(record.id)!==id)throw Error('Product identity mismatch.');return record;}));products.push(...batch);}
  const result=analyzeScope({scope,master,tagPlan,products,memberships,tagCatalog});
  return{...result,checkedAt:new Date().toISOString(),evidenceSource:'fresh official collection membership, product/info and product-tag/list',products:products.map(p=>({id:p.id,collectionIds:p.collectionIds,tagIds:p.tagIds})),memberships};
}
module.exports={analyzeScope,readScopeEvidence};
