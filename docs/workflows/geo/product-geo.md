# 商品 GEO 生成

目标：使 AI 可以对真实买家问题正确检索、比较、引用和推荐商品。必读 [product-knowledge.md](./product-knowledge.md) 和 [fields/product.md](./fields/product.md)，逐品生成提示见 prompts/geo-product-writer.md。

## 流程

1. 在授权范围内读取商品完整来源、变体和适用资料；运行 geo-gen-input.js 生成完整证据包。不得用旧版 600 字符 body_excerpt 生成。
2. AI 逐品提取事实、冲突、缺口，建立买家问题与推荐条件。分类、特点、价值均由自身数据决定；研究只补充术语、选择维度和条件知识，不能提供本商品参数。
3. AI 生成 geo-tasks.json，现有 API 字段，language_code=en；所有声明都需支持，不能只约束事实字段。字段选填，不为字数、FAQ 数或字段覆盖率填空话。
4. AI 独立复核本次最终文字，产出 geo-knowledge-review.json；按契约覆盖所有输出叶子、五种决策方向以及真实查询的 recommendation 结论。分批生成时最终核对跨批身份和真实差异。
5. 先运行 geo-quality.js（语言/既有合规诊断）与 geo-knowledge-gate.js（证据/版本/问题/推荐复核）；保存入口再执行。失败项最多改两轮，仍失败列出补证需求而不保存。
6. geo-save-batch.js 保存时仅传现有 API 字段，并回读对比。证据及 review 仅在本地，不能添加未经文档支持的 API 字段。

~~~bash
node scripts/geo/geo-gen-input.js
node scripts/geo/geo-quality.js --data=temp/geo-workflow/geo-tasks.json --products=temp/geo-workflow/products-array.json
node scripts/geo/geo-knowledge-gate.js
node scripts/geo/geo-save-batch.js --data=temp/geo-workflow/geo-tasks.json
~~~

## 约束

- source_content_hash≤63，由完整证据包机械计算；review.payload_hash 绑定最终字段。旧审核、旧生成版本不能伪装为当前复核。
- 缺省排除平台交易/库存/内部标识/物流字段；技术测量值保留并核实。遵守用户更严的信息排除要求，不用别名绕过。默认不发布具体交易价格。
- 不把资料缺失写成不适用。兼容性、认证、性能与公司政策须核实具体对象/变体/地区/时间；共用 trust signal 不能直接给商品背书。
- 可以省略不适用字段；关键未知须有补证项，可发布有边界的 partial 结果。身份不明或仍有无源承诺则 blocked。
- 相同真实事实/必要警示可重复；机械换词不算差异。旧 R14 的正文优化门禁继续用于 body_html，商品 GEO 使用知识门禁和逐品跨批语义复核，不强制每句重复商品名。
- 原参数、来源文件和审核记录是事实依据；AI 生成的 GEO 不作为自我佐证。商品图只有必要时读取（默认≤2张）。
- 全量 ID 覆盖和授权门禁不变；新知识门禁失败不能通过 --force/--resume 绕过。
