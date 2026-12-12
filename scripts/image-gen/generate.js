/**
 * WaiMaoYa AI 图片生成 — CLI 入口
 *
 * 用法（单张）:
 *   node scripts/image-gen/generate.js "提示词" --width=1400 --height=900 --type=banner
 *   node scripts/image-gen/generate.js "提示词" --size=1200x800 --out=output.webp
 *
 * 用法（批量，yunwu 同步 provider：分批提交 6 张/批并发生成）:
 *   node scripts/image-gen/generate.js --batch batch.json
 *   batch.json 格式: [{ "prompt":"...", "width":1400, "height":900, "type":"banner", "out":"a.webp" }, ...]
 *
 * 输出始终 webp 格式。
 * prompt 增强逻辑在 prompt-enhancer.js 中（业务层，可独立修改）。
 */

const fs = require('fs');
const path = require('path');
const { genImage, genImageBatch, genImageBatchStaggered, checkConfigReady, detectProvider } = require('./image-client');
const { enhancePrompt } = require('./prompt-enhancer');

function parseArgs(argv) {
  const args = { prompt: '', type: 'general', width: 0, height: 0, quality: 80, out: '', batch: '', provider: '' };
  for (const a of argv) {
    if (a === '--staggered') args.staggered = true;
    else if (a.startsWith('--max-concurrent=')) args.maxConcurrent = parseInt(a.split('=')[1]);
    else if (a.startsWith('--type=')) args.type = a.split('=')[1];
    else if (a.startsWith('--width=') || a.startsWith('--w=')) args.width = parseInt(a.split('=')[1]);
    else if (a.startsWith('--height=') || a.startsWith('--h=')) args.height = parseInt(a.split('=')[1]);
    else if (a.startsWith('--size=')) {
      const m = a.split('=')[1].match(/(\d+)[xX×](\d+)/);
      if (m) { args.width = parseInt(m[1]); args.height = parseInt(m[2]); }
    }
    else if (a.startsWith('--quality=')) args.quality = parseInt(a.split('=')[1]);
    else if (a.startsWith('--out=')) args.out = a.split('=')[1];
    else if (a.startsWith('--batch=')) args.batch = a.split('=')[1];
    else if (a.startsWith('--provider=')) args.provider = a.split('=')[1];
    else if (!a.startsWith('--')) args.prompt += (args.prompt ? ' ' : '') + a;
  }
  return args;
}

function printHelp() {
  console.log('单张: node scripts/image-gen/generate.js "提示词" --width=W --height=H [--provider=<provider>] [--type=banner|ad|product|carousel] [--out=]');
  console.log('批量: node scripts/image-gen/generate.js --batch=batch.json [--provider=<provider>] [--staggered]');
  console.log('  --staggered  一次性并发所有图片（推荐>12张时使用，速度3-4x）');
  console.log('常用尺寸: 1400x900(走马灯) 1200x800(广告) 1920x1080(全宽) 1080x1080(社交) 1000x1000(主图)');
}

(async () => {
  const args = parseArgs(process.argv.slice(2));

  const check = checkConfigReady(args.provider ? { provider: args.provider } : {});
  if (!check.ok) {
    console.log(`❌ 图片 AI ${check.reason}`);
    console.log('设置: node scripts/image-gen/config.js setkey <key> [provider]');
    console.log('查看: node scripts/image-gen/config.js');
    process.exit(1);
  }

  const cfg = check.config;
  if (cfg.native) {
    const task = args.batch
      ? { kind: 'batch', batchFile: path.resolve(args.batch), quality: args.quality }
      : {
          kind: 'single',
          prompt: args.prompt,
          type: args.type,
          width: args.width,
          height: args.height,
          quality: args.quality,
          out: args.out ? path.resolve(args.out) : undefined,
        };
    console.log(JSON.stringify({
      status: 'delegated',
      mode: 'native',
      provider: 'native-model',
      nativeSource: cfg.nativeSource,
      tasks: [task],
      message: '请由当前宿主模型执行原生图片生成；未调用外部 Provider。',
    }, null, 2));
    process.exit(0);
  }
  const prov = detectProvider(cfg);

  // === 批量模式 ===
  if (args.batch) {
    if (!fs.existsSync(args.batch)) {
      console.log('❌ 批量文件不存在:', args.batch);
      process.exit(1);
    }
    const jobList = JSON.parse(fs.readFileSync(args.batch, 'utf8'));
    if (!Array.isArray(jobList) || !jobList.length) {
      console.log('❌ 批量文件为空或格式错误');
      process.exit(1);
    }

    console.log(`🎨 模型: ${cfg.model} | 批量: ${jobList.length} 张`);
    const asyncTag = prov.name === 'duomiapi' ? '   🔄 先提交全部 → 统一轮询 → 批量下载' : '';
    console.log(`   Provider: ${prov.label}${asyncTag}`);

    // Page DIY prompts are fully-formed already; skip type injection to avoid pollution
    const jobType = args.type || (jobList.some(j => j._meta) ? 'page-diy' : 'product');
    const jobs = jobList.map(j => ({
      prompt: enhancePrompt(j.prompt, j.type || jobType, prov.name),
      width: j.width, height: j.height,
      quality: j.quality || args.quality,
      out: j.out || undefined,
    }));

    const batchOpts = { quality: args.quality };
    if (args.provider) batchOpts.provider = args.provider;
    if (args.maxConcurrent) batchOpts.maxConcurrent = args.maxConcurrent;

    const startTime = Date.now();
    console.log('⏳ 批量生成中...');

    try {
      const batchFn = args.staggered ? genImageBatchStaggered : genImageBatch;
      const results = await batchFn(jobs, batchOpts);
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

      console.log(`\n======== 批量结果 (${elapsed}s) ========`);
      let success = 0, fail = 0;
      results.forEach((r, i) => {
        if (r.path) {
          success++;
          const stat = fs.statSync(r.path);
          const label = (r.job && r.job.out) || path.basename(r.path);
          console.log(`  ✅ [${i + 1}] ${label}  |  ${(stat.size / 1024).toFixed(1)}KB`);
        } else {
          fail++;
          console.log(`  ❌ [${i + 1}] ${r.error}`);
        }
      });
      console.log(`成功: ${success} | 失败: ${fail} | 总耗时: ${elapsed}s`);

      const jsonResult = JSON.stringify({
        success: true, total: results.length, succeeded: success, failed: fail,
        results: results.map(r => ({ path: r.path, error: r.error })),
        elapsed: elapsed + 's',
      });
      console.log('   ' + jsonResult);
    } catch (e) {
      console.error('❌', e.message);
      process.exit(1);
    }
    return;
  }

  // === 单张模式 ===
  if (!args.prompt) { console.log('❌ 缺少提示词'); printHelp(); process.exit(1); }
  if (!args.width || !args.height) { console.log('❌ 缺少尺寸'); printHelp(); process.exit(1); }

  console.log(`🎨 模型: ${cfg.model} | 目标: ${args.width}×${args.height} | 类型: ${args.type}`);
  console.log(`   Provider: ${prov.label}`);
  if (prov.name === 'yunwu') console.log('   ⚡ 同步并发模式（start 独立窗口）');

  const finalPrompt = enhancePrompt(args.prompt, args.type, prov.name);
  console.log(`📝 原文: ${args.prompt.substring(0, 80)}`);
  console.log(`✨ 增强: ${finalPrompt.substring(0, 120)}...`);

  const startTime = Date.now();
  console.log('⏳ 生成中...');

  try {
    const outPath = await genImage({
      prompt: finalPrompt,
      width: args.width,
      height: args.height,
      out: args.out || undefined,
      quality: args.quality,
      provider: args.provider || undefined,
    });

    const stat = fs.statSync(outPath);
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    console.log(`\n✅ 完成 (${elapsed}s)`);
    console.log(`📁 ${outPath}  |  ${args.width}×${args.height}  |  ${(stat.size / 1024).toFixed(1)} KB webp`);
    console.log('⚠️  图片用途：跨境独立站电商系统');

    const jsonResult = JSON.stringify({
      success: true, path: outPath, size: stat.size,
      width: args.width, height: args.height, format: 'webp', elapsed: elapsed + 's',
    });
    if (!process.stdout.isTTY) console.log(jsonResult);
    else console.log('   ' + jsonResult);
  } catch (e) {
    console.error('❌', e.message);
    process.exit(1);
  }
})();
