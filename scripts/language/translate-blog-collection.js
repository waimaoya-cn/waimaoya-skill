require('../base/legacy-compat').importLegacyEnvironment();
const fs = require('fs');
const path = require('path');
const TEMP_ROOT = require('../base/runtime-context').getTempRoot();
const { get, post } = require('../base/api-client.js');
const { assertAiTranslationArtifact, assertTaskTranslations } = require('./ai-translation-gate');

// ─── 配置 ─────────────────────
const CFG = {
    concurrency: parseInt(process.env.WAI_MAO_YA_CONCURRENCY || '10', 10),
    retryDelay: parseInt(process.env.WAI_MAO_YA_RETRY_DELAY || '2000', 10),
    maxRetries: parseInt(process.env.WAI_MAO_YA_MAX_RETRIES || '2', 10),
    collectPageSize: 200,
};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ─── API 调用（带重试） ─────────────
async function api(method, url, body = null) {
    for (let i = 0; i <= CFG.maxRetries; i++) {
        try {
            return method === 'GET' ? await get(url) : await post(url, body);
        } catch (err) {
            if (i < CFG.maxRetries) {
                process.stderr.write(`  ⚠ 重试 ${i + 1}/${CFG.maxRetries} (${err.message})\n`);
                await sleep(CFG.retryDelay);
            } else { throw err; }
        }
    }
}

function dataOf(res) {
    if (!res) return null;
    // res 本身即 data（api-client 已解包 code → data）
    if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) return res.data;
    // blog-collection-list 响应：{ list, total, totalPage }
    if (res.list || typeof res.totalPage === 'number') return res;
    return null;
}

// ══════════════════════════════════════════
// 模式 A: collect — 收集博客专辑清单
// ══════════════════════════════════════════

async function collectBlogCollections(opts) {
    if (opts.collectionIds) {
        // 按 ID 收集 — 逐个获取标题
        const result = [];
        for (const id of opts.collectionIds) {
            try {
                const res = await api('GET', `/api/skill/addons-language/get-blog-collection-translate?collection_id=${id}`);
                const d = dataOf(res);
                const cd = d && d.collection_data;
                result.push({ collection_id: id, title: (cd && cd.title) || `#${id}` });
            } catch (e) {
                result.push({ collection_id: id, title: `#${id}` });
            }
        }
        return result;
    }

    // --all / --keyword: 通过 blog-collection/list API 分页获取
    const items = [];
    let pageNum = 1;

    while (true) {
        const q = new URLSearchParams({ pageNum: String(pageNum), pageSize: String(CFG.collectPageSize) });
        if (opts.keyword) q.set('title', opts.keyword);
        const res = await api('POST', `/api/skill/blog-collection/list?${q.toString()}`);
        const d = dataOf(res);
        if (!d || !d.list || d.list.length === 0) break;
        for (const c of d.list) {
            const id = c.id;
            if (id) items.push({ collection_id: id, title: c.title || '' });
        }
        if (pageNum >= (d.totalPage || 1)) break;
        pageNum++;
    }
    return items;
}

async function collectMode(opts) {
    console.log('═'.repeat(50));
    console.log('博客专辑批量翻译 — 阶段1: 收集博客专辑清单');
    console.log('═'.repeat(50));

    const collections = await collectBlogCollections(opts);
    console.log(`[收集] 共 ${collections.length} 个博客专辑`);
    if (collections.length === 0) { console.error('错误: 未找到博客专辑'); process.exit(1); }

    // 问题检测：标记标题不详的博客专辑
    const missingTitles = collections.filter(c => c.title.startsWith('#'));
    if (missingTitles.length > 0) {
        console.log(`\n⚠️ 以下博客专辑ID可能不存在或无数据:`);
        missingTitles.forEach(c => console.log(`   - 博客专辑 ${c.collection_id}`));
    }

    let langCodes = opts.langCodes;
    if (langCodes.length === 0) {
        try {
            const langRes = await api('GET', '/api/skill/addons-language/get-translate-langs');
            const d = dataOf(langRes);
            const langs = d && d.languages;
            if (langs && langs.length > 0) langCodes = langs.map(l => l.code).filter(Boolean);
        } catch (e) {
            console.warn('  ⚠ 获取语言列表失败，使用默认');
            langCodes = ['cn', 'ja', 'de'];
        }
    }

    console.log(`[收集] 翻译语言: ${langCodes.join(', ')}`);
    console.log(`[收集] 强制翻译: ${opts.force ? '是' : '否'}`);

    if (opts.force && collections.length > 20) {
        console.log(`\n⚠️ 强制模式将覆盖 ${collections.length} 个博客专辑已有翻译`);
    }

    const file = path.join(TEMP_ROOT, 'translate-manifest.json');
    const idFingerprint = collections.map(c => c.collection_id).sort((a, b) => a - b).join(',');
    const manifest = {
        generated_at: new Date().toISOString(),
        scope: opts.collectionIds ? 'ids' : (opts.keyword ? 'keyword' : 'all'),
        scope_value: opts.collectionIds || opts.keyword || null,
        lang_codes: langCodes, force: opts.force,
        concurrency: opts.concurrency || CFG.concurrency,
        entity_type: 'blog_collection',
        stats: { total: collections.length }, id_fingerprint: idFingerprint, collections,
    };
    fs.writeFileSync(file, JSON.stringify(manifest, null, 2), 'utf8');

    console.log(`\n📋 博客专辑翻译任务确认`);
    console.log(`  博客专辑数: ${collections.length} 个`);
    console.log(`  翻译语言: ${langCodes.join(', ')}（${langCodes.length} 种）`);
    console.log(`  翻译模式: ${opts.force ? '强制覆盖已有翻译' : '仅翻译空字段'}`);
    console.log(`  翻译字段: title, body_html, meta_title, meta_keywords, meta_description（共 5 个）`);
    console.log(``);
    console.log(`  博客专辑清单:`);
    collections.forEach((c, i) => {
        const flag = c.title.startsWith('#') ? ' ⚠️ 标题不详' : '';
        console.log(`    ${i + 1}. [${c.collection_id}] ${c.title}${flag}`);
    });
    if (missingTitles.length > 0) {
        console.log(`\n  ⚠️ ${missingTitles.length} 个博客专辑标题不详，可能不存在或无数据`);
    }
    const estChunks = Math.ceil(collections.length / 20);
    console.log(`  预估分片: ${estChunks} 片（每片 20 个博客专辑）`);
    console.log(`  预估字段: ${collections.length * 5} 原文字段 × ${langCodes.length} 语言 = ${collections.length * 5 * langCodes.length} 可能翻译项`);
    console.log(`\n清单文件: ${file}`);
}

// ══════════════════════════════════════════
// 模式 B: fill — 填充翻译数据
// ══════════════════════════════════════════

const TRANSLATE_FIELDS = ['title', 'body_html', 'meta_title', 'meta_keywords', 'meta_description'];

async function fillMode(manifestFile, resumeOffset) {
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    const collections = manifest.collections || [];
    const langCodes = manifest.lang_codes || [];
    const force = manifest.force || false;

    if (collections.length === 0) { console.error('错误: 清单中没有博客专辑'); return; }

    const chunkDir = path.join(TEMP_ROOT, 'translate-chunks');
    if (!fs.existsSync(chunkDir)) fs.mkdirSync(chunkDir, { recursive: true });

    const CHUNK_SIZE = 20;

    // 断点恢复：找出最大的已处理索引
    let startIdx = resumeOffset != null ? resumeOffset : 0;
    const manifestFingerprint = manifest.id_fingerprint || '';
    if (startIdx === 0) {
        const existingChunks = fs.readdirSync(chunkDir)
            .filter(f => f.startsWith('chunk-') && f.endsWith('.json')).sort();
        let hasMatchingChunks = false;
        for (const f of existingChunks) {
            try {
                const chunk = JSON.parse(fs.readFileSync(path.join(chunkDir, f), 'utf8'));
                // 检查 manifest 指纹一致性：不同 collect → 旧分片无效
                if (manifestFingerprint && chunk._manifest_fingerprint && chunk._manifest_fingerprint !== manifestFingerprint) {
                    continue; // 跳过不匹配的旧分片
                }
                if (chunk.range && chunk.range[1] > startIdx) { startIdx = chunk.range[1]; hasMatchingChunks = true; }
            } catch (_) { /* skip corrupt chunks */ }
        }
        if (!hasMatchingChunks && existingChunks.length > 0 && manifestFingerprint) {
            console.log('⚠️ 旧分片指纹不匹配，自动清理…');
            for (const f of existingChunks) {
                try { fs.unlinkSync(path.join(chunkDir, f)); } catch (_) {}
            }
            startIdx = 0;
        }
    }

    if (startIdx >= collections.length) { console.log(`✅ 所有 ${collections.length} 个博客专辑已处理完成。`); return; }

    // 自动循环：循环直到全部完成
    let totalErrors = 0;
    while (startIdx < collections.length) {
        const batch = collections.slice(startIdx, Math.min(startIdx + CHUNK_SIZE, collections.length));
        const enrichedCollections = [];
        const errors = [];

        console.log('═'.repeat(50));
        console.log(`填充翻译数据（${startIdx + 1}-${Math.min(startIdx + CHUNK_SIZE, collections.length)}/${collections.length}）`);
        console.log('═'.repeat(50));

        for (const item of batch) {
            const cid = item.collection_id;
            process.stdout.write(`  [${enrichedCollections.length + 1}/${batch.length}] 博客专辑 ${cid} — ${(item.title || '').slice(0, 40)} ... `);

            try {
                const res = await api('GET', `/api/skill/addons-language/get-blog-collection-translate?collection_id=${cid}`);
                const d = dataOf(res);
                if (!d) { console.log('❌ 无数据'); errors.push(cid); continue; }

                const srcData = d.collection_data || {};
                const translateData = d.collection_tranlate || [];

                const entry = {
                    collection_id: cid,
                    title: srcData.title || item.title || '',
                    data: {},
                    existing: { main: {} },
                    needed: { main: {} },
                    translated: null,
                };

                for (const f of TRANSLATE_FIELDS) entry.data[f] = srcData[f] || '';

                let fieldCount = 0;
                for (const lc of langCodes) {
                    const existing = translateData.find(pt => pt.lang_code === lc) || {};
                    entry.existing.main[lc] = Object.fromEntries(TRANSLATE_FIELDS.map((field) => [field, existing[field] == null ? '' : existing[field]]));
                    const mainFf = {};
                    for (const f of TRANSLATE_FIELDS) {
                        const v = existing[f];
                        if (force || v == null || v === '') {
                            if (!srcData[f] && srcData[f] !== 0) continue;
                            mainFf[f] = srcData[f];
                        }
                    }
                    if (Object.keys(mainFf).length > 0) { entry.needed.main[lc] = mainFf; fieldCount += Object.keys(mainFf).length; }
                }

                entry.has_need = fieldCount > 0;
                entry.fields = fieldCount;
                enrichedCollections.push(entry);
                console.log(entry.has_need ? `✓ ${fieldCount} 字段待翻译` : '— 无需翻译');
            } catch (err) {
                console.log(`❌ ${err.message}`);
                errors.push(cid);
            }
        }

        const chunkIdx = Math.floor(startIdx / CHUNK_SIZE);
        const chunkFile = path.join(chunkDir, `chunk-${String(chunkIdx).padStart(5, '0')}.json`);
        const chunkData = {
            _translation_provenance: null, _translation_invariants: {},
            generated_at: new Date().toISOString(), chunk_index: chunkIdx,
            range: [startIdx, startIdx + batch.length], lang_codes: langCodes,
            force, concurrency: manifest.concurrency || CFG.concurrency,
            _manifest_fingerprint: manifestFingerprint, collections: enrichedCollections,
        };
        fs.writeFileSync(chunkFile, JSON.stringify(chunkData, null, 2), 'utf8');

        const totalFields = enrichedCollections.reduce((s, c) => s + (c.fields || 0), 0);
        startIdx += enrichedCollections.length;
        totalErrors += errors.length;
        const done = Math.min(startIdx, collections.length);
        console.log(`[分片] chunk-${String(chunkIdx).padStart(5, '0')}.json`);
        console.log(`[进度] ${done}/${collections.length} | 本批: ${enrichedCollections.length} 个博客专辑 (${totalFields} 字段) | ${errors.length} 失败\n`);

        if (done < collections.length) await sleep(500);
    }

    console.log(`\n✅ 全部获取完成 (${collections.length} 个博客专辑, ${totalErrors} 失败)。翻译后执行 --apply-all ${chunkDir}`);
    return { chunks: Math.ceil(collections.length / CHUNK_SIZE), collections: collections.length, processed: collections.length };
}

// ══════════════════════════════════════════
// 模式 C: body-check — 分析 body_html 类型
// ══════════════════════════════════════════

function classifyBody(html) {
    if (!html || html.trim().length === 0) return 'empty';
    const len = html.length;
    const hasScripts = (html.match(/<script[\s>]/gi) || []).length;
    const textOnly = html.replace(/<[^>]+>/g, '').trim();
    const textLen = textOnly.length;
    const tagCount = (html.match(/<[^>]+>/g) || []).length;
    if (hasScripts > 3 || (len > 50000 && textLen < len * 0.1)) return 'code';
    if (tagCount > 20 && /<h[1-6][\s>]/.test(html)) return 'html-template';
    if (tagCount > 10 && /<(div|section|ul|table)[\s>]/.test(html) && /<(h[1-6]|p)[\s>]/.test(html)) return 'html-template';
    if (textLen > 200) return 'paragraph';
    if (textLen > 0) return 'short-text';
    return 'empty';
}

function extractTexts(html, maxSamples = 5) {
    if (!html) return [];
    const cleaned = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
    const matches = cleaned.match(/>([^<]{2,})</g);
    if (!matches) return [];
    const texts = matches.map(m => m.slice(1, -1).trim()).filter(t => t.length > 1);
    return [...new Set(texts)].slice(0, maxSamples);
}

function bodyCheckSingle(chunkFile) {
    const data = JSON.parse(fs.readFileSync(chunkFile, 'utf8'));
    const collections = data.collections || [];
    const langCodes = data.lang_codes || [];

    const stats = { 'html-template': 0, 'paragraph': 0, 'short-text': 0, 'code': 0, 'empty': 0 };
    const detailList = [];

    for (const c of collections) {
        const bodyHtml = c.data?.body_html || '';
        const type = classifyBody(bodyHtml);
        stats[type] = (stats[type] || 0) + 1;

        if (['html-template', 'paragraph', 'short-text'].includes(type)) {
            const samples = extractTexts(bodyHtml);
            detailList.push({
                collection_id: c.collection_id, title: c.title || '', type,
                bodyLen: bodyHtml.length, textLen: bodyHtml.replace(/<[^>]+>/g, '').trim().length,
                samples: samples.slice(0, 8),
            });
        }
    }

    return { file: chunkFile, total: collections.length, stats, detailList, langCodes };
}

function bodyCheckMode(chunkPath) {
    let files;
    if (fs.statSync(chunkPath).isDirectory()) {
        files = fs.readdirSync(chunkPath).filter(f => f.startsWith('chunk-') && f.endsWith('.json')).sort()
            .map(f => path.join(chunkPath, f));
    } else {
        files = [chunkPath];
    }

    if (files.length === 0) { console.log('没有分片文件。'); return; }

    console.log('═'.repeat(60));
    console.log('body_html 分析报告（博客专辑）');
    console.log('═'.repeat(60));
    if (files.length > 1) console.log(`分片数: ${files.length}\n`);

    const mergedStats = { 'html-template': 0, 'paragraph': 0, 'short-text': 0, 'code': 0, 'empty': 0 };
    let totalCollections = 0;
    const allDetails = [];

    for (const file of files) {
        const r = bodyCheckSingle(file);
        totalCollections += r.total;
        for (const [k, v] of Object.entries(r.stats)) mergedStats[k] = (mergedStats[k] || 0) + v;
        allDetails.push(...r.detailList);

        // 写回单文件分析结果
        const data = JSON.parse(fs.readFileSync(file, 'utf8'));
        data._body_analysis = { analyzed_at: new Date().toISOString(), stats: r.stats, needs_translation: r.detailList.length, skip_code_type: r.stats.code || 0 };
        fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
    }

    const fileLabel = files.length === 1 ? `文件: ${path.basename(files[0])}` : `合计 ${files.length} 个分片`;
    console.log(`${fileLabel}`);
    console.log(`博客专辑总数: ${totalCollections}`);
    console.log('');

    console.log('📊 body_html 类型分布:');
    const labels = {
        'html-template': 'HTML 模板型（需翻译标签内文本）',
        'paragraph': '长段落型（需完整翻译）',
        'short-text': '简短型（需翻译）',
        'code': '代码/模板型（跳过翻译）',
        'empty': '空字段',
    };
    for (const [type, count] of Object.entries(mergedStats)) {
        if (count === 0) continue;
        console.log(`   ${labels[type] || type}: ${count} 个`);
    }

    if (allDetails.length > 0) {
        console.log('');
        console.log('📝 需要翻译的 body_html 样品:');
        console.log('');
        for (const d of allDetails.slice(0, 20)) {
            console.log(`--- 博客专辑 ${d.collection_id}: "${d.title}" [${d.type}, ${d.bodyLen}B] ---`);
            for (const s of d.samples) {
                const preview = s.length > 100 ? s.slice(0, 100) + '...' : s;
                console.log(`   EN: ${preview}`);
            }
            console.log('');
        }
        if (allDetails.length > 20) console.log(`... 还有 ${allDetails.length - 20} 个博客专辑省略\n`);
    }

    console.log('='.repeat(60));
    console.log('🤖 AI agent 翻译指引');
    console.log('='.repeat(60));
    const htmlTemplate = mergedStats['html-template'] || 0;
    const paragraph = mergedStats['paragraph'] || 0;
    const shortText = mergedStats['short-text'] || 0;
    const code = mergedStats['code'] || 0;
    console.log(`
对于上述每个博客专辑，请按以下规则翻译 body_html 并填入 collections[].translated.main[lc].body_html：

【HTML 模板型 (${htmlTemplate} 个)】保留所有 HTML 标签，只翻译可见文本
【长段落型 (${paragraph} 个)】完整翻译段落，保留 <p> 标签
【简短型 (${shortText} 个)】逐句翻译
【代码/模板型 (${code} 个)】⚠️ 复制英文原文，不翻译

⚠️ 每个语言的 body_html 必须是翻译后的真实文本，禁止复制英文原文。
`);
}

// ══════════════════════════════════════════
// 模式 D: apply-all — 保存翻译到 API
// ══════════════════════════════════════════

function isBodyUntranslated(translatedHtml, srcHtml) {
    if (!translatedHtml || translatedHtml === srcHtml) return true;
    const strip = h => (h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    return strip(translatedHtml) === strip(srcHtml);
}

async function saveOneBlogCollection(task, langCodes) {
    const warnings = [], details = [], errors = [];
    const cid = task.collection_id;

    try {
        if (task.translated && task.translated.main) {
            const arr = [];
            for (const lc of langCodes) {
                if (!task.translated.main[lc]) continue;
                const tr = { lang_code: lc };
                const src = task.data || {};
                let missingFields = [];
                for (const f of TRANSLATE_FIELDS) {
                    const v = task.translated.main[lc][f];
                    if (v == null || v === '') {
                        const existingValue = task.existing && task.existing.main && task.existing.main[lc] && task.existing.main[lc][f];
                        if (existingValue != null && existingValue !== '') tr[f] = existingValue;
                        else if (!src[f]) tr[f] = '';
                        else { missingFields.push(f); errors.push(`${lc}:${f} 缺少 AI 翻译（禁止回退原文）`); continue; }
                    } else {
                        tr[f] = v;
                    }
                }
                if (missingFields.length > 0) warnings.push(`${lc}:缺${missingFields.join('/')}`);
                // 铁律拦截：body_html 未翻译 → 拒绝保存
                if (tr.body_html && isBodyUntranslated(tr.body_html, src.body_html || '')) {
                    errors.push(lc + ':body_html 未翻译（铁律禁止）');
                    continue;
                }
                arr.push(tr);
            }
            if (arr.length > 0) {
                await api('POST', '/api/skill/addons-language/save-blog-collection-translate', {
                    collection_id: String(cid), collection_translate: arr
                });
                details.push(arr.length + '语');
            }
        }
    } catch (err) { errors.push(err.message); }

    if (warnings.length > 0 && warnings.length <= 3) details.push('⚠' + warnings.join(','));
    else if (warnings.length > 3) details.push('⚠ ' + warnings.length + ' 个翻译缺失');

    if (errors.length > 0) {
        return details.length > 0
            ? { ok: true, collection_id: cid, details, partial: true, errors }
            : { ok: false, collection_id: cid, error: errors.join('; ') };
    }
    return { ok: true, collection_id: cid, details };
}

async function runApplyAll(chunkDir, concurrency) {
    const files = fs.readdirSync(chunkDir).filter(f => f.startsWith('chunk-') && f.endsWith('.json')).sort();
    if (files.length === 0) { console.log('没有分片文件。'); return; }

    let allTasks = [], langCodes = [];
    console.log(`[apply-all] ${files.length} 个分片\n`);

    for (const f of files) {
        const chunk = JSON.parse(fs.readFileSync(path.join(chunkDir, f), 'utf8'));
        langCodes = chunk.lang_codes || langCodes;
        const pending = (chunk.collections || []).filter(t => t.has_need);
        if (pending.length > 0) assertAiTranslationArtifact(chunk, chunk.lang_codes || [], f);
        for (const task of pending) {
            assertTaskTranslations(task, chunk.lang_codes || [], `博客专辑 ${task.collection_id}`, ['main']);
            allTasks.push(task);
        }
    }

    const todoTasks = allTasks;
    if (todoTasks.length === 0) {
        let untranslated = 0;
        for (const f of files)
            untranslated += (JSON.parse(fs.readFileSync(path.join(chunkDir, f), 'utf8')).collections || []).filter(t => t.has_need && !t.translated).length;
        if (untranslated > 0) {
            console.log(`❌ ${untranslated} 个博客专辑缺少 translated。请先翻译。`);
            return { stage: 'apply_error', untranslated };
        }
        console.log('没有待处理的翻译任务。');
        return { stage: 'apply_done', total: 0, success: 0, fail: 0 };
    }

    const bSize = concurrency || CFG.concurrency;
    const batches = [];
    for (let i = 0; i < todoTasks.length; i += bSize) batches.push(todoTasks.slice(i, i + bSize));

    let totalSuccess = 0, totalFail = 0;
    const failureDetails = [];

    console.log(`[保存] ${todoTasks.length} 个博客专辑，并发 ${bSize}，共 ${batches.length} 批\n`);

    for (let bi = 0; bi < batches.length; bi++) {
        const batch = batches[bi];
        const results = await Promise.all(batch.map(task => {
            try { return saveOneBlogCollection(task, langCodes); }
            catch (err) { return { ok: false, collection_id: task.collection_id, error: err.message }; }
        }));

        let batchOk = 0, batchFail = 0;
        for (const r of results) {
            if (r.ok) { batchOk++; if (r.partial) console.log(`  ~ ${r.collection_id}: ${(r.details || []).join(', ')} (部分失败)`); }
            else { batchFail++; failureDetails.push(r); console.log(`  ✗ ${r.collection_id}: ${r.error}`); }
        }
        totalSuccess += batchOk;
        totalFail += batchFail;
        const done = Math.min((bi + 1) * bSize, todoTasks.length);
        console.log(`[进度] ${done}/${todoTasks.length} | ✓${batchOk} ✗${batchFail} | 累计 ✓${totalSuccess} ✗${totalFail}`);
        if (bi + 1 < batches.length) await sleep(300);
    }

    if (failureDetails.length > 0) {
        console.log(`\n失败明细:`);
        failureDetails.forEach(f => console.log(`  ${f.collection_id}: ${f.error}`));
    }

    console.log(`\n${'═'.repeat(50)}`);
    if (totalFail === 0) {
        console.log(`✅ 全部完成！${totalSuccess}/${todoTasks.length} 个博客专辑成功`);
    } else if (totalSuccess > 0) {
        console.log(`⚠️ 部分完成：${totalSuccess} 成功 ${totalFail} 失败`);
    } else {
        console.log(`❌ 全部失败：${totalFail}/${todoTasks.length}`);
    }
    console.log('═'.repeat(50));
    console.log('');
    return { stage: 'apply_done', total: todoTasks.length, success: totalSuccess, fail: totalFail, lang_codes: langCodes };
}

// ══════════════════════════════════════════
// 主入口
// ══════════════════════════════════════════

(async () => {
    const args = process.argv.slice(2);
    const opts = {
        collectionIds: null, keyword: null, all: false,
        langCodes: [], force: false, concurrency: CFG.concurrency,
        mode: null, manifestFile: null, chunkDir: null, resume: 0,
    };

    for (let i = 0; i < args.length; i++) {
        const a = args[i];
        const next = () => args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : null;
        switch (a) {
            case '--collection-ids': opts.collectionIds = (next() || '').split(',').map(s => parseInt(s.trim(), 10)).filter(n => n > 0); break;
            case '--all': opts.all = true; break;
            case '--keyword': opts.keyword = next() || ''; break;
            case '--lang-codes': opts.langCodes = (next() || '').split(',').map(s => s.trim()).filter(Boolean); break;
            case '--force': opts.force = true; break;
            case '--concurrency': const v = parseInt(next(), 10); if (v > 0) { opts.concurrency = v; CFG.concurrency = v; } break;
            case '--resume': opts.resume = parseInt(next(), 10) || 0; break;
            case '--fill': opts.mode = 'fill'; opts.manifestFile = next() || ''; break;
            case '--body-check': opts.mode = 'body-check'; opts.chunkDir = next() || ''; break;
            case '--apply-all': opts.mode = 'apply-all'; opts.chunkDir = next() || ''; break;
            default: break;
        }
    }

    if (!opts.mode) opts.mode = 'collect';

    // collect 模式必须传 --all 或 --collection-ids 或 --keyword
    if (opts.mode === 'collect' && !opts.all && !opts.collectionIds && !opts.keyword) {
        console.error('错误: 必须指定 --all 或 --collection-ids "id1,id2" 或 --keyword "关键词"');
        process.exit(1);
    }
    // --all 和 --keyword 互斥
    if (opts.mode === 'collect' && opts.all && opts.keyword) {
        console.error('错误: --all 和 --keyword 互斥，请选择其一');
        process.exit(1);
    }
    // --collection-ids 和 --all / --keyword 互斥
    if (opts.mode === 'collect' && opts.collectionIds && (opts.all || opts.keyword)) {
        console.error('错误: --collection-ids 和 --all / --keyword 互斥，请选择其一');
        process.exit(1);
    }

    if (opts.mode === 'collect') {
        await collectMode(opts);
    } else if (opts.mode === 'body-check') {
        const target = opts.chunkDir ? path.resolve(opts.chunkDir) : null;
        if (!target || !fs.existsSync(target)) { console.error('错误: body-check 需要指定存在的分片文件或目录'); process.exit(1); }
        bodyCheckMode(target);
    } else if (opts.mode === 'fill') {
        const file = opts.manifestFile ? require('../base/runtime-context').resolveRuntimePath(opts.manifestFile) : require('../base/runtime-context').tempPath('translate-manifest.json');
        if (!fs.existsSync(file)) { console.error('错误: 清单文件不存在: ' + file); process.exit(1); }
        await fillMode(file, opts.resume);
    } else if (opts.mode === 'apply-all') {
        const dir = opts.chunkDir ? path.resolve(opts.chunkDir) : null;
        if (!dir || !fs.existsSync(dir)) { console.error('错误: 分片目录不存在: ' + dir); process.exit(1); }
        const result = await runApplyAll(dir, opts.concurrency);
        console.log('\n[摘要] ' + JSON.stringify(result));
        process.exit(result.fail > 0 ? 1 : 0);
    }

    process.exit(0);
})();
