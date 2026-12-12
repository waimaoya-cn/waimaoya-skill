'use strict';
function themeJsonFiles(response){
 if(response?.code!==200)throw Error('Cannot read current theme file tree');
 const tree=response.data?.tree?.final_tree||response.data?.final_tree;
 if(!tree||!Array.isArray(tree.templates))throw Error('Theme final_tree missing');
 const files=[];
 for(const dir of ['templates','sections'])for(const file of tree[dir]||[]){
  if(typeof file!=='string'||/[\\/]|\.\./.test(file))throw Error('Invalid theme filename');
  if(file.endsWith('.json')&&!/checkout/i.test(file))files.push(dir+'/'+file);
 }
 return files;
}
function blogImagePayload(info,image,width,height){
 if(!info||!Number.isSafeInteger(Number(info.id))||!info.title||!Array.isArray(info.collection_ids)||![1,2].includes(info.is_published))throw Error('Incomplete blog info: do not invent collection IDs or publication state');
 const fields=['id','title','handle','author','body_html','summary_html','image_show_type','is_published','published_at','meta_title','meta_keywords','meta_description','meta_is_edit','product_ids','collection_ids','template_type','description_json','description_json_status'];
 const body={};for(const k of fields)if(Object.hasOwn(info,k))body[k]=info[k];
 return {...body,image,width,height,ratio:width/height,translate_type:3};
}
module.exports={themeJsonFiles,blogImagePayload};
