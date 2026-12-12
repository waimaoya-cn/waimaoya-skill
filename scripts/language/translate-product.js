require('../base/legacy-compat').importLegacyEnvironment();
const fs = require('fs');
const path = require('path');
const { get, post } = require('../base/api-client.js');
const { assertAiTranslationArtifact, assertTaskTranslations } = require('./ai-translation-gate');
const TEMP_ROOT = require('../base/runtime-context').getTempRoot();

// ─── 配置 ─────────────────────
const CFG = {
    concurrency: parseInt(process.env.WAI_MAO_YA_CONCURRENCY || '10', 10),
    retryDelay: parseInt(process.env.WAI_MAO_YA_RETRY_DELAY || '2000', 10),
    maxRetries: parseInt(process.env.WAI_MAO_YA_MAX_RETRIES || '2', 10),
    collectPageSize: 200,
    // 翻译缓存池：key = "langCode:name" → translatedValue
    translateCache: {},
    cacheHits: 0,
    cacheMisses: 0,
};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ─── API 调用（带重试） ─────────────
async function api(method, url, body = null, requestOptions = {}) {
    for (let i = 0; i <= CFG.maxRetries; i++) {
        try {
            return method === 'GET' ? await get(url) : await post(url, body, {}, requestOptions);
        } catch (err) {
            if (err && err.code === 'AI_TRANSLATION_GATE') throw err;
            if (i < CFG.maxRetries) {
                process.stderr.write(`  ⚠ 重试 ${i + 1}/${CFG.maxRetries} (${err.message})\n`);
                await sleep(CFG.retryDelay);
            } else { throw err; }
        }
    }
}

function dataOf(res) {
    if (!res) return null;
    return (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) ? res.data : (res.list || res.totalPage ? res : null);
}

// ══════════════════════════════════════════
// 翻译缓存池（Options/Items 复用）
// ══════════════════════════════════════════

/** 从缓存池查询翻译值，未命中返回 null */
function getCachedTranslation(name, langCode) {
    if (!name || !langCode) return null;
    const key = `${langCode}:${name}`;
    if (CFG.translateCache[key]) {
        CFG.cacheHits++;
        return CFG.translateCache[key];
    }
    CFG.cacheMisses++;
    return null;
}

/** 写入缓存池 */
function setCacheTranslation(langCode, originalName, translatedName) {
    if (!langCode || !originalName || !translatedName) return;
    if (translatedName !== originalName) {
        CFG.translateCache[`${langCode}:${originalName}`] = translatedName;
    }
}

/** 从分片数据预填缓存池 */
function prefillCacheFromChunks(chunkDir) {
    const files = fs.readdirSync(chunkDir).filter(f => f.startsWith('chunk-') && f.endsWith('.json')).sort();
    let optCnt = 0, itemCnt = 0;

    for (const f of files) {
        const chunk = JSON.parse(fs.readFileSync(path.join(chunkDir, f), 'utf8'));
        const codes = chunk.lang_codes || [];
        for (const p of chunk.products || []) {
            if (!p.translated) continue;
            if (p.translated.options) {
                for (const lc of codes) {
                    const tr = p.translated.options[lc];
                    if (!tr) continue;
                    for (const [k, v] of Object.entries(tr)) {
                        if (v && v !== k) {
                            const key = `${lc}:${k}`;
                            if (!CFG.translateCache[key]) { CFG.translateCache[key] = v; optCnt++; }
                        }
                    }
                }
            }
            if (p.translated.items) {
                for (const lc of codes) {
                    const tr = p.translated.items[lc];
                    if (!tr) continue;
                    for (const [k, v] of Object.entries(tr)) {
                        if (v && v !== k) {
                            const key = `${lc}:${k}`;
                            if (!CFG.translateCache[key]) { CFG.translateCache[key] = v; itemCnt++; }
                        }
                    }
                }
            }
        }
    }
    console.log(`[缓存] 预填: ${optCnt} option + ${itemCnt} item | 池 ${Object.keys(CFG.translateCache).length} 条`);
}

// ══════════════════════════════════════════
// 模式 A: collect — 收集商品清单
// ══════════════════════════════════════════

async function collectProducts(opts) {
    if (opts.productIds) return opts.productIds.map(id => ({ product_id: id, title: `#${id}` }));

    const items = [];
    let pageNum = 1;

    while (true) {
        const q = new URLSearchParams({ pageNum: String(pageNum), pageSize: String(CFG.collectPageSize) });
        if (opts.collectionId) q.set('collection_ids', String(opts.collectionId));
        if (opts.productTag) q.set('tags', opts.productTag);
        const res = await api('GET', `/api/skill/product/list?${q.toString()}`);
        const d = dataOf(res);
        if (!d || !d.list || d.list.length === 0) break;
        for (const p of d.list) {
            const id = p.product_id || p.id;
            if (id) items.push({ product_id: id, title: p.title || '', handle: p.handle || '' });
        }
        if (pageNum >= (d.totalPage || 1)) break;
        pageNum++;
    }
    return items;
}

async function collectMode(opts) {
    console.log('═'.repeat(50));
    console.log('商品批量翻译 — 阶段1: 收集商品清单');
    console.log('═'.repeat(50));

    const products = await collectProducts(opts);
    console.log(`[收集] 共 ${products.length} 个商品`);
    if (products.length === 0) { console.error('错误: 未找到商品'); process.exit(1); }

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

    const file = path.join(TEMP_ROOT, 'translate-manifest.json');
    const manifest = {
        generated_at: new Date().toISOString(),
        scope: opts.productIds ? 'ids' : (opts.collectionId ? 'collection' : (opts.productTag ? 'tag' : 'all')),
        scope_value: opts.productIds || opts.collectionId || opts.productTag || null,
        lang_codes: langCodes, force: opts.force,
        concurrency: opts.concurrency || CFG.concurrency,
        stats: { total: products.length }, products,
    };
    fs.writeFileSync(file, JSON.stringify(manifest, null, 2), 'utf8');

    console.log(`\n📋 翻译任务确认`);
    console.log(`  商品: ${products.length} 个 | 语言: ${langCodes.length} 种`);
    console.log(`  并发: ${manifest.concurrency} | 强制: ${opts.force}`);
    console.log(`\n清单文件: ${file}`);
    return { products: products.length, lang_codes: langCodes, file };
}

// ══════════════════════════════════════════
// 模式 B: fill — 填充翻译数据
// ══════════════════════════════════════════

async function fillMode(manifestFile, resumeOffset) {
    const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    const products = manifest.products || [];
    const langCodes = manifest.lang_codes || [];
    const force = manifest.force || false;
    const concurrency = manifest.concurrency || CFG.concurrency;

    if (products.length === 0) { console.error('错误: 清单中没有商品'); return; }

    const chunkDir = path.join(TEMP_ROOT, 'translate-chunks');
    if (!fs.existsSync(chunkDir)) fs.mkdirSync(chunkDir, { recursive: true });

    const existingChunks = fs.readdirSync(chunkDir)
        .filter(f => f.startsWith('chunk-') && f.endsWith('.json')).sort();
    const alreadyDone = existingChunks.reduce((sum, f) => sum + (JSON.parse(fs.readFileSync(path.join(chunkDir, f), 'utf8')).products || []).length, 0);
    let startIdx = resumeOffset != null ? resumeOffset : alreadyDone;

    if (startIdx >= products.length) { console.log(`✅ 所有 ${products.length} 个商品已处理完成。`); return; }

    console.log('═'.repeat(50));
    console.log(`填充翻译数据（${startIdx + 1}-${Math.min(startIdx + 20, products.length)}/${products.length}）`);
    console.log('═'.repeat(50));

    const CHUNK_SIZE = 20;
    const batch = products.slice(startIdx, Math.min(startIdx + CHUNK_SIZE, products.length));
    const enrichedProducts = [];
    const errors = [];

    for (const item of batch) {
        const pid = item.product_id;
        process.stdout.write(`  [${enrichedProducts.length + 1}/${batch.length}] 商品 ${pid} — ${(item.title || '').slice(0, 40)} ... `);

        try {
            const res = await api('GET', `/api/skill/addons-language/get-product-translate?product_id=${pid}`);
            const d = dataOf(res);
            if (!d) { console.log('❌ 无数据'); errors.push(pid); continue; }

            const productData = d.product_data || {};
            const productTranslate = d.product_translate || [];
            const optionsData = d.product_options_data;
            const optionsTranslate = d.product_options_translate || {};
            const itemsData = d.product_option_items_data;
            const itemsTranslate = d.product_option_items_translate || {};
            const hasOptions = Array.isArray(optionsData) && optionsData.length > 0;
            const hasItems = Array.isArray(itemsData) && itemsData.length > 0;

            const entry = {
                product_id: pid, title: productData.title || item.title || '',
                has_options: hasOptions, has_items: hasItems,
                data: {
                    product_data: productData,
                    product_translate: productTranslate,
                    options_data: Array.isArray(optionsData) ? optionsData : [],
                    items_data: Array.isArray(itemsData) ? itemsData : [],
                },
                needed: { main: {}, options: {}, items: {} },
                translated: null,
            };

            let fieldCount = 0;
            for (const lc of langCodes) {
                const existing = productTranslate.find(pt => pt.lang_code === lc) || {};

                const mainFf = {};
                for (const f of ['title', 'sub_title', 'body_html', 'meta_title', 'meta_keywords', 'meta_description', 'feed_title', 'feed_description']) {
                    const v = existing[f];
                    if ((force || v == null || v === '') && productData[f] != null && productData[f] !== '') mainFf[f] = productData[f];
                }
                if (Object.keys(mainFf).length > 0) { entry.needed.main[lc] = mainFf; fieldCount += Object.keys(mainFf).length; }

                if (hasOptions) {
                    const et = (optionsTranslate[lc] && optionsTranslate[lc].translate) || {};
                    const ff = {};
                    for (const opt of optionsData) { if (force || !et[opt] || et[opt] === '') ff[opt] = opt; }
                    if (Object.keys(ff).length > 0) { entry.needed.options[lc] = ff; fieldCount += Object.keys(ff).length; }
                }

                if (hasItems) {
                    const et = (itemsTranslate[lc] && itemsTranslate[lc].translate) || {};
                    const ff = {};
                    for (const item of itemsData) { if (force || !et[item] || et[item] === '') ff[item] = item; }
                    if (Object.keys(ff).length > 0) { entry.needed.items[lc] = ff; fieldCount += Object.keys(ff).length; }
                }
            }

            entry.has_need = fieldCount > 0;
            entry.fields = fieldCount;
            enrichedProducts.push(entry);
            console.log(entry.has_need ? `✓ ${fieldCount} 字段待翻译` : '— 无需翻译');
        } catch (err) {
            console.log(`❌ ${err.message}`);
            errors.push(pid);
        }
    }

    const chunkIdx = Math.floor(startIdx / CHUNK_SIZE);
    const chunkFile = path.join(chunkDir, `chunk-${String(chunkIdx).padStart(5, '0')}.json`);
    const chunkData = {
        _translation_provenance: null, _translation_invariants: {},
        generated_at: new Date().toISOString(), chunk_index: chunkIdx,
        range: [startIdx, startIdx + batch.length], lang_codes: langCodes,
        force, concurrency, products: enrichedProducts,
    };
    fs.writeFileSync(chunkFile, JSON.stringify(chunkData, null, 2), 'utf8');

    const totalFields = enrichedProducts.reduce((s, p) => s + (p.fields || 0), 0);
    const totalDone = alreadyDone + enrichedProducts.length;
    console.log(`\n[分片] ${chunkFile}`);
    console.log(`[进度] ${totalDone}/${products.length} | 本批: ${enrichedProducts.length} 商品 (${totalFields} 字段) | ${errors.length} 失败`);

    if (totalDone < products.length) {
        console.log(`\n继续: node scripts/language/translate-product.js --fill ${manifestFile} --resume ${totalDone}`);
    } else {
        console.log(`\n✅ 全部获取完成。翻译后执行 --apply-all ${chunkDir}`);
    }
    return { chunks: Math.ceil(products.length / CHUNK_SIZE), products: products.length, processed: totalDone };
}

// ══════════════════════════════════════════
// 工具
// ══════════════════════════════════════════

function isBodyUntranslated(translatedHtml, srcHtml) {
    if (!translatedHtml || translatedHtml === srcHtml) return true;
    const strip = h => (h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    return strip(translatedHtml) === strip(srcHtml);
}

// ══════════════════════════════════════════
// 模式 C: apply — 保存翻译
// 架构：商品内部串行（body→options→items→save）
//       商品之间并发（每批 concurrency 个）
//       Options/Items 走缓存池
// ══════════════════════════════════════════

async function saveOneProduct(task, langCodes) {
    const warnings = [], details = [], errors = [];
    const pid = task.product_id;

    // 1. 主体翻译（save-product-translate，带 product_id，无覆盖风险）
    try {
        if (task.translated && task.translated.main) {
            const arr = [];
            for (const lc of langCodes) {
                if (!task.translated.main[lc]) continue;
                const tr = {
                    lang_code: lc, title: '', sub_title: '', body_html: '',
                    meta_title: '', meta_keywords: '', meta_description: '',
                    feed_title: '', feed_description: ''
                };
                const src = task.data.product_data || {};
                const existing = ((task.data.product_translate || []).find(item => item.lang_code === lc)) || {};
                const needed = (task.needed && task.needed.main && task.needed.main[lc]) || {};
                for (const f of Object.keys(tr)) {
                    if (f === 'lang_code') continue;
                    if (Object.prototype.hasOwnProperty.call(needed, f)) tr[f] = task.translated.main[lc][f];
                    else tr[f] = existing[f] == null ? '' : existing[f];
                }
                if (tr.body_html && isBodyUntranslated(tr.body_html, src.body_html || '')) {
                    warnings.push(lc + ':body_html 未翻译');
                }
                arr.push(tr);
            }
            if (arr.length > 0) {
                await api('POST', '/api/skill/addons-language/save-product-translate', {
                    product_id: String(pid), product_translate: arr
                }, { translationArtifact: task });
                details.push('主体(' + arr.length + '语)');
            }
        }
    } catch (err) { errors.push('主体:' + err.message); }

    // 2. Options（走缓存池）
    try {
        if (task.has_options && task.translated && task.translated.options) {
            const vo = {};
            for (const lc of langCodes) {
                if (!task.translated.options[lc]) continue;
                const effective = {};
                for (const [k, v] of Object.entries(task.translated.options[lc])) {
                    const finalVal = v;
                    if (finalVal) { effective[k] = finalVal; setCacheTranslation(lc, k, finalVal); }
                }
                if (Object.keys(effective).length > 0) vo[lc] = { lang_code: lc, translate: effective };
                else warnings.push(lc + ':options 未翻译');
            }
            if (Object.keys(vo).length > 0) {
                await api('POST', '/api/skill/addons-language/save-option-translate', { variant_option_langs: vo }, { translationArtifact: task });
                const cnt = Object.values(vo).reduce((s, v) => s + Object.keys(v.translate).length, 0);
                details.push('Option(' + cnt + '个)');
            }
        }
    } catch (err) { errors.push('Option:' + err.message); }

    // 3. Items（走缓存池）
    try {
        if (task.has_items && task.translated && task.translated.items) {
            const il = {};
            for (const lc of langCodes) {
                if (!task.translated.items[lc]) continue;
                const effective = {};
                for (const [k, v] of Object.entries(task.translated.items[lc])) {
                    const finalVal = v;
                    if (finalVal !== '') { effective[k] = finalVal; setCacheTranslation(lc, k, finalVal); }
                }
                if (Object.keys(effective).length > 0) il[lc] = { lang_code: lc, translate: effective };
                else warnings.push(lc + ':items 未翻译');
            }
            if (Object.keys(il).length > 0) {
                await api('POST', '/api/skill/addons-language/save-option-item-translate', { product_option_items_translate: il }, { translationArtifact: task });
                const cnt = Object.values(il).reduce((s, v) => s + Object.keys(v.translate).length, 0);
                details.push('Item(' + cnt + '个)');
            }
        }
    } catch (err) { errors.push('Item:' + err.message); }

    if (warnings.length > 0 && warnings.length <= 3) details.push('\u26a0' + warnings.join(','));
    else if (warnings.length > 3) details.push('\u26a0 ' + warnings.length + ' 个翻译缺失');

    if (errors.length > 0) {
        return details.length > 0
            ? { ok: true, product_id: pid, details, partial: true, errors }
            : { ok: false, product_id: pid, error: errors.join('; ') };
    }
    return { ok: true, product_id: pid, details };
}

async function runApply(sourcePath, concurrency) {
    const stat = fs.statSync(sourcePath);
    const isDir = stat.isDirectory();
    let allTasks = [], langCodes = [];

    if (isDir) {
        const files = fs.readdirSync(sourcePath).filter(f => f.startsWith('chunk-') && f.endsWith('.json')).sort();
        if (files.length === 0) { console.error('错误: 目录中没有分片文件'); return { fail: 1 }; }
        console.log(`[apply-all] ${files.length} 个分片\n`);
        for (const f of files) {
            const chunk = JSON.parse(fs.readFileSync(path.join(sourcePath, f), 'utf8'));
            langCodes = chunk.lang_codes || langCodes;
            const pending = (chunk.products || []).filter(t => t.has_need);
            if (pending.length > 0) assertAiTranslationArtifact(chunk, chunk.lang_codes || [], f);
            for (const task of pending) {
                assertTaskTranslations(task, chunk.lang_codes || [], `商品 ${task.product_id}`);
                task._translation_provenance = chunk._translation_provenance;
                allTasks.push(task);
            }
        }
    } else {
        const data = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
        langCodes = data.lang_codes || [];
        allTasks = (data.tasks || data.products || []).filter(t => t.has_need);
        if (allTasks.length > 0) assertAiTranslationArtifact(data, langCodes, path.basename(sourcePath));
        for (const task of allTasks) {
            assertTaskTranslations(task, langCodes, `商品 ${task.product_id}`);
            task._translation_provenance = data._translation_provenance;
        }
    }

    const bSize = concurrency || CFG.concurrency;
    const todoTasks = allTasks;
    if (todoTasks.length === 0) {
        // 重读原始数据检查是否有未翻译的
        let untranslated = 0;
        if (isDir) {
            for (const f of fs.readdirSync(sourcePath).filter(x => x.startsWith('chunk-')).sort())
                untranslated += (JSON.parse(fs.readFileSync(path.join(sourcePath, f), 'utf8')).products || []).filter(t => t.has_need && !t.translated).length;
        } else {
            const d = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
            untranslated = (d.tasks || d.products || []).filter(t => t.has_need && !t.translated).length;
        }
        if (untranslated > 0) {
            console.log(`❌ ${untranslated} 个商品缺少 translated。请先翻译。`);
            return { stage: 'apply_error', untranslated };
        }
        console.log('没有待处理的翻译任务。');
        return { stage: 'apply_done', total: 0, success: 0, fail: 0 };
    }

    // 按并发数分批，同批商品间并发执行
    const batches = [];
    for (let i = 0; i < todoTasks.length; i += bSize) batches.push(todoTasks.slice(i, i + bSize));

    let totalSuccess = 0, totalFail = 0;
    const failureDetails = [];

    console.log(`[保存] ${todoTasks.length} 个商品，并发 ${bSize}，共 ${batches.length} 批\n`);

    for (let bi = 0; bi < batches.length; bi++) {
        const batch = batches[bi];
        const results = await Promise.all(batch.map(task => {
            try { return saveOneProduct(task, langCodes); }
            catch (err) { return { ok: false, product_id: task.product_id, error: err.message }; }
        }));

        let batchOk = 0, batchFail = 0;
        for (const r of results) {
            if (r.ok) {
                batchOk++;
                if (r.partial) console.log(`  ~ ${r.product_id}: ${(r.details || []).join(', ')} (部分失败)`);
            } else {
                batchFail++;
                failureDetails.push(r);
                console.log(`  ✗ ${r.product_id}: ${r.error}`);
            }
        }
        totalSuccess += batchOk;
        totalFail += batchFail;
        const done = Math.min((bi + 1) * bSize, todoTasks.length);
        console.log(`[进度] ${done}/${todoTasks.length} | ✓${batchOk} ✗${batchFail} | 累计 ✓${totalSuccess} ✗${totalFail}`);
        if (bi + 1 < batches.length) await sleep(300);
    }

    console.log(`\n[缓存] 命中 ${CFG.cacheHits} | 未命中 ${CFG.cacheMisses} | 池 ${Object.keys(CFG.translateCache).length} 条`);
    if (failureDetails.length > 0) {
        console.log(`\n失败明细:`);
        failureDetails.forEach(f => console.log(`  ${f.product_id}: ${f.error}`));
    }

    console.log(`\n${'═'.repeat(50)}`);
    if (totalFail === 0) console.log(`✅ 全部完成！${totalSuccess}/${todoTasks.length} 商品成功`);
    else if (totalSuccess > 0) console.log(`⚠️ 部分完成：${totalSuccess} 成功 ${totalFail} 失败`);
    else console.log(`❌ 全部失败：${totalFail}/${todoTasks.length}`);
    console.log('═'.repeat(50));

    return { stage: 'apply_done', total: todoTasks.length, success: totalSuccess, fail: totalFail, lang_codes: langCodes };
}

// ══════════════════════════════════════════
// 主入口
// ══════════════════════════════════════════

(async () => {
    const args = process.argv.slice(2);
    const opts = {
        productIds: null, collectionId: null, productTag: null,
        langCodes: [], force: false, concurrency: CFG.concurrency,
        mode: null, manifestFile: null, applyFile: null, applyDir: null, resume: 0,
    };

    for (let i = 0; i < args.length; i++) {
        const a = args[i];
        const next = () => args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : null;
        switch (a) {
            case '--product-ids': opts.productIds = (next() || '').split(',').map(s => parseInt(s.trim(), 10)).filter(n => n > 0); break;
            case '--collection-id': opts.collectionId = parseInt(next(), 10); break;
            case '--product-tag': opts.productTag = next() || ''; break;
            case '--lang-codes': opts.langCodes = (next() || '').split(',').map(s => s.trim()).filter(Boolean); break;
            case '--force': opts.force = true; break;
            case '--concurrency': const v = parseInt(next(), 10); if (v > 0) { opts.concurrency = v; CFG.concurrency = v; } break;
            case '--resume': opts.resume = parseInt(next(), 10) || 0; break;
            case '--collect':
            case '--fill':
            case '--apply':
            case '--apply-all':
                opts.mode = a.replace(/^--/, '');
                const val = next();
                if (opts.mode === 'apply-all') opts.applyDir = val;
                else if (opts.mode === 'apply') opts.applyFile = val;
                else if (opts.mode === 'fill') opts.manifestFile = val;
                else if (opts.mode === 'collect') opts.manifestFile = val;
                break;
            default:
                if (!a.startsWith('--') && !opts.mode && ['collect', 'fill', 'apply', 'apply-all'].includes(a)) {
                    opts.mode = a;
                    const v2 = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : null;
                    if (opts.mode === 'apply-all') opts.applyDir = v2;
                    else if (opts.mode === 'apply') opts.applyFile = v2;
                    else if (opts.mode === 'fill') opts.manifestFile = v2;
                    else if (opts.mode === 'collect') opts.manifestFile = v2;
                }
        }
    }

    if (!opts.mode) {
        opts.mode = opts.applyFile ? 'apply' : opts.applyDir ? 'apply-all' : 'collect';
    }

    // 路由到对应模式
    if (opts.mode === 'collect') {
        await collectMode(opts);
    } else if (opts.mode === 'fill') {
        if (!opts.manifestFile && args[1]) opts.manifestFile = args[1];
        const file = opts.manifestFile ? require('../base/runtime-context').resolveRuntimePath(opts.manifestFile) : require('../base/runtime-context').tempPath('translate-manifest.json');
        if (!fs.existsSync(file)) { console.error('错误: 清单文件不存在: ' + file); process.exit(1); }
        await fillMode(file, opts.resume);
    } else if (opts.mode === 'apply' || opts.mode === 'apply-all') {
        const target = opts.applyDir || opts.applyFile;
        if (!target) { console.error('错误: 未指定文件或目录路径'); process.exit(1); }
        const p = path.resolve(target);
        if (!fs.existsSync(p)) { console.error('错误: 路径不存在: ' + p); process.exit(1); }
        const result = await runApply(p, opts.concurrency);
        console.log('\n[摘要] ' + JSON.stringify(result));
        process.exit(result.fail > 0 ? 1 : 0);
    }

    process.exit(0);
})();
