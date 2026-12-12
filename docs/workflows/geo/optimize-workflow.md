# 商品优化工作流（基于商品 GEO 数据，独立入口，v7.29）

> 职责：通过商品 GEO 数据优化商品的标题 / 描述 / Meta（handle 可选同步）。
> 与「GEO 数据处理工作流」职责分离：本工作流只改商品 title/body_html/meta_title/meta_keywords/meta_description（+handle），不改 GEO 数据、不调研、不生成实体 GEO。
> 铁律唯一出处：rules.md；评分细则：scoring.md；生成细则：optimize.md（本文件不重复定义规则）。

## 触发条件

- 用户命令包含「商品优化 / 基于GEO优化商品 / 商品GEO优化 / 优化商品标题描述 / 优化商品标题描述meta」等且上下文存在（或要求生成）商品 GEO 数据时唤起。
- 注意：单独说「优化商品」但未涉及 GEO → 走 site-builder 商品优化（非本工作流）。
- 本工作流可独立触发（使用本轮或用户已有的商品 GEO 数据），也可被 GEO 数据处理工作流调用（其「商品优化」步骤 = 按本文件执行）。
- 仅凭据消息（URL+Token）永不触发本工作流。

## 输入 / 输出契约（工作流间接口）

- 输入：products-array.json（或 site-data.json 商品子集）、geo-tasks.json（商品 GEO 数据；可来自 GEO 数据处理工作流产物或用户已有数据）、optimize-confirm.json（独立确认单）、category-knowledge.json（可选）。
- 输出：product-optimizations.json、product-optimization-report.json、ai-rubric-report.json、optimize-verify-report.json、回滚备份。

## 前置校验（缺 GEO 跳过）

- 启动时按确认单范围校验所选商品在 geo-tasks.json 中都有商品 GEO 数据；
- 缺失 GEO 的商品：列出并跳过（不生成、不应用），提示用户先跑「GEO 数据处理工作流」补齐。

## 步骤链

1. 数据校验：读取输入契约文件；校验商品 GEO 覆盖范围（缺失 → 跳过并列出）；可选快照（geo-backup.js --snapshot）。
2. 独立确认单：`node scripts/geo/optimize-confirm.js --show` 展示 → `--make --data=<answers.json>` 生成 optimize-confirm.json（等级 ∈1–5、handle 默认 sync、user_confirmed=true）→ `--validate` 通过后继续。
   - 被 GEO 工作流调用时：把 geo-confirm.json 中的 title_level/body_level/meta_level/handle_choice/范围透传生成 optimize-confirm.json（不重复向用户确认）。
3. AI 生成（R16，禁止 JS 生成）：按 optimize.md 的 AI 生成指引与 5 级语义，基于「原商品 5 字段 + 商品 GEO + 规格变体 + 知识库（可选）+ 铁律」逐商品生成标题/描述/Meta → 写入 product-optimizations.json。
3.5 生成后预检（v7.34）：`node scripts/geo/geo-opt-precheck.js --data=temp/geo-workflow/product-optimizations.json`——按逐商品 failures/fix_hint 由 AI 一轮补齐，**0 失败后才进入正式门禁**（仅诊断，不改文案）。
4. JS 合规门禁：`node scripts/geo/check-description-similarity.js --data=...` + `node scripts/geo/check-description-homogeneity.js --data=... --field=body_html --categories=... --titles=...`（R14，errors>0 → AI 重新生成，≤2 轮）。
5. AI 评分（R15）：按 scoring.md 逐商品评审 → 落盘 ai-rubric-report.json → `node scripts/geo/check-ai-score.js`（描述≥90/标题≥80/Meta≥85/长度≥8）。
6. 保存：`node scripts/builder/apply-product-optimizations.js --data=temp/geo-workflow/product-optimizations.json --confirmation=optimize`（独立入口明确选择 optimize-confirm；GEO runner 使用默认 geo-confirm。报告必须落盘 product-optimization-report.json）。
7. 独立验收：`node scripts/geo/verify-optimize.js`（similarity + homogeneity + ai-score + optimize-applied）→ 报告 optimize-verify-report.json；任一失败 → 修复重跑。
8. 回滚：`node scripts/geo/geo-backup.js --rollback --data=<backup>`（恢复 5 字段 + handle，不涉及重定向）。

## AI 调用纪律（每商品，v7.31）

- 基线 3 次 AI 调用：① 商品 GEO 生成（product-geo-write）② 优化生成（optimize-write）③ AI 评分（score-gate，描述/标题/Meta 合并单次逐商品评审）。
- 0 AI：JS 合规门禁（similarity/homogeneity）、保存/应用、验收（verify-optimize）、回滚。
- 返工：JS 门禁失败 → 仅重生成（+1，不评分）；AI 评分不达标 → 重生成+重评分（+2）；≤2 轮 → 单商品上限 5。
- 批处理（每批一次 AI 调用）不默认：长上下文有事实漂移/同质化风险，与"不降质量"冲突；如采用仅限小批（≤5）且保留逐商品门禁与 AI 评分兜底。

## 与 GEO 数据处理工作流的关系

- 「GEO 数据处理工作流」（index.md）负责：调研、商品/专辑/页面/博客 GEO 数据生成与保存；其「商品优化」步骤 = 调用本工作流（步骤 1–8），不再在 GEO 工作流内重复定义。
- 验收职责：GEO 数据处理用 verify-all.js（geo-quality + 同质化 + ai-score）；商品优化用 verify-optimize.js。
- 从零开始（--reset）铁律仅适用于 GEO 数据处理工作流；本工作流允许使用本轮 GEO 产物或用户已有 GEO 数据。
