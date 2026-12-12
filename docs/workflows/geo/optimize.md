# 商品优化（GEO 先行）

> 铁律唯一出处：[rules.md](./rules.md)。

> 仅商品数据执行本步骤；专辑/页面/博客只生成 GEO。

## 顺序（强依赖）

商品 GEO 保存成功（product-geo-save）→ 本步骤生成优化内容 → 保存。
**GEO 的 source_content_hash 固定为生成时源数据快照**：商品优化不触发 GEO 重生成；重生成仅用户主动要求。

## 生成方式（v7.16 铁律）

- **必须由 AI 生成**（基于原商品 5 字段 + GEO 数据 + 规格变体 + 类别知识库 + 铁律），**禁止用 JS 脚本生成内容**；JS 仅用于合规校验/API。
- AI 生成后必须通过：JS 合规门禁（结构/禁词/长度/同质化）+ AI 评分（R15）。

### AI 生成指引（v7.19 防同质化强化，硬性）

0. **正文词数（v7.34）**：body_html 目标 250–400 词、任何情况 ≥220（去 HTML 标签后按空格切分统计）；全文禁止价格、货币、重量数值（lb/kg/g/gram）。
0.5 **生成后预检（v7.34）**：交稿前必须运行 `node scripts/geo/geo-opt-precheck.js --data=temp/geo-workflow/product-optimizations.json`，按 fix_hint 补齐至 **0 失败**，否则禁止提交正式门禁。
1. **三步写作法**：事实提取（型号/材质/五金/颜色/尺寸/用途/目标用户）→ 商品定位（core value）→ 写作角度（与同批其他商品不同的叙事切入）。
2. **禁 AI 自证句**：不得出现 "listing/listed/product information/details shown in its listing/this description stays within the details" 等引用字段来源的句子；不得出现 "As part of the {store} collection, it is presented alongside other curated leather pieces" 类固定集合句。
3. **h2 多样性**：每个商品的 h2 标题集（3–6 个、必须 ≥3）不得与同批其他商品整组相同；h2 角度由商品自身数据驱动（如颜色突出的写色彩、通勤定位的写日程、材质突出的写手感）。
4. **bullet 价值化**：每条 li 必须含商品专属信息且表达购买价值，禁止通用项（如 "Part of the X collection"）；5–8 条。
5. **结尾段**：不得复用同批其他商品的结尾句式；收束句必须回扣该商品独有定位。
6. **Meta 长度**：meta_title 40–150 字符；meta_description 80–1000 字符；meta_keywords 3–10 词。
7. **交稿自查**：对照 R14 逐句核查同批商品，确保无整块/连续句/单句复用后再交门禁。
8. **标题规范（AI，v7.21）**：品牌 + 型号/系列 + 品类 + 关键属性（材质/五金/颜色/尺寸/用途，按数据取舍）；5–12 词、40–150 字符；禁属性堆叠与营销 Benefit（允许事实 Benefit）；标题改动后默认同步更新 handle（sync）。
9. **Meta 规范（AI，v7.21；v7.27 改为建议值）**：meta_title 建议 50–60 字符、meta_description 建议 120–160 字符、meta_keywords 建议 5–10 个——均为建议长度，**不设严格硬限**；生成后逐条数符，偏离建议值不影响通过（门禁仅 warn 提示）。
10. **一致性（v7.21）**：正文 / 标题 / Meta 不得与 GEO 数据矛盾；同批商品标题句式不得雷同（R14 同质化同样适用于标题）。

## 输入

- 原商品 5 字段（title/body_html/meta_title/meta_keywords/meta_description + handle）
- 该商品 GEO（semantic_content/key_features/faq 等）
- 类别知识库（SEO 长尾表达）
- 确认单：商品标题/描述/Meta 三部分各自 1–5 级（默认 5 完全重新生成）+ **handle 默认同步更新（sync），可改 keep**

## 5 级语义

| 等级 | 名称 | 语义 |
|------|------|------|
| 1 | 完全不改动 | 商品数据不做任何修改（包括空值） |
| 2 | 不改动保持原状（空值自动填） | 字段有值则不动；为空则 AI 生成填写 |
| 3 | 微调（默认） | 尽量保留原标题/描述，结合 GEO 微调：语句不通顺优化、标题过短可补 GEO 关键词；**原有关键词必须保留** |
| 4 | 中度优化 | 基于标题+GEO 整体专业优化，可删减不合适内容，生成 SEO 长尾并融合 GEO |
| 5 | 完全重新生成 | 基于 GEO+SEO 长尾知识完全重写标题/描述，描述可多板块（简介/特点/场景/规格/FAQ）；正文词数目标 250–400、任何情况 ≥220；全文禁止价格/货币/重量 |
> **AI 生成铁律（v7.23 明确）**：等级 3 微调 / 4 中度 / 5 完全重写，标题/描述/Meta 一律由 AI 生成；等级 2 的空值填充同样由 AI 完成；任何等级禁止 JS 脚本生成或修改文案（R16）。

## 字段覆盖

- 按确认单：商品标题 / 商品描述 / 商品 Meta 三部分各自指定 1–5 级（默认均为 5 完全重新生成）；Meta 等级同时作用于 meta_title / meta_keywords / meta_description。
- meta_keywords 允许留空（Google 已不使用）。
- body_html 分板块参考 semantic_content，保持前台可读，**禁止把 JSON 语义原样塞入 HTML**；保存后与 GEO 无矛盾。
- **不写 params_json**（与本工作流无关）。

## Handle 联动（强制用户选择）

- 用户选择 **A 同步更新 handle**：新 handle 由新标题生成（小写、连字符），唯一性校验（冲突追加 -8 随机串）；**不创建任何 URL 重定向**（用户规则）——旧 URL 失效，确认单已提示该风险。
- 用户选择 **B 不更新 handle**：handle 保持原值，仅 title/meta/描述更新。
- **默认同步**：标题改动后默认同步更新 handle（sync）；未显式选择时按 sync 执行。**同步时不创建 URL 重定向**（用户规则），旧 URL 失效，确认单已提示该风险。


## body_html 重写约束（v4 修复）

- 等级 5 时，body_html 必须以原商品 body_html 为**信息提取源**（材质/容量/规格/场景/注意事项；原句、原 HTML 结构与内嵌图不保留）+ 该商品 GEO 数据（semantic_content/key_features/benefits/use_cases/faq 等，`geo/product-info` 实时读取）+ trust-data 可验证信号，**全新生成结构化英文 HTML 并覆盖保存**；禁止纯模板拼装。
- meta_title/meta_keywords/meta_description 同理基于原 meta 信息点 + GEO 语义完全重写并覆盖。
- apply 后必须回读 `product/info` 验证 title/handle/meta/body_html 等于生成内容（`--verify-sample=N`），任一不一致视为失败并修复，不依赖 apply 返回码。

## 保存与回滚

1. AI 生成优化内容写入 `temp/geo-workflow/product-optimizations.json`：
   `[{ id, title?, body_html?, meta_title?, meta_keywords?, meta_description?, handle? }]`（handle 仅在选择 A 时写入）。
2. 保存：`node scripts/builder/apply-product-optimizations.js --data=temp/geo-workflow/product-optimizations.json`（分批 50、并发 5、handle 唯一、失败重试一次；无变体商品跳过并记录 skipped；无图商品省略 images 字段）。报告必须落盘 `temp/geo-workflow/product-optimization-report.json`（site-builder 双写兼容）。
3. 回读：逐商品 product/info 校验字段生效、handle 唯一；title/meta 长度按建议值提示（不设严格上限）；失败重试。
4. 回滚：`node scripts/geo/geo-backup.js --rollback --data=temp/geo-workflow/product-backup-<ts>.json`（恢复 5 字段 + handle，不涉及重定向）。

## 评分门禁（score-gate，v6.30 起；v7.21 更新为 AI 评分接线）

生成标题/描述/Meta 后必须评分（见 [scoring.md](./scoring.md)）：

- 通过阈值：描述 ≥90、标题 ≥80、Meta ≥85、长度 ≥8/10、门禁 errors=0。
- 不达标：AI 按评分明细修复 → 重新生成 → 重新评分，≤2 轮；仍不足列入报告，不自动保存。
- 命令：`node scripts/geo/check-description-similarity.js --data=... --report=...` + **`node scripts/geo/check-description-homogeneity.js --data=... --field=body_html --categories=temp/geo-workflow/geo-tasks.json --titles=temp/geo-workflow/products-array.json`（rules R14 同质化硬门禁，errors>0 重生成）** + **AI 逐商品评审**（按 scoring.md，落盘 `temp/geo-workflow/ai-rubric-report.json`）+ `node scripts/geo/check-ai-score.js`（R15 硬门禁：全覆盖 + 描述≥90/标题≥80/Meta≥85/长度≥8 + 说明非空）。
- 描述组织结构铁律：必须含 `<ul><li>`（内容尽量多，5–8 条）；必须含 `<h2>`（**3–6 个，必须 ≥3 个**），`<h3>` 可选；每个 `<h2>` 从不同角度介绍商品、标题互不相同、下方必须有一段详细阐述（≥2 句/≥60 字符）；不得以 `<h2>` 开头（先一段 `<p>`）。
- **防同质化生成规范（rules R14）**：每个句子必须含 ≥1 个商品专属信息（型号/材质/五金/颜色/尺寸）；禁止固定“Everyday Use/结尾”等整段模板句；句式骨架用变体池轮换。
