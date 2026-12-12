/**
 * 邮件 body_html 安全翻译工具
 *
 * 用法:
 *   node scripts/notice/translate-body.js extract <manifest> <template-id>
 *     → 提取模板的全部文本节点 JSON，供 AI 翻译
 *
 *   node scripts/notice/translate-body.js apply <manifest> <template-id>
 *     → 从 stdin 读取翻译映射，安全回填 body_html
 *        stdin: { "cn": {"English": "中文", ...}, "ja": {...}, ... }
 *
 *   node scripts/notice/translate-body.js validate <manifest> <template-id>
 *     → 校验翻译后 body_html 的 HTML 标签数量是否与源一致
 */

const fs = require('fs');
const path = require('path');
const { assertAiTranslationArtifact, assertTranslationValue } = require('../language/ai-translation-gate');

// ── 核心函数 ──

/** 提取 body_html 中所有需翻译的文本节点（去重、过滤非可翻内容） */
function extractTextNodes(html) {
    const noStyle = html.replace(/<style[\s\S]*?<\/style>/gi, '');
    const noComment = noStyle.replace(/<!--[\s\S]*?-->/g, '');
    const nodes = new Set();
    const parts = noComment.split('<');

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (i === 0) {
            const text = part.trim();
            if (text.length > 0) nodes.add(text);
            continue;
        }
        const gtIdx = part.indexOf('>');
        if (gtIdx === -1) continue;
        const textAfter = part.substring(gtIdx + 1).trim();
        if (textAfter.length > 0) {
            // 拆分长段落以获取独立文本段
            const sentences = textAfter.split(/(?<=[.!?])\s+/);
            for (const s of sentences) {
                const trimmed = s.trim();
                if (trimmed.length > 1 && !/^\s*$/.test(trimmed)) {
                    nodes.add(trimmed);
                }
            }
        }
    }

    return [...nodes].filter(t => {
        if (/^\d+$/.test(t)) return false;
        if (/^[^\w]+$/.test(t)) return false;
        if (/^\{\{.*\}\}$/.test(t)) return false;
        if (/^\{%[\s\S]*%\}$/.test(t)) return false;
        if (/^https?:\/\//.test(t)) return false;
        if (t.length < 2) return false;
        return true;
    });
}

/** 安全替换 body_html 中 >...< 之间的文本（保护 <style> 块） */
function safeReplaceBody(html, textMap) {
    // 保护 <style> 块
    const styleBlocks = [];
    const protectedHtml = html.replace(/(<style[\s\S]*?<\/style>)/gi, (match) => {
        styleBlocks.push(match);
        return `\x00STYLE${styleBlocks.length - 1}\x00`;
    });

    const parts = protectedHtml.split('<');
    const out = [parts[0]];

    for (let i = 1; i < parts.length; i++) {
        const p = parts[i];
        const gti = p.indexOf('>');
        if (gti === -1) { out.push(p); continue; }
        const tag = p.substring(0, gti + 1);
        let text = p.substring(gti + 1);

        for (const [en, tr] of Object.entries(textMap)) {
            if (en.length >= 3 && text.includes(en)) {
                text = text.split(en).join(tr);
            }
        }

        out.push(tag + text);
    }

    // 恢复 <style> 块
    return out.join('<').replace(/\x00STYLE(\d+)\x00/g, (_, idx) => styleBlocks[parseInt(idx)] || '');
}

/** 校验 body_html 的 HTML 标签数量是否一致 */
function validateBody(source, translated) {
    const countTags = (html) => {
        const tags = html.match(/<\/?[a-zA-Z][^>]*>/g) || [];
        return tags.length;
    };
    const srcCount = countTags(source);
    const trgCount = countTags(translated);
    if (srcCount !== trgCount) {
        return { ok: false, source_tags: srcCount, translated_tags: trgCount, diff: trgCount - srcCount };
    }
    return { ok: true, source_tags: srcCount, translated_tags: trgCount };
}

// ── CLI ──
const command = process.argv[2];
const manifestPath = process.argv[3];
const templateId = parseInt(process.argv[4]);

if (!command || !manifestPath || !templateId) {
    console.log(JSON.stringify({
        code: -1,
        message: '用法: extract|apply|validate <manifest> <template-id>\n' +
                 '  extract  - 提取文本节点\n' +
                 '  apply    - 从 stdin 读取翻译映射并回填\n' +
                 '  validate - 校验翻译后标签完整性'
    }));
    process.exit(1);
}

const absPath = path.resolve(manifestPath);
const manifest = JSON.parse(fs.readFileSync(absPath, 'utf8'));
const tpl = manifest.templates.find(t => t.id === templateId);
if (!tpl) {
    console.log(JSON.stringify({ code: -1, message: `模板 ${templateId} 不在 manifest 中` }));
    process.exit(1);
}

if (command === 'extract') {
    const nodes = extractTextNodes(tpl.source_body_html);
    console.log(JSON.stringify({
        template_id: templateId,
        node_count: nodes.length,
        text_nodes: nodes
    }));

} else if (command === 'apply') {
    let input = '';
    process.stdin.on('data', d => { input += d; });
    process.stdin.on('end', () => {
        let translations;
        try { translations = JSON.parse(input); } catch (e) {
            console.log(JSON.stringify({ code: -1, message: '翻译映射 JSON 解析失败: ' + e.message }));
            process.exit(1);
        }

        const targetLanguages = Object.keys(translations).filter((key) => !key.startsWith('_'));
        assertAiTranslationArtifact(translations, targetLanguages, '邮件正文翻译映射');
        manifest._translation_provenance = translations._translation_provenance;
        manifest._translation_invariants = {
            ...(manifest._translation_invariants || {}),
            ...(translations._translation_invariants || {})
        };

        if (!tpl.translated) tpl.translated = {};

        for (const [langCode, textMap] of Object.entries(translations)) {
            if (langCode.startsWith('_')) continue;
            if (!tpl.translated[langCode]) tpl.translated[langCode] = {};
            // subject 单独写入（不参与 body_html 替换）；save 阶段要求 translated[lang].subject 非空
            const { subject, ...bodyMap } = textMap || {};
            if (subject !== undefined) tpl.translated[langCode].subject = assertTranslationValue(
                tpl.source_subject,
                subject,
                `${templateId}.${langCode}.subject`,
                manifest._translation_invariants
            );
            for (const [source, translated] of Object.entries(bodyMap)) {
                assertTranslationValue(source, translated, `${templateId}.${langCode}.body.${source}`, manifest._translation_invariants);
            }
            tpl.translated[langCode].body_html = safeReplaceBody(tpl.source_body_html, bodyMap);
        }

        fs.writeFileSync(absPath, JSON.stringify(manifest, null, 2));
        console.log(JSON.stringify({ code: 200, message: `模板 ${templateId}: 已应用 ${Object.keys(translations).length} 种语言` }));
    });

} else if (command === 'validate') {
    const results = {};
    if (tpl.translated) {
        for (const [langCode, trans] of Object.entries(tpl.translated)) {
            if (trans.body_html) {
                results[langCode] = validateBody(tpl.source_body_html, trans.body_html);
            }
        }
    }
    const allOk = Object.values(results).every(r => r.ok);
    console.log(JSON.stringify({
        code: allOk ? 200 : -1,
        template_id: templateId,
        all_valid: allOk,
        results
    }));

} else {
    console.log(JSON.stringify({ code: -1, message: '未知命令: ' + command }));
    process.exit(1);
}
