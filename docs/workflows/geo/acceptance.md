# 验收与报告

> 铁律唯一出处：[rules.md](./rules.md)。

## 商品 GEO 新版验收优先项

按 product-knowledge.md 先运行 geo-knowledge-gate：完整证据、逐项语义复核、决策事实处置、关键问题与 recommendation 结论。保存后运行 geo-public-view-audit，检查 AI 实际可见的公开合并响应。不能把字段覆盖率或 geo_score 当推荐效果。报告已回答/条件回答/未知/不适用、补证项、跨商品真实差异；分别列生成、保存、公开可访问性及真实流量证据。商品 GEO 不再用强制逐句不同代替事实和选型差异。

## 验收项

> 铁律唯一出处：[rules.md](./rules.md)。

1. **GEO 回读**：保存时逐条回读后台记录并比对实际提交字段；保存后通过公开 `/capi/geo/product/info?handle=...` 全量审计商品最终知识视图。公开 category 每件都需语义处置，内部冲突处理文字不得泄漏。
2. **质量门禁**：`geo-quality.js` 复查合规，商品另通过 `geo-knowledge-gate.js` 和 `geo-public-view-audit.js`；**验收总门禁 `node scripts/geo/verify-all.js`** 执行 GEO 合规 + 商品知识复核 + 公开视图审计 + 适用时的 body_html 同质化/AI评分。商品 GEO 的语义重复和真实差异按 product-knowledge.md 复核；商品优化独立走 `node scripts/geo/verify-optimize.js`。
3. **线上全量覆盖门禁**：运行 `node scripts/geo/geo-coverage-verify.js`。商品、专辑、页面、博客专辑、文章五类当前实体 ID 集合，必须分别与线上英文 GEO 的对应实体 ID 集合完全相等；存在缺失 ID、陈旧 ID、重复或总数不一致时，禁止报告“全量完成”。抽样回读不能替代本门禁。
4. **商品优化**：抽查 title/meta/body_html 与 GEO 一致性；handle 按用户选择（同步则新 handle 唯一且 URL 失效已知悉；不同步则 handle 未变）。**回读核对（v4 硬性）**：apply 后抽样（默认 10，失败全查）回读 `product/info`，title/meta_title/meta_keywords/meta_description/handle/body_html 必须与 `product-optimizations.json` 内容一致（规范化比对），不一致计入 verifyFailed 并修复；apply 报告必须存在于 `temp/geo-workflow/product-optimization-report.json`。
5. **其余实体**：确认标题/描述/meta/handle 未被改动（回读对比）。
6. **快照与回滚可用**：product-backup-<ts>.json 存在，`--rollback` 可执行。
7. **信任核对表（Trust Layer）**：抽查 GEO 中的信任声明（warranty/factory/QC/shipping/return/author）逐条对照 trust-data.json 来源摘录；缺失维度（评论/徽章/认证/成立年份/外部验证）确认未写入；`geo-trust.js --score` 产出 trust-report.json（trust_score + 覆盖矩阵）。
8. **llms.txt 全量协议**：按照 `docs/llms.md` 先读取线上原文、合并并完成宿主 AI 宽松语义核验；`llms-content-policy.js` 同时校验 10 组 identifier / `GEO` / endpoint、基线哈希和每条删除理由。最终公开 `/llms.txt` 必须返回 200，且提交内容和 10 组记录均一致。full、incremental、repair 一律执行，不能因“本轮只更新商品”跳过。

## 报告

> 铁律唯一出处：[rules.md](./rules.md)。

输出 `temp/geo-workflow/geo-report.md`：

- 处理数量（商品 GEO / 商品优化 / 四类实体 GEO）
- 成功 / 跳过（hash 未变）/ 失败（含原因）
- 重生成次数、低分项
- 调研来源置信度（站点数、降级说明）
- 回滚方式与备份文件

## 失败处理

> 铁律唯一出处：[rules.md](./rules.md)。

- 保存失败重试一次；仍失败记录原因，不中断整批（geo-save-batch / apply-product-optimizations 均内置）。
- 保存后每条后台回读比对实际提交字段，再对公开商品 GEO 全量比对；抽样不能证明平台合并后的分类与文案一致。仅 hash 相同不够，验收报告记录内容不一致、分类处置及失败项。
- 抽样回读只验证内容一致性，不证明覆盖完整；最终完成状态必须以 `geo-coverage-verify.js` 的五类实体全量 ID 对比为准。
- 权限错误（10000014 / 10000025）立即停止不重试。

## 评分验收（v7.21 起）

> 铁律唯一出处：[rules.md](./rules.md)。

- 商品内容（标题/描述/Meta）由 AI 逐商品评审并落盘 `ai-rubric-report.json`（R15）：描述 ≥90、标题 ≥80、Meta ≥85、长度 ≥8/10，`check-ai-score.js` 通过；JS 合规门禁 errors=0（结构铁律：ul/li 必带 5–8 条硬界 3–8、h2 3–6 且必须 ≥3、每 h2 不同角度+阐述段、不以 h2 开头、words>100）。
- 报告须含 ai-rubric-report.json（AI 逐商品评分 + 说明）与 description-quality-report.json（JS 合规/结构/模板/相似度）。
- **商品优化工作流验收（v7.29）**：独立入口 optimize-workflow.md；`node scripts/geo/verify-optimize.js` 校验 similarity + homogeneity(body_html) + ai-score + optimize-applied；报告 `optimize-verify-report.json`。
