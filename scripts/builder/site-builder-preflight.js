'use strict';
// Read-only routing and derived stage status. Task evidence is the sole completion source.
const fs = require('fs');
const path = require('path');

const SKILL_ROOT = path.resolve(__dirname, '..', '..');
const runtime = require('../base/runtime-context');
let SB; // initialized only after dry-run routing
const W = require('./workflow-state');

function getArg(args, name, def) {
  const a = args.find((x) => x.startsWith('--' + name + '='));
  return a ? a.split('=').slice(1).join('=') : def;
}

function exists(p) { try { return fs.existsSync(p); } catch (_) { return false; } }
function read(p) { try { return fs.readFileSync(p, 'utf8'); } catch (_) { return ''; } }

// 阶段 → 必读 lessons 章节 + 校验脚本
const STAGE_GUIDE = {
  '0': { entry: 'docs/workflows/site-builder/index.md §4 + confirmation-stages.md + data-collection.md Step0', rules: 'site-builder/rules.md §阶段0-0.5（#72/#75/#92/#94/#97）', lesson: 'lessons.md §1 建站启动', keypoints: '环境检查（商品数/多语言/云存储）与全自动触发短语；仅显式新任务才归档旧上下文；confirmation-stages 模式选择；店铺类型识别（B2C=下单转化 / B2B=询盘转化）与 plan.md 定位声明', checks: ['workflow-runner.js', 'collect-site-data.js'] },
  '1': { entry: 'docs/workflows/site-builder/data-collection.md', rules: 'site-builder/rules.md §阶段1-2（#81/#92/#97）', lesson: 'lessons.md §2 数据采集与基线', keypoints: 'data-collection 产物与门禁（商品数≥1、site-data.json）', checks: ['collect-site-data.js', 'check-image-source.js'] },
  '2': { entry: 'docs/workflows/site-builder/domain-collection.md + research.md', rules: 'site-builder/rules.md §阶段1-2（#81/#97）', lesson: 'lessons.md §3 专辑与归类', keypoints: 'domain-collection 1.5→1.7→1.8 采集链路与门禁；research 行业搜索（研究先行 #97）', checks: ['site-probe.js', 'collect-site-images.js', 'check-research-ready.js'] },
  '2b': { entry: 'docs/workflows/site-builder/stage-dependencies.md + attribute-filter.md', rules: 'site-builder/rules.md §阶段2b（#91/#95/#96/#101）', lesson: 'lessons.md §4 属性过滤体系', keypoints: '方案确认后准备属性数据：大类/总表/真实tag及prodattr关联/翻译；本阶段不读取或创建主题模板', checks: ['check-attribute-policy.js', 'check-product-coverage.js', 'build-attribute-master.js', 'verify-master-values.js', 'merge-attribute-masters.js', 'build-tag-plan.js', 'apply-product-attributes.js', 'check-translations.js'], checkCommands: ['node scripts/theme/check-attribute-policy.js --scope=data'], requiresTheme: false },
  '3': { entry: 'docs/workflows/site-builder/framework.md + custom-pages.md + buyer-questions.md + human-centered-geo-writing.md + gmc-readiness.md + page-plan-contract.md + detailed-confirmation.md + prompts/site-builder-confirm.md + style-collection.md + content-strategy.md + content-language.md + visual-pages.md', rules: 'site-builder/rules.md §阶段3-4（#82/#93/#100/#122）', lesson: 'lessons.md §5 内容生成-自定义页面（方案预览阶段规划）', keypoints: 'detailed-confirmation 完整报告：数据/研究、全部专辑与菜单、页面正文和首页模块、真实模板预览及需改能力、图片/联系/SEO-GEO、实际变更与验收、决策范围；问题池只作覆盖研究，逐页先定 reader_goal/voice_brief/content_flow。不能以精简卡替代。仅选模板不确认风格或整站执行；已授权事项不重问。framework 方案预览；style-collection 配色视觉；content-strategy B2C/B2B 内容策略', checks: ['check-page-plan.js', 'count-words.js', 'check-image-source.js'], checkCommands: ['node scripts/builder/check-page-plan.js --phase=plan'] },
  '4': { entry: 'docs/workflows/site-builder/stage-dependencies.md + execute.md + custom-pages.md + buyer-questions.md + human-centered-geo-writing.md + page-plan-contract.md + blog-content.md + content-language.md + visual-pages.md', rules: 'site-builder/rules.md §阶段3-4（#86/#93/#100/#122）', lesson: 'lessons.md §4-5（属性数据+内容生成）', keypoints: '实际数据对象/商品关联/正文与meta/导航目标回读；按真人采购路径写正文，再反向核对问题覆盖；DIY新页保存完整草稿与stage5依赖；数据门禁成功不是publish-ready', checks: ['check-stage-data.js', 'check-attribute-policy.js', 'check-product-coverage.js', 'validate-links.js', 'check-translations.js'], checkCommands: ['node scripts/builder/check-stage-data.js', 'node scripts/theme/check-attribute-policy.js --scope=data'], requiresTheme: false, deferredChecks: ['check-menu-binding.js', 'check-content-strategy.js', 'check-collection-layout.js', 'check-attribute-policy.js (full)', 'check-image-spec.js', 'qa-rendered-visual.js', 'generate-llms-txt.js'] },
  '5': { entry: 'docs/workflows/site-builder/stage-dependencies.md + decorate.md + custom-pages.md + buyer-questions.md + human-centered-geo-writing.md + visual-pages.md + content-language.md + docs/theme/rules.md', rules: 'site-builder/rules.md §阶段5（#30/#44/#76/#83/#84/#85/#87/#88/#89/#90/#98/#101/#122）', lesson: 'lessons.md §6 装修', keypoints: 'decorate 创建新模版/装修流程/校验清单；自定义页检查标题密度、真人阅读节奏与问答堆叠；theme rules #85 专辑布局统一+横幅三件套、#88 图片规格、#89 间距、#90 footer、#98 稳定性、#101 布局同步；全自动→默认模式（#104）', checks: ['check-menu-binding.js', 'check-content-strategy.js', 'check-attribute-policy.js', 'normalize-section-padding.js', 'theme-spacing-check.js', 'qa-rendered-visual.js', 'check-collection-layout.js', 'check-image-spec.js', 'check-section-schema.js', 'check-home-selectors.js', 'check-image-source.js', 'check-image-variety.js'] },
  '6': { entry: 'docs/workflows/site-builder/acceptance.md + gmc-readiness.md + page-plan-contract.md + human-centered-geo-writing.md + content-language.md + visual-pages.md', rules: 'site-builder/rules.md §阶段6（#83/#101/#102/#122）', lesson: 'lessons.md §7 验收与发布', keypoints: 'acceptance 验收项清单（链接/SEO/robots-sitemap/运营就绪/前台走查/发布+双缓存刷新）；逐页真人采购走读和 GEO/语言五项审核；check-collection-layout 与 template_type 验收', checks: ['check-attribute-policy.js', 'validate-links.js', 'check-menu-binding.js', 'check-content-strategy.js', 'check-translations.js', 'selfcheck.js', 'check-collection-layout.js', 'check-image-spec.js', 'check-home-selectors.js', 'check-image-source.js', 'check-image-variety.js'] },
};

const REQUIRED_STAGES = W.STAGES;
function readStageState() {
  const context = W.readJson(path.join(SB, 'build-context.json'));
  const state = W.readJson(path.join(SB, 'task-state.json'));
  const tasks = W.readJson(path.join(__dirname, 'build-tasks.json')).tasks;
  W.reconcileState(state, tasks, context, SB, state.task_args || context.task_args || {});
  return { stages: W.stageView(state, tasks) };
}
async function main() {
  const args = process.argv.slice(2);
  const stage = getArg(args, 'stage', '');
  const dry = args.includes('--dry-run');
  const markRaw = getArg(args, 'mark', '');
  if (stage && !STAGE_GUIDE[stage]) throw Error('Unknown stage: ' + stage);
  if (dry) {
    console.log(JSON.stringify({ dryRun: true, stage: stage || 'start', guide: STAGE_GUIDE[stage] || STAGE_GUIDE['0'], checksAreReferenceOnly: true, note: 'Routing only; no state/config/cache changes.' }, null, 2));
    return;
  }
  SB = runtime.tempPath('site-builder');
  if (markRaw || args.includes('--check-gates')) {
    const st = readStageState();
    const target = markRaw ? [markRaw.trim().split(/\s+/)[0]] : REQUIRED_STAGES;
    if (target.some(x => !STAGE_GUIDE[x])) throw Error('Unknown stage');
    const missing = target.filter(x => !(st.stages[x].available || st.stages[x].done));
    console.log(JSON.stringify({ stages: st.stages, missing, note: '--mark only asserts derived task completion; it no longer writes a second stage-state.json. Complete actual tasks with runner receipts.' }, null, 2));
    process.exitCode = missing.length ? 2 : 0;
    return;
  }
  // --stage 模式：输出该阶段必读与校验清单后退出
  if (stage && STAGE_GUIDE[stage]) {
    const g = STAGE_GUIDE[stage];
    const st = stage === '0' && !exists(path.join(SB, 'task-state.json')) ? { stages: {} } : readStageState();
    const reqIdx = REQUIRED_STAGES.indexOf(stage);
    const prevDone = REQUIRED_STAGES.slice(0, reqIdx).filter((x) => st.stages && st.stages[x] && st.stages[x].done);
    const missingPrev = REQUIRED_STAGES.slice(0, reqIdx).filter((x) => !prevDone.includes(x));
    if (!dry && missingPrev.length) {
      console.error(JSON.stringify({ stage, ok: false, missingPrev, problem: '先完成前置阶段实际门禁；不修改阶段状态或缓存。' }));
      process.exit(2);
    }
    // Route inspection uses the verified build context; live language checks belong to baseline/acceptance.
    const contentLanguage = exists(path.join(SB, 'build-context.json')) ? W.readJson(path.join(SB, 'build-context.json')).language : null;
    // Preflight is read-only. Cache gate runs immediately before actual theme writes.
    const SCRIPT_DIRS = ['theme', 'builder', 'base', 'proxy'];
    const missing = g.checks.filter((c) => !SCRIPT_DIRS.some((d) => exists(path.join(SKILL_ROOT, 'scripts', d, c))));
    // v6.40，rules #104：全自动模式下装修必须锁定默认模式（阶段 3 方案预览 / 阶段 5 装修）
    let autoMode = false;
    let decorationModeLocked = false;
    if (stage === '3' || stage === '5') {
      const plan = read(path.join(SB, 'plan.md'));
      autoMode = plan.includes('确认模式=全自动');
      decorationModeLocked = plan.includes('装修模式=默认') || /装修模式=(宽松|严格)/.test(plan) && plan.includes('用户显式指定');
      if (autoMode && !decorationModeLocked) {
        console.log(JSON.stringify({ stage, mustRead: g.lesson, entry: g.entry, rules: g.rules, checks: g.checks, checkCommands: g.checkCommands || [], deferredChecks: g.deferredChecks || [], requiresTheme: g.requiresTheme, missingChecks: missing, autoMode, decorationModeLocked, keypoints: g.keypoints, problem: '记录默认装修模式，或注明用户显式指定的宽松/严格及授权出处' }, null, 2));
        process.exit(2);
      }
    }

        let imageHint = '';
    try {
      const { checkConfigReady } = require(path.join(SKILL_ROOT, 'scripts', 'image-gen', 'image-client'));
      const imageReady = checkConfigReady();
      if (imageReady.ok && imageReady.config && imageReady.config.native) {
        imageHint = '宿主模型支持原生生图，无需配置 AI 生图 API Key。';
      } else if (!imageReady.ok) {
        imageHint = '宿主模型不支持原生生图，且当前未配置可用的外部 AI 生图 Provider API Key；如需 AI 生图请先选择 Provider 并配置 key。';
      }
    } catch (_) {}
    console.log(JSON.stringify({ stage, contentLanguage, mustRead: g.lesson, entry: g.entry, rules: g.rules, checks: g.checks, checkCommands: g.checkCommands || [], deferredChecks: g.deferredChecks || [], requiresTheme: g.requiresTheme, missingChecks: missing, autoMode, decorationModeLocked, keypoints: g.keypoints, imageHint, checksAreReferenceOnly: true, taskStatus: st.stages[stage]?.tasks || [], stageState: { prevDone, missingPrev, hint: 'after finishing this stage run: preflight --mark=<stage> done' } }, null, 2));
    process.exit(missing.length ? 2 : 0);
  }

  // Startup cannot require research/site-data that this workflow has not produced yet.
  const needed = ['workflow-runner.js', 'workflow-state.js', 'collect-site-data.js', 'check-build-gates.js'];
  const missing = needed.filter(name => !exists(path.join(__dirname, name)));
  console.log(JSON.stringify({ preflight: true, ok: !missing.length, missing, next: 'Initialize build-context, complete scope-context, then collect baseline. Product/research/language gates run after their inputs exist.' }, null, 2));
  process.exitCode = missing.length ? 2 : 0;
}
if (require.main === module) main().catch(e => { console.error('FATAL: ' + e.message); process.exitCode = 1; });
module.exports = { STAGE_GUIDE };
