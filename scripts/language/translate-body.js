/**
 * 商品批量翻译 — body_html 翻译辅助脚本
 *
 * 用法：
 *   node scripts/language/translate-body.js <chunk-file.json>
 *
 * 功能：
 *   1. 分析每个 product 的 body_html 类型（模板型/简短型/段落型/代码型）
 *   2. 将需要翻译的 body_html 标记为待处理
 *   3. 输出翻译指引给 AI agent
 *
 * 集成到三模式架构中：
 *   fill → body-analyze → AI translate → apply
 */

const fs = require('fs');
const path = require('path');

/**
 * 分析 body_html 并分类
 * @returns {string} 'code' | 'simple' | 'short-text' | 'paragraph' | 'html-template'
 */
function classifyBody(html) {
    if (!html || html.trim().length === 0) return 'empty';

    const len = html.length;
    const hasScripts = (html.match(/<script[\s>]/gi) || []).length;
    const textOnly = html.replace(/<[^>]+>/g, '').trim();
    const textLen = textOnly.length;
    const tagCount = (html.match(/<[^>]+>/g) || []).length;

    // 1. 纯代码型：大量 script 标签或 body 很长但文本很少
    if (hasScripts > 3 || (len > 50000 && textLen < len * 0.1)) return 'code';

    // 2. HTML 模板型：含多个 section/h2/h4 等结构标签
    if (tagCount > 20 && /<h[1-6][\s>]/.test(html)) return 'html-template';
    if (tagCount > 10 && /<(div|section|ul|table)[\s>]/.test(html) && /<(h[1-6]|p)[\s>]/.test(html)) return 'html-template';

    // 3. 段落型：较长纯文本（有 p 标签或长段落）
    if (textLen > 200) return 'paragraph';

    // 4. 简短型：短文本
    if (textLen > 0) return 'short-text';

    return 'empty';
}

/**
 * 提取 body_html 中需要翻译的文本片段
 */
function extractTexts(html, maxSamples = 5) {
    if (!html) return [];
    // 移除 script 和 style
    const cleaned = html.replace(/<script[\s\S]*?<\/script>/gi, '')
                        .replace(/<style[\s\S]*?<\/style>/gi, '');
    // 提取所有文本节点
    const textMatches = cleaned.match(/>([^<]{2,})</g);
    if (!textMatches) return [];
    const texts = textMatches.map(m => m.slice(1, -1).trim()).filter(t => t.length > 1);
    // 去重取前 maxSamples 个
    const unique = [...new Set(texts)];
    return unique.slice(0, maxSamples);
}

function main() {
    const inputFile = process.argv[2];
    if (!inputFile) {
        console.error('用法: node translate-body.js <chunk-file.json>');
        process.exit(1);
    }

    const data = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
    const products = data.products || [];

    console.log('═'.repeat(60));
    console.log('body_html 分析报告');
    console.log('═'.repeat(60));
    console.log(`文件: ${path.basename(inputFile)}`);
    console.log(`商品总数: ${products.length}`);
    console.log(`目标语言: ${(data.lang_codes || []).join(', ')}`);
    console.log('');

    const stats = { 'html-template': 0, 'paragraph': 0, 'short-text': 0, 'code': 0, 'empty': 0, 'simple': 0 };
    const detailList = [];

    for (const p of products) {
        const bodyHtml = p.data?.product_data?.body_html || '';
        const type = classifyBody(bodyHtml);
        stats[type] = (stats[type] || 0) + 1;

        if (['html-template', 'paragraph', 'short-text'].includes(type)) {
            const samples = extractTexts(bodyHtml);
            detailList.push({
                product_id: p.product_id,
                title: p.title || p.data?.product_data?.title || '',
                type,
                bodyLen: bodyHtml.length,
                textLen: bodyHtml.replace(/<[^>]+>/g, '').trim().length,
                samples: samples.slice(0, 8),
            });
        }
    }

    // 输出统计
    console.log('📊 body_html 类型分布:');
    for (const [type, count] of Object.entries(stats)) {
        if (count === 0) continue;
        const labels = {
            'html-template': 'HTML 模板型（需翻译标签内文本）',
            'paragraph': '长段落型（需完整翻译）',
            'short-text': '简短型（需翻译）',
            'code': '代码/模板型（跳过翻译）',
            'empty': '空字段',
            'simple': '简单文本',
        };
        console.log(`   ${labels[type] || type}: ${count} 个`);
    }

    console.log('');
    console.log('📝 需要翻译的 body_html 样品:');
    console.log('');

    for (const d of detailList.slice(0, 20)) {
        console.log(`--- 产品 ${d.product_id}: "${d.title}" [${d.type}, ${d.bodyLen}B] ---`);
        for (const s of d.samples) {
            const preview = s.length > 100 ? s.slice(0, 100) + '...' : s;
            console.log(`   EN: ${preview}`);
        }
        console.log('');
    }

    // 写入分析结果到 chunk 文件的 _body_analysis 字段
    data._body_analysis = {
        analyzed_at: new Date().toISOString(),
        stats,
        needs_translation: detailList.length,
        skip_code_type: stats.code || 0,
    };
    fs.writeFileSync(inputFile, JSON.stringify(data, null, 2), 'utf8');

    // 输出翻译指引
    console.log('='.repeat(60));
    console.log('🤖 AI agent 翻译指引');
    console.log('='.repeat(60));
    console.log(`
对于上述每个产品，请按以下规则翻译 body_html 并填入 products[].translated.main[lc].body_html：

【HTML 模板型 (${stats['html-template']} 个)】
- 保留所有 HTML 标签和属性
- 只翻译标签之间的可见文本（h1-h6, p, li, span, a 内的文本）
- 不翻译 <script>、<style> 内的代码
- 不翻译 URL (src/href)、CSS class 等属性值

【长段落型 (${stats['paragraph']} 个)】
- 完整翻译整个段落文本
- 如果只有 <p> 包裹：保留 <p> 标签，翻译内文
- 如果含 <ul>/<li>：逐条翻译列表项
- 如果含 <meta charset>: 保留不翻译

【简短型 (${stats['short-text']} 个)】
- 简短文本逐句翻译即可

【代码/模板型 (${stats['code']} 个)】
- ⚠️ 直接复制英文原文，不需要翻译
- 这些字段主要包含 JS/CSS/模板代码，不是用户可见文本

⚠️ 关键警告：
- body_html 中的 "\u2019" (右单引号) = "'" (普通单引号)，翻译时统一处理
- 每个语言的 body_html 必须是翻译后的真实文本，禁止复制英文原文
- 如果 chunk 文件过大，可分多次翻译（一次处理几个产品）
`);
}

main();
