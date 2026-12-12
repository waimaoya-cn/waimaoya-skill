/**
 * 邮件模版多语言翻译工具 v2
 *
 * 用法:
 *   node scripts/notice/translate-email.js --collect [--mode=smart|force]
 *   node scripts/notice/translate-email.js --save <manifest路径>
 *
 * 工作流:
 *   1. collect → 生成 manifest（记录所有 existing_lang_ids）
 *   2. AI agent 翻译 → 读取 manifest，翻译 subject + body_html
 *   3. save → 更新/新建多语言模版到 API
 */

const { execNodeSync } = require('../base/process-runner');
const fs = require('fs');
const path = require('path');
const { assertAiTranslationArtifact, assertTranslationValue } = require('../language/ai-translation-gate');

const SKILL_ROOT = path.join(__dirname, '..', '..');
const API_CALL = path.join(SKILL_ROOT, 'scripts', 'proxy', 'api-call.js');

function callAPI(method, apiPath, body) {
    const bodyFile = require('../base/runtime-context').tempPath('_et_tmp.json');
    const callArgs = body ? [method, apiPath, '--data', bodyFile] : [method, apiPath];

    if (body) {
        const tmpDir = require('../base/runtime-context').getTempRoot();
        fs.mkdirSync(tmpDir, { recursive: true });
        fs.writeFileSync(path.join(tmpDir, '_et_tmp.json'), JSON.stringify(body));
    }

    try {
        const stdout = execNodeSync(API_CALL, callArgs, {
            cwd: SKILL_ROOT,
            encoding: 'utf8',
            timeout: 60000,
            env: { ...process.env }
        });
        try { return JSON.parse(stdout.trim()); } catch { return { code: -1, message: stdout.trim() }; }
    } catch (e) {
        return { code: -1, message: (e.stdout || e.message || String(e)).trim() };
    } finally {
        // 清理临时 body 文件，避免累积
        try { fs.unlinkSync(require('../base/runtime-context').tempPath('_et_tmp.json')); } catch (_) {}
    }
}

function collect(mode) {
    console.error(`[collect] 模式: ${mode}`);
    console.error('[collect] Step 1/3: 获取邮件模版列表...');

    const listResp = callAPI('GET', '/api/skill/addons-notice/list');
    if (listResp.code !== 200) {
        console.log(JSON.stringify({ code: -1, message: '获取模版列表失败: ' + (listResp.message || JSON.stringify(listResp)) }));
        process.exit(1);
    }
    const templateList = listResp.data || [];
    console.error(`[collect] 获取到 ${templateList.length} 个邮件模版`);

    console.error('[collect] Step 2/3: 获取店铺语言列表...');
    const langResp = callAPI('POST', '/api/skill/base/get-shop-languages');
    if (langResp.code !== 200) {
        console.log(JSON.stringify({ code: -1, message: '获取语言列表失败: ' + (langResp.message || JSON.stringify(langResp)) }));
        process.exit(1);
    }
    const shopBaseLang = (langResp.data && langResp.data.shop_base_language_code) || '';
    const languages = (langResp.data && langResp.data.shop_language_list) || [];
    console.error(`[collect] 店铺语言: ${languages.map(l => l.code).join(', ')} | 源语言: ${shopBaseLang}`);

    console.error('[collect] Step 3/3: 获取模版详情和已有翻译...');
    const templates = [];
    let totalNeed = 0;

    for (let i = 0; i < templateList.length; i++) {
        const tpl = templateList[i];
        const tplType = tpl.type;
        const tplCategory = tpl.category;

        const infoResp = callAPI('GET', `/api/skill/addons-notice/info?id=${tpl.id}`);
        if (infoResp.code !== 200) {
            console.error(`[collect] ⚠️ 模版 ${tpl.id} 详情获取失败，跳过`);
            continue;
        }

        const email = infoResp.data.email || {};
        const liquidVars = infoResp.data.liquid_variables || [];

        const langListResp = callAPI('GET', `/api/skill/addons-notice/get-lang-emails?type=${tplType}&category=${tplCategory}`);
        const existingEmails = (langListResp.code === 200 && langListResp.data && langListResp.data.lang_emails) || [];
        const existingLangCodes = existingEmails.map(e => e.lang_code);

        // Always build complete ID map for all languages (fix: smart mode now records IDs too)
        const existingLangIds = {};
        for (const email of existingEmails) {
            existingLangIds[email.lang_code] = email.id;
        }

        // Determine which languages need new translation
        const toTranslate = [];
        const skipped = [];
        for (const lang of languages) {
            if (lang.code === 'default') continue;
            if (lang.code === shopBaseLang) { skipped.push(lang.code); continue; }
            if (mode === 'smart' && existingLangCodes.includes(lang.code) && existingLangIds[lang.code]) {
                skipped.push(lang.code);
                continue;
            }
            toTranslate.push(lang.code);
            // Ensure ID is recorded even for new translations
            if (!existingLangIds[lang.code]) existingLangIds[lang.code] = null;
        }

        const templateInfo = {
            id: tpl.id,
            type: tplType,
            category: tplCategory,
            type_label: (tpl.note || `type_${tplType}`).slice(0, 80),
            source_subject: email.subject || '',
            source_body_html: email.body_html || '',
            liquid_variables: liquidVars,
            existing_lang_codes: existingLangCodes,
            existing_lang_ids: existingLangIds,  // ALWAYS populated
            to_translate: toTranslate
        };

        templates.push(templateInfo);
        totalNeed += toTranslate.length;

        const status = toTranslate.length > 0
            ? `需翻译 ${toTranslate.length} 种 (${toTranslate.join(',')})`
            : `已全覆盖 (跳过: ${skipped.join(',')})`;
        console.error(`[collect]   ${i + 1}/${templateList.length} 模版 ${tpl.id} type=${tplType} → ${status}`);
    }

    const templatesNeedTranslate = templates.filter(t => t.to_translate.length > 0);
    const manifest = {
        _translation_provenance: null,
        _translation_invariants: {},
        mode,
        shop_base_language_code: shopBaseLang,
        generated_at: new Date().toISOString(),
        languages: languages.filter(l => l.code !== shopBaseLang && l.code !== 'default').map(l => ({
            code: l.code,
            chinese_name: l.chinese_name,
            english_name: l.english_name
        })),
        templates,
        summary: {
            total_templates: templates.length,
            templates_need_translate: templatesNeedTranslate.length,
            total_translations: totalNeed
        }
    };

    const manifestPath = require('../base/runtime-context').tempPath('email-translate-manifest.json');
    fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

    console.log(JSON.stringify({
        code: 200,
        message: `收集完成: ${templatesNeedTranslate.length}/${templates.length} 个模版需要翻译，共 ${totalNeed} 条`,
        manifest_path: manifestPath,
        summary: manifest.summary
    }));
}

function save(manifestPath) {
    const absPath = path.resolve(manifestPath);
    if (!fs.existsSync(absPath)) {
        console.log(JSON.stringify({ code: -1, message: `manifest 不存在: ${absPath}` }));
        process.exit(1);
    }

    const manifest = JSON.parse(fs.readFileSync(absPath, 'utf8'));
    const targetLanguages = [...new Set((manifest.templates || []).flatMap((tpl) => tpl.to_translate || []))];
    assertAiTranslationArtifact(manifest, targetLanguages, path.basename(absPath));
    const invariants = manifest._translation_invariants || {};
    const templates = manifest.templates || [];
    const results = [];
    let ok = 0, fail = 0;

    console.error(`[save] 开始保存 ${templates.length} 个模版的翻译...`);

    for (const tpl of templates) {
        const translated = tpl.translated;
        if (!translated || Object.keys(translated).length === 0) {
            console.error(`[save]   模版 ${tpl.id} 无 translated 数据，跳过`);
            continue;
        }

        // Use ALL languages that have translation data (not just to_translate)
        for (const langCode of Object.keys(translated)) {
            const trans = translated[langCode];
            if (!trans) throw new Error(`AI 翻译硬门禁: 模版 ${tpl.id} lang=${langCode} 缺失`);
            assertTranslationValue(tpl.source_subject, trans.subject, `${tpl.id}.${langCode}.subject`, invariants);
            assertTranslationValue(tpl.source_body_html, trans.body_html, `${tpl.id}.${langCode}.body_html`, invariants);

            const saveId = (tpl.existing_lang_ids && tpl.existing_lang_ids[langCode]) || '';
            const action = saveId ? 'update' : 'create';

            const saveBody = {
                id: saveId,
                lang_code: langCode,
                type: tpl.type,
                category: tpl.category,
                subject: trans.subject,
                body_html: trans.body_html
            };

            console.error(`[save]   ${action} 模版 ${tpl.id} → ${langCode} (id=${saveId || 'new'})`);

            const resp = callAPI('POST', '/api/skill/addons-notice/lang-email-save', saveBody);
            if (resp.code === 200) {
                ok++;
                results.push({ template_id: tpl.id, lang_code: langCode, action, status: 'ok' });
            } else {
                fail++;
                const err = resp.message || JSON.stringify(resp);
                results.push({ template_id: tpl.id, lang_code: langCode, action, status: 'fail', error: err });
                console.error(`[save]   ❌ 失败: ${err}`);
            }
        }
    }

    console.log(JSON.stringify({
        code: fail > 0 ? -1 : 200,
        message: `保存完成: ${ok} 成功, ${fail} 失败`,
        success_count: ok,
        fail_count: fail,
        results
    }));
}

// ── Main ──
(() => {
    const args = process.argv.slice(2);
    const mode = args.find(a => a.startsWith('--mode='))?.split('=')[1] || 'smart';

    if (args.includes('--collect')) {
        collect(mode);
    } else if (args.includes('--save')) {
        const idx = args.indexOf('--save');
        const mp = args[idx + 1];
        if (!mp) {
            console.log(JSON.stringify({ code: -1, message: '用法: --save <manifest路径>' }));
            process.exit(1);
        }
        save(mp);
    } else {
        console.log(JSON.stringify({
            code: -1,
            message: '用法:\n  node scripts/notice/translate-email.js --collect [--mode=smart|force]\n  node scripts/notice/translate-email.js --save <manifest路径>'
        }));
        process.exit(1);
    }
})();
