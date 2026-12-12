# GEO 工作流（Generative Engine Optimization Workflow）

> **意图优先**：用户明确要求审查/改进 skill 或仅分析时，只做对应分析/本地修改；不得启动生成 DAG 或修改店铺。继续执行沿用当前已授权任务，不因问候/状态消息重置。
> 商品生成新增必读：[面向 AI 推荐的商品知识流程](./product-knowledge.md)。其输入、推荐复核、技术量和商品 GEO 同质化规则优先于旧版本的摘要/重量全禁/逐句换词规则；商品描述优化规则不在此变更。

> **触发条件（硬门禁）**：仅当用户命令文本包含 GEO 关键词（GEO优化 / GEO数据 / 生成GEO / 全站GEO / 商品GEO / GEO生成）才唤起本工作流；否则走其他流程（如只说"优化商品"走 site-builder 商品优化）。
> **仅凭据消息（只发 URL+Token）永不触发本工作流**；上一轮被中断的 GEO 请求不构成触发条件，必须在当前消息中重新出现 GEO 指令才可启动。
> GEO API 模块文档：[docs/geo.md](../../geo.md)（23 个 API，路径/参数/返回见各子文档）。

## GEO Run Scope（full / incremental / repair，v7.30）

| 模式 | 用途 | 是否 reset | 调研 | 确认 |
|------|------|-----------|------|------|
| full | 全站首次 GEO / 全量重跑（`--reset` 同义） | 归档 temp/geo-workflow + 清空任务状态 | 必做（铁律 #22） | 二段式确认必展示 |
| incremental | 新增/修改商品（按 updated_at/hash 差异或 `--ids=`） | 否，工作区内增量 | 本轮 category-knowledge.json 已存在则跳过 | 目标 ids 被已确认范围覆盖则复用，不重复确认 |
| repair | 失败重试（geo-processed 中 failed，或 `--ids=`） | 否，工作区内修复 | 同上 | 同上 |

用法：`node scripts/geo/geo-runner.js --scope=full|incremental|repair [--ids=1,2,3]`；商品级状态见 `temp/geo-workflow/geo-processed.json`（geo-diff.js 维护）。
**隔离铁律不变（R13）**：无论何种 scope，均禁止读取 `geo-workflow-archive-*` 或跨轮/跨店产物；incremental/repair 只复用本轮工作区产物。

## 流程总览

```
触发（含 GEO 关键词）
  ↓ 阶段一：GEO 前置检查 + 数据汇总（必展示 4 项信息）
  ↓ 二段式确认单（铁律 + 硬门禁：geo-confirm 任务 + geo-confirm.json，缺失即拒，见 confirm.md）
  ↓ 数据准备（并发读取 + 快照）→ 源快照全量 ID 门禁
  ↓ Trust Layer 信号核对（geo-trust --collect → trust-data.json，六类信号覆盖矩阵）
  ↓ 同行调研（铁律 #22：4–8 高质量站并发深度采集（10 分钟硬上限，超时自动断掉判定超时）、类目隔离、页面去噪、research-gate 硬门禁）
  ↓ 商品 GEO 并发生成 → geo-save-batch 批量保存（英文强制、质量门禁）
  ↓ 最终公开知识视图审计（公开 /capi 响应逐品比对 + 平台合并分类语义处置）
  ↓ 按确认等级调用商品优化工作流；标题/描述/Meta 均为等级 1 时整段跳过（不生成、不评分、不应用）
  ↓ 其余实体 GEO（专辑/页面/博客专辑/博客文章）批量生成保存
  ↓ llms.txt：读取线上现有全文 → 合并 10 组 GEO 记录 → 宿主 AI 宽松核验 → 提交并公开回读
  ↓ 验收（回读抽查 + 报告；失败重试；支持回滚）
```

## 关键规则（完整版见 rules.md）

1. **只有商品数据会更新 title / handle / body_html / meta_title / meta_keywords / meta_description**；商品专辑、自定义页面、博客专辑、博客文章只生成 GEO 数据，不改标题/描述/meta/handle。
2. **GEO 数据强制英文**（language_code=en 硬编码，忽略店铺默认语言）。
3. **handle 默认同步（v7.9）**：标题改动后默认同步更新 handle（sync）；同步时**不创建任何 URL 重定向**（用户规则），旧 URL 直接失效（确认单提示风险）；如需保留原 URL 可选 keep。
4. **GEO 字段选填，声明全面约束**：所有字段都不得包含无源产品承诺。事实、条件性推导、选型建议及未知分开；商品按 product-knowledge.md 检查关键买家问题、推荐依据和来源，不能靠字段填满替代知识质量。
5. **source_content_hash ≤ 63**（实测列上限；64 触发服务端 500）。
6. **二段式确认必展示**：确认点带默认值（未选择用默认）；handle 默认同步（sync）。
7. 并发默认：GEO 处理 5、数据读取 10、调研 crawler 8、保存 api 5，均可在确认单调整。
8. 商品图非必要不读取（必须时每商品 ≤2 张）。
9. 执行前快照商品 5 字段+handle（geo-backup.js），用户要求还原时执行回滚。
10. **llms.txt 全局收尾硬门禁**：full / incremental / repair 均不得跳过；按 `docs/llms.md` 基于线上现有全文更新，强制 10 组 GEO 记录，默认保留用户内容，只删除被商城事实直接否定或完全无关内容。

## 子文档

| 文档 | 内容 |
|------|------|
| [confirm.md](./confirm.md) | 二段式确认单（确认点、默认值、handle 强制项） |
| [data-prep.md](./data-prep.md) | 数据读取、画像、快照 |
| [research.md](./research.md) | 类别级调研（聚类/定向搜索/浅采/知识库/预算降级） |
| [product-geo.md](./product-geo.md) | 商品 GEO 生成（字段规范/事实表达分层/质量门禁） |
| [public-view-audit.md](./public-view-audit.md) | 保存后审计 AI 实际可见的公开商品 GEO 合并响应 |
| [entity-geo.md](./entity-geo.md) | 专辑/页面/博客 GEO 批量生成 |
| [optimize.md](./optimize.md) | 商品优化（5 级/字段覆盖/handle 抉择/快照回滚，步骤细则） |
| [optimize-workflow.md](./optimize-workflow.md) | 商品优化工作流（独立入口：基于商品 GEO 数据，可独立触发/被调用，v7.29） |
| [acceptance.md](./acceptance.md) | 验收与报告 |
| [llms.txt 全局协议](../../llms.md) | 所有工作流共用的 10 组 GEO 记录、增量合并与 AI 核验门禁 |
| [rules.md](./rules.md) | 铁律全集 |
| [fields/](./fields) | 五类实体 GEO 字段规范（选填/来源/推理边界） |

## 确认门禁（铁律，不可跳过）

- DAG 含 `geo-confirm` 任务（deps=geo-preflight+data-prep+source-coverage-gate）；`product-geo-write / entity-geo-write / optimize-write` 均依赖它。v6 确认带会话/店铺绑定，旧确认必须重新核验。custom 当前使用 product_ids 指定商品；混合实体范围拆分确认。
- 写任务（stage≥3）启动/标记前，geo-runner 强制校验 `temp/geo-workflow/geo-confirm.json`（字段齐全 + user_confirmed=true + title_level/body_level/meta_level ∈1–5；handle_choice 默认 sync），缺失/无效 exit 3 拒绝。
- 生成/校验：`node scripts/geo/geo-confirm.js --show|--make|--validate`；模板见 prompts/geo-confirm.md。

## 执行载体

- 任务编排：`node scripts/geo/geo-runner.js [--dry-run] [--from=<task_id>]`（读取 scripts/geo/build-tasks-geo.json，状态 temp/geo-workflow/task-state.json）
- 前置检查：`node scripts/geo/geo-preflight.js [--enable]`
- 批量保存：`node scripts/geo/geo-save-batch.js --data=<tasks.json> [--entity=...] [--concurrency=N] [--force]`
- 源快照门禁：`node scripts/geo/geo-source-coverage-verify.js`（生成前，本地商品 ID 必须与线上当前商品 ID 完全一致）
- 质量门禁：`node scripts/geo/geo-quality.js --data=<tasks.json> [--products=<data.json>] --report=<out.json>`
- 商品推荐/证据硬门禁：`node scripts/geo/geo-knowledge-gate.js`（保存入口再次校验；人工/AI 语义复核不能被此脚本替代）
- 商品公开知识视图：`node scripts/geo/geo-public-view-audit.js`（逐商品公开接口；每个非空 category 需语义处置）
- 完成覆盖门禁：`node scripts/geo/geo-coverage-verify.js`（保存后，五类实体 ID 集合必须与线上 GEO 完全一致）
- 快照/回滚：`node scripts/geo/geo-backup.js --snapshot|--rollback ...`
- Trust Layer：`node scripts/geo/geo-trust.js --collect|--score`（trust-data.json / trust-report.json）；质量门禁加 `--trust`
- 商品优化保存：复用 `scripts/builder/apply-product-optimizations.js --data=temp/geo-workflow/product-optimizations.json`
