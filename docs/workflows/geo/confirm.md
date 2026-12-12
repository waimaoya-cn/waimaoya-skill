# GEO 工作流二段式确认单（铁律 + 硬门禁 · v7.9 简化版）

> **铁律**：执行任何 GEO 写操作（enable-geo / geo-*-save / geo-*-delete / product update / geo-runner --mark 写任务）之前，**必须先展示本确认单并等待用户逐项确认**。
> **硬门禁（程序化）**：未确认时写任务一律被 geo-runner 拒绝（exit 3）；确认结果必须落盘 `temp/geo-workflow/geo-confirm.json` 并通过校验（`node scripts/geo/geo-confirm.js --validate`），字段齐全且 `user_confirmed=true` 才放行。
> **v7.9 简化**：商品优化不再用「全局等级 + 逐字段覆盖」两层配置，改为 **商品标题 / 商品描述 / 商品 Meta 三部分单独配置**（各 5 个等级选项，默认均为 5 完全重新生成）；**handle 默认同步更新（sync），不再强制用户选择**。
> **缺失即拒**：阶段一信息缺任一项、确认点缺任一项、geo-confirm.json 无效 → 一律不进入执行；AI 不得自行跳过或代答任一确认点。
> **范围感知**：只有用户明确要求新一轮 full 时运行 `geo-runner.js --reset` 归档上一轮产物；普通继续用 resume，incremental/repair 不 reset（禁止沿用旧调研/旧结论/旧生成内容，见 rules #21）。

## 阶段一展示内容

1. **前置检查结果**：GEO 状态（get-geo-status）——未开启时确认单必须含"开启 GEO 功能"项（默认开启）。
2. **数据汇总**：范围内商品/专辑/页面/博客数量与画像（行业/品类分布、数据完整度、快照已生成）。
3. **调研方案（必做铁律）**：类别 ≤20；全店 **4–8 个高质量同行独立站**（核心类 ≥2 / 次要类 ≥1）；每站 **≤10 页** 并发采集（crawler 4–8）；预计 **5–8 分钟**（**硬上限 10 分钟，超时强制停止降级**）；**范围含商品时不可跳过**。
4. **商品优化影响说明**：仅商品更新 title/body_html/meta_title/meta_keywords/meta_description；**handle 同步时旧 URL 失效且不创建重定向**。
5. **信任信号覆盖矩阵**（trust-data.json）：六类信号哪些有源、哪些 absent（如评论 0、无徽章、无认证）——展示给用户，供知悉信任增强边界。

## 确认点（7 项；未选择用默认值）

| # | 确认点 | 子项 | 默认值 |
|---|--------|------|--------|
| 1 | 处理范围 | 全站五类 / 仅商品 / 仅专辑+页面+博客 / 指定商品 product_ids | 全站五类 |
| 2 | 商品标题等级 | 5 个选项（见下方等级表）：1 完全不改动 / 2 不改动保持原状（空值自动填）/ 3 微调 / 4 中度优化 / 5 完全重新生成 | **5 完全重新生成** |
| 3 | 商品描述等级 | 同等级表（作用于 body_html 商品详情描述） | **5 完全重新生成** |
| 4 | 商品 Meta 等级 | 同等级表（作用于 meta_title / meta_keywords / meta_description 三字段） | **5 完全重新生成** |
| 5 | 并发数 | GEO 处理（geo）默认 5 / 数据读取（read）默认 10 / 同行调研（crawler）默认 8 / 批量保存（api）默认 5 | 5 / 10 / 8 / 5 |
| 6 | GEO 未开启时是否开启 | 开启 / 不开启 | 开启 |
| 7 | 调研预算 | 类别 ≤20、全店 **4–8 高质量站**、每站 ≤10 页、并发 4–8、**预计 5–8 min / 硬上限 10 min**（范围含商品必做，铁律 #22 + R12） | 按默认 |

### 等级表（确认点 2/3/4 共用，必须逐一展示给用户）

| 等级 | 名称 | 语义 |
|------|------|------|
| 1 | 完全不改动 | 该部分商品数据不做任何修改（包括空值）；GEO 数据照常生成保存 |
| 2 | 不改动保持原状（空值自动填） | 该部分字段有值则不动；为空则 AI 生成填写 |
| 3 | 微调 | 尽量保留原标题/描述，结合 GEO 微调：语句不通顺优化、过短可补 GEO 关键词；**原有关键词必须保留** |
| 4 | 中度优化 | 基于标题+GEO 整体专业优化，可删减不合适内容，生成 SEO 长尾并融合 GEO |
| 5 | 完全重新生成（默认） | 基于 GEO+SEO 长尾知识完全重写该部分（标题/描述/Meta 各自独立生效） |

### handle（默认项，v7.9 起不强制选择）

- 默认 **A 同步更新 handle（sync）**：新 handle 由新标题生成；**不创建 URL 重定向**，旧 URL 直接失效（确认单已提示风险）。
- 可选 **B 不更新 handle（keep）**：保留原 URL，仅更新 title/meta/描述。
- 用户未明确选择时按默认 sync 执行；选择 keep 时写入 `handle_choice: "keep"`。

## 门禁

- 确认单必须完整展示：阶段一信息 5 项 + 确认点 7 项；确认点 2/3/4 必须逐一列出 5 个等级选项（含语义）。
- 用户回复"确认/继续/执行"后，未选择项按默认值执行（标题/描述/Meta 默认 5 完全重新生成、handle 默认 sync）。
- **程序化硬门禁**：用户确认后生成 `temp/geo-workflow/geo-confirm.json`（见下方字段表），geo-runner 对写任务（stage≥3）启动/标记前强制校验；缺失/无效 exit 3 拒绝。
- 执行中可在阶段检查点暂停/调整（范围/等级/并发/handle 策略），续跑 `geo-runner.js --from=<task_id>`。

## 程序化硬门禁字段（geo-confirm.json，缺失即拒）

| 字段 | 必填 | 说明 |
|------|------|------|
| scope | 是 | all / products / entities / custom |
| title_level | 是 | 1–5（默认 5 完全重新生成） |
| body_level | 是 | 1–5（默认 5 完全重新生成） |
| meta_level | 是 | 1–5（默认 5 完全重新生成） |
| handle_choice | 否 | 默认 sync；填写时必须为 sync / keep |
| concurrency | 是 | {geo, read, crawler, api} 四项均必须为正整数（默认 5/10/8/5） |
| enable_geo | 是 | true / false |
| research_budget | 是 | default 或自定义 |
| user_confirmed | 是 | 必须为 true |
| user_reply | 否 | 用户原始回复摘要（留档） |

- 兼容：旧回答的 product_optimization_level + field_levels 在重新 --make 时先转换再补默认值；不同 Meta 子字段等级需用户明确统一等级，不能默认为 5。旧确认文件不直接放行；v6 确认带 version=2、binding、session，重新绑定或跨会话必须重新确认。
- scope=custom 需非空正整数 product_ids；当前不是任意实体混合范围。写入文件会再次校验范围。
- 生成：`node scripts/geo/geo-confirm.js --make --data=<answers.json>`（handle 缺省自动补 sync）
- 校验：`node scripts/geo/geo-confirm.js --validate`（exit 0 通过 / 4 未通过）
- runner 门禁：geo-confirm 未 done 或 geo-confirm.json 无效 → 写任务被拒（exit 3）
