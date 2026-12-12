'use strict';
// Narrow native contact selector contract. This is not a catalog entity selector.
function parseSchema(source) {
  const match=String(source||'').match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
  if(!match)throw Error('Native contact section has no runtime schema');
  return JSON.parse(match[1]);
}
function validateNativeContactSelector(selector,evidence) {
  const errors=[],at=selector.path||'selector';
  if(selector.type!=='selector_contact_us')return[at+': unsupported native selector type'];
  if(!['new_default_theme','new_default_theme_b2b'].includes(evidence.identity))errors.push(at+': unsupported theme family for native contact selector');
  const rel=selector.relativePath||[];
  if(rel.length!==2||rel[0]!=='settings')errors.push(at+': native contact selector must be a declared section setting');
  const fieldId=rel[1],familyField=evidence.familySchema?.settings?.find(f=>f.id===fieldId),runtimeField=evidence.runtimeSchema?.settings?.find(f=>f.id===fieldId);
  if(familyField?.type!=='selector_contact_us'||runtimeField?.type!=='selector_contact_us')errors.push(at+': native contact field is not declared in both family and runtime schemas');
  const value=selector.raw||{};
  if(value.section_item_type!=='selector_contact_us')errors.push(at+': invalid native contact type');
  if(value.section_item_param!=='')errors.push(at+': native contact section_item_param must be the empty native binding string');
  if(value.section_item_data!=='')errors.push(at+': saved native contact section_item_data must be empty; runtime contact fields are supplied by the system');
  if(Object.keys(value).some(k=>!['section_item_type','section_item_param','section_item_data'].includes(k)))errors.push(at+': unexpected native contact selector field');
  const src=String(evidence.sectionSource||'').replace(/\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g,'');
  const ref='section.settings.'+fieldId+'.section_item_data.';
  if(!src.includes(ref+'contacts_form')||!src.includes(ref+'contact_captcha')||!/<f-contact\b/.test(src)||!/["']contact\.js["']\s*\|\s*asset_url\s*\|\s*script_tag/.test(src)||!src.includes('name="contact[email]"')||!src.includes('name="contact[comment]"'))errors.push(at+': runtime section does not consume this selector through the native contact form');
  const js=String(evidence.contactSource||'');
  if(!/customElements\.define\(\s*["']f-contact["']/.test(js)||!/api\.post\(\s*["']\/api\/customer\/contacts["']/.test(js))errors.push(at+': native contact component or contact submission source is missing');
  return errors;
}
module.exports={parseSchema,validateNativeContactSelector};
