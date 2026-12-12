/** Shop default language from basic settings; does not require a translation plugin. */
'use strict';
const api = require('./api-client');
const LANG_NAMES = { en:'English', cn:'Chinese', zh:'Chinese', tw:'Traditional Chinese', ja:'Japanese', ko:'Korean', de:'German', fr:'French', es:'Spanish', it:'Italian', pt:'Portuguese', ru:'Russian', ar:'Arabic', nl:'Dutch', th:'Thai', vi:'Vietnamese', pl:'Polish', tr:'Turkish', id:'Indonesian' };
const LATIN_ONLY_LANGS = new Set(['en','de','fr','es','it','pt','nl','pl','tr','id','vi']);
async function getBaseLanguage() {
  const r = await api.get('/api/skill/system-setting/basic-get');
  if (!r || r.code !== 200) throw new Error('Cannot read shop default language from basic-get (code=' + (r && r.code) + ')');
  const code = typeof r.data?.language === 'string' ? r.data.language.trim() : '';
  if (!/^[a-z]{2,3}(?:[-_][a-z0-9]{2,8})*$/i.test(code)) throw new Error('basic-get.data.language is missing or invalid; no language fallback was applied');
  const primary = code.toLowerCase().split(/[-_]/)[0];
  return { code, name: LANG_NAMES[primary] || code, isLatin: LATIN_ONLY_LANGS.has(primary), source:'system-setting/basic-get.data.language', checkedAt:new Date().toISOString() };
}
module.exports = { getBaseLanguage, LATIN_ONLY_LANGS, LANG_NAMES };
if (require.main === module) getBaseLanguage().then((value) => console.log(JSON.stringify(value, null, 2))).catch((error) => { console.error(error.message); process.exitCode=2; });
