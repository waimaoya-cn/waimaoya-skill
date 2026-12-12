require('../base/legacy-compat').importLegacyEnvironment();
/**
 * 扫描 new_default_theme 的 section.liquid 文件，
 * 提取所有 image_picker 类型的 recommended_image_size 参考值。
 * 输出格式：{ section_type: { field_id: { width, height } } }
 * 
 * 用法：node scripts/theme/extract-image-sizes.js [--json] [--out <file>]
 */
const fs=require('fs');
const path=require('path');

const base=process.env.WAI_MAO_YA_THEME_SECTIONS||'';

if(!fs.existsSync(base)){
  console.error('Sections dir not found:',base);
  process.exit(1);
}

const files=fs.readdirSync(base).filter(f=>/.liquid$/i.test(f));
const result={};
let errors=0;

for(const f of files){
  const c=fs.readFileSync(path.join(base,f),'utf8');
  const si=c.indexOf('{% schema %}');
  if(si<0) continue;
  const ei=c.indexOf('{% endschema %}',si);
  if(ei<0) continue;
  try{
    const schema=JSON.parse(c.substring(si+13,ei));
    const secName=f.replace(/\.liquid$/i,'');
    if(!result[secName]) result[secName]=[];

    function walk(obj,ctx){
      if(!obj||typeof obj!=='object') return;
      if(Array.isArray(obj)){for(let i=0;i<obj.length;i++)walk(obj[i],ctx+'['+i+']');return;}
      if(obj.type==='image_picker'&&obj.recommended_image_size?.width&&obj.recommended_image_size?.height){
        result[secName].push({
          id:obj.id,
          width:obj.recommended_image_size.width,
          height:obj.recommended_image_size.height,
          context:ctx||'root'
        });
      }
      for(const[k,v]of Object.entries(obj))walk(v,(ctx?ctx+'.':(obj.id?obj.id+'.':''))+k);
    }
    walk(schema,'');
  }catch(e){errors++;}
}

const outJson=process.argv.includes('--json');
const outFileIdx=process.argv.indexOf('--out');
if(outFileIdx>=0){
  const fp=process.argv[outFileIdx+1];
  fs.writeFileSync(fp,JSON.stringify(require('../base/runtime-protocol').externalizeRuntimeValues(result),null,2));
  console.log('Written to',fp);
} else if(outJson){
  console.log(JSON.stringify(require('../base/runtime-protocol').externalizeRuntimeValues(result),null,2));
} else {
  for(const[sec,fields]of Object.entries(result)){
    console.log(`${sec}:`);
    for(const f of fields) console.log(`  ${f.id.padEnd(22)} ${f.width}×${f.height.toString().padEnd(12)} ${f.context}`);
  }
  console.log(`\n${Object.keys(result).length} sections, ${Object.values(result).flat().length} total image_picker fields, ${errors} parse errors`);
}
