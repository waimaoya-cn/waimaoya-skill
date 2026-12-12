# GEO 工作流铁律清单（GEO 模块唯一出处）

> 本文件是 GEO 模块自身铁律的唯一出处（不写入 SKILL.md；SKILL.md 只保留路由指针）。scoring.md / optimize.md / acceptance.md / confirm.md 引用本文，不重复定义。

## R0. 术语约定（本站读取 ≠ 同行采集）

- 本站数据（商品/专辑/页面/博客正文、信任信号）经 API 获取，一律称「读取 / 拉取 / 核对」，**禁止称「采集」**。
- 「采集 / 深度采集 / 爬取」仅用于同行第三方独立站调研（research.md）。
- Trust Layer 脚本参数 `--collect` 为历史命名，保留不动；文档与对话描述统一用「信任信号核对」。


## R1. 商品描述词数
- **words 必须 >100**（最低 101）；≤100 → 门禁 error。
- 长度评分（10 分，档位不重叠）：250–400=10；230–249=9；401–530=9；100–229=8；530+=7；<100=0。
- 长度档：high 301–400 / normal 231–300 / low 101–230。


## R2. 描述组织结构
1. 必须包含 `<ul><li>`（内容尽量多，从 GEO 提炼规格/特征/用途，5–8 条；硬界 3–8——li<3 或 >8 → error，<5 → warn；ul 全篇 ≤1）。
2. 必须包含 `<h2>`（**3–6 个，必须 ≥3 个，即包含 3 个**）；`<h3>` 可选，无数量限制。
   - 每个 `<h2>` 从不同角度介绍商品（硬门禁）：h2 标题互不相同、禁止复用；每个 h2 下方必须有 ≥1 段文字详细阐述（≥2 句/≥60 字符），内容保证质量；不得以 `<h2>` 开头。
3. 不得以 `<h2>` 开头——必须先有一段文字 `<p>`。
4. 禁 img/table/h1；任一 h2/h3 标题命中模板标题词（features/benefits/why choose/specifications/overview/faq）→ error；正文段落数 3–5（warn）。


## R3. 内容禁令（描述与 Meta）
- 无图片、价格、货币、SKU、重量（lb/kg 数值）、物流到货天数、退货/退款。
- 无虚构认证/成立年份/评论/第三方平台；信任声明必须可溯源（evidence whitelist）。


## R4. 事实与去重
- 每项事实全文表达一次（材质/容量/季节/颜色：规格进 ul 则正文不重复；用途进 ul 则正文不重复）。
- 商品名每段 ≤1 次；禁止 “The X it also works” 双主语句式。


## R5. 标题
- 词数 **建议 5–12 词**、字符 **建议 40–150**（仅建议，不设严格硬限；偏离时门禁给 warn 提示）；禁关键词堆叠与营销 Benefit（允许事实 Benefit）。
- 标题评分：准确性30 / 关键词25 / 自然度20 / 卖点15 / 长度10。


## R6. Meta
- meta_title **40–150 字符**；meta_description **80–1000 字符**；meta_keywords **3–10 个**。以上均为建议长度，不设严格硬限；AI 生成后逐条数符，偏离建议值时门禁给 warn 提示（过长或过短不影响通过）。
- Meta 评分：SEO 25 / 准确性20 / CTR 20 / 自然15 / 长度15 / GEO 5。


## R7. 评分门禁（通过阈值）
- 描述 ≥90、标题 ≥80、Meta ≥85、长度 ≥8/10；门禁 errors=0。
- 不达标：AI 修复 → 重生成 → 重评分，≤2 轮；仍不足列入报告，不自动保存。


## R8. 产品范围
- 仅商品更新 title/body_html/meta/handle；专辑/页面/博客只生成 GEO。
- handle 默认同步（sync）：标题改动后由新标题生成唯一 handle，不创建 URL 重定向（旧 URL 失效，确认单已提示）；确认单可选 keep 保留原 handle。


## R9. 站点铁律（只绑一店，禁止擅自切换）

- **只允许在会话当前绑定的站点上执行一切读写操作**（URL + Token 以 site-config 当前配置为准）。
- **禁止**任何脚本/流程自动切换、绑定或访问其他站点（如历史测试站点）。
- 需要切换站点时：必须由用户**显式提供新站点的 URL + Token 并确认**，确认后才能 setDomain/saveConfig；切换后所有产物与报告必须标注新站点 URL。
- 产物（geo-tasks/optimizations/报告）生成时须记录绑定站点，防止跨店混淆；发现绑定与预期不符 → 停止并报告，不继续写操作。


## R10. 确认单完整展示铁律（硬门禁，v7.9 简化）

- **阶段一信息 5 项**（前置检查/数据汇总/调研方案/优化影响/信任矩阵）与**确认点 7 项**必须完整展示，缺一不可。
- **确认点 2/3/4（商品标题 / 商品描述 / 商品 Meta）各自展示 5 个等级选项及语义**：1 完全不改动 / 2 不改动保持原状（空值自动填）/ 3 微调 / 4 中度优化 / 5 完全重新生成；**默认均为 5 完全重新生成**。
- **handle 为默认项（v7.9 起不强制选择）**：标题改动后默认同步更新 handle（sync）；可选 keep 保留原 URL。同步时不创建 URL 重定向，旧 URL 失效（确认单提示风险）。
- **程序化硬门禁**：`geo-confirm.js --validate` 必须通过——scope 合法、title_level/body_level/meta_level ∈ 1–5（旧式 product_optimization_level+field_levels 兼容）、handle_choice 若存在 ∈ {sync, keep}（默认 sync）、concurrency 四项均为正整数、enable_geo 为布尔、research_budget 非空、user_confirmed=true；任一缺失/无效 → exit 4，geo-runner 写任务 exit 3 拒绝。
- AI 不得自行省略、简化或代答任一确认点；缺项时提示用户补选，不执行任何写操作。


## R11. 同行采集客户端与限流纪律（v7.6 沉淀）

- **客户端选型**：curl 常被 Cloudflare/Shopify 按 TLS 指纹拦截（429）；Windows 采集器默认 .NET 客户端（powershell.exe）单通道直连，URL/路径经环境变量安全传入，Node fetch 作失败兜底；macOS/Linux 直接使用 Node fetch，不依赖 pwsh；curl 仅作连通性探测。
- **节奏**：单站串行；请求间隔 ≥2.5s（加 0.5–0.6s 抖动）；每站每轮 ≤10 页；轮间冷却 ≥30s；连续失败 3 页退避 15s；429 停站 15s（仍 429 跳过该站）；单站失败率 >50% 停止该站剩余页。
- **失败保护**：同 URL 已有 `STATUS: 200` 内容时，禁止用失败结果覆盖。
- **10 页策略（v10，10 分钟硬上限内）**：`products.json?limit=250` 一次拉取商品清单 → 商品 URL 列表；按「分类页 1–2 → 商品页 ≥6 → FAQ/About 1–2」顺序抓取；限流严重时先落盘 products.json 结构化商品数据（记录商品 URL），再分批补 HTML。
- **如实上报**：research-report.json 的 `pages` 为去重后 OK（200 + 有正文）页数；未达 12 页的站如实记录并降级。
- 本规则仅约束**同行第三方站采集**；本站数据仍按 R0 称「读取/拉取/核对」。


## R12. 采集 10 分钟硬上限与超时纪律（v10 用户铁律）

- **预计时间**：同行采集预计 **5–8 分钟**（v10 实测校准：4–8 站 × 每站 10 页、.NET 单通道），**必须 < 10 分钟**；禁止出现“预计 60–90 分钟”等与硬上限矛盾的预估。
- **硬上限 10 分钟**：全店采集任务超过 10 分钟**强制停止**——geo-runner research 任务 timeoutMs=600000（超时 kill + 自动降级）；采集器内置 elapsed 检查（≥600000ms 立即停止并落盘已采数据）；research-gate 按有效站数判定（≥6 达标 / 4–5 降级 / <4 exit 2 阻塞）。
- **单页超时 ≤15s**：任一页连接/读取超时立即放弃，抓下一个；重试 ≤1 次且间隔 ≤2s；禁止无限重试/挂起。
- **规模压缩（v10 用户规则）**：站点 4–8（默认 6–8）；每站 ≤10 页（商品页 ≥6）；原 ≥20 页标准在 10 分钟硬上限内按比例下调。
- **稳定执行**：任何单页异常不影响整站/整体；连续失败 3 页退避 15s；429 停站 15s；异常写 research-errors.log；超时/失败绝不阻塞后续任务。


## R13. 调研数据隔离与防污染（v7.10 用户铁律）

- **每轮从零（full）**：`geo-runner.js --scope=full`（或 `--reset`）归档并清空全部旧产物；调研数据（research/、category-knowledge.json、research-report.json）只允许存在于本轮 `temp/geo-workflow/`；**禁止读取/引用 `temp/geo-workflow-archive-*` 或任何历史轮次产物**（含旧 geo-products.json、content-strategies.json、旧 category-knowledge）生成本轮 GEO。
- **Scope 语义（v7.30）**：full=reset 从零；incremental/repair **不 reset**，仅在本轮工作区内按 `geo-processed.json` 增量/修复（差异或 `--ids=`），仍**禁止读取 archive-* 或跨轮产物**；调研仅在缺少本轮 category-knowledge.json 时执行；确认按目标 ids 是否被已确认范围覆盖决定复用或重确认。
- **单站隔离**：采集页面按站点存放 `temp/geo-workflow/research/<站点>/`，每页文件头含 `URL:` + `SITE:`；采集器写入前校验 URL host 与站点配置一致，**禁止跨站落盘**（geo-research.js save 硬校验）。
- **知识库溯源**：category-knowledge.json 每个类目条目必须含 `source_sites`（本轮站点域名列表，可为空数组但不得缺失）或 `source` 字符串；`source` 仅允许 competitor（本轮采集）/ industry（行业知识兜底）/ inferred；**禁止把上一轮站点或跨店数据混入本轮**。
- **生成隔离**：商品 GEO（geo-tasks.json）与优化内容只引用本轮 site-data.json / category-knowledge.json / trust-data.json；geo-quality 校验知识库引用类目 == 商品类目；research-gate 校验知识库来源标注，缺失 → exit 2 拒绝。
- **多店强绑定**：调研/采集数据与绑定站点强绑定（R9）；research-report.json 必须记录绑定站点 URL；发现绑定与预期不符 → 停止并报告，不继续写操作。
- 本轮采集的第三方数据仅用于本轮本地 GEO 生成，**不得留存复用**于后续轮次/其他站点。


## R14. 商品描述同质化硬门禁（v7.11 用户铁律；v7.19 补充生成规范）

- **必做检查**：商品描述（product-optimizations.json 的 body_html）与 GEO 语义内容（geo-tasks.json 的 semantic_content）**生成后必须执行同质化检查**：`node scripts/geo/check-description-homogeneity.js --data=<file> [--field=body_html|semantic_content] --categories=temp/geo-workflow/geo-tasks.json --titles=temp/geo-workflow/products-array.json`；errors>0 → 重新生成，禁止保存/应用。
- **硬门禁判定（errors 之一即失败，阈值与 check-description-homogeneity.js 一致）**：
  ① 规范化后 ≥50 字符的段落块在 ≥2 个不同标题商品完全相同 → error；
  ② 连续 2 句完全相同（每句 >30 字符）：≥8 个不同标题商品 → error；2–7 个 → warn（疑似姊妹款）；
  ③ 单句复用：同一句在 ≥8 个不同标题商品且该类目占比 <35% → error；同类别内 ≥6 个商品使用且占比 ≥25% → error；
  ④ 句子集重合率：>0.70 → error；0.50–0.70 → warn（人工复核）。
  标题完全相同（疑似重复上架）互比豁免为 warn。
- **生成规范（防同质化）**：每个句子必须含 ≥1 个商品专属信息（型号/材质/五金/颜色/尺寸），禁止整句/整段模板复用；句式骨架使用变体池轮换；同前缀型号商品必须再注入材质/五金/颜色/尺寸差异信息。
- **禁 AI 自证句（v7.19 硬门禁）**：正文与 Meta 禁止出现引用字段来源的句子——如 "details shown in its listing"、"based on the product information available"、"This description stays within the details provided in the product listing"、"presented alongside other curated leather pieces with the details shown in its listing" 等；命中即视为模板块/模板句（由门禁判 error/warn），AI 必须删除并改写为面向用户的表达。
- **h2 套件多样性（v7.19）**：h2 标题集（含顺序）不得在 ≥2 个不同标题商品间整组复用（门禁 warn，人工复核；连续大段仍为 error）；每个商品的 h2 角度必须由其自身数据驱动（型号/材质/五金/颜色/用途/目标用户），禁止复制其他商品的角度。
- **AI 生成后自查（v7.19）**：AI 交稿前必须对照同批商品自查——不得存在 ≥50 字符整块、连续 2 句（>30 字符）或同一句在 ≥2 个不同标题商品间出现；自查后再交 JS 门禁与 AI 评分。
- **执行接线**：score-gate（geo-content-iterate.js）与验收 verify（verify-all.js）均内置同质化检查；发现同质化 → 门禁失败 → AI 按报告重新生成（≤2 轮），仍不达标列入报告，不自动保存。


## R15. 质量评分必须由 AI 完成（v7.15 用户铁律）

- **商品标题 / 描述 / Meta 的质量评分必须由 AI 完成**：AI 逐商品阅读内容，按 scoring.md 七维逐项评审并落盘 `temp/geo-workflow/ai-rubric-report.json`（含分值 + 评分说明）；**禁止任何脚本（公式、阈值映射、评分表格、规则函数）计算或生成分值**——分值只能由 AI 阅读内容后逐维评审给出。
- **JS 脚本仅承担客观合规门禁**（结构/长度/禁词/同质化/事实保全），禁止任何脚本计算/生成分值；历史 JS 评分脚本已移除，不得替代 AI 评分。
- **硬门禁**：score-gate 标记前必须存在 `ai-rubric-report.json` 且通过 `node scripts/geo/check-ai-score.js`（全覆盖 + 阈值：描述≥90 / 标题≥80 / Meta≥85 / 长度≥8 + 评分说明非空）；缺失/未覆盖/不达标 → 门禁失败，禁止保存/应用。
- AI 评分必须结合商品真实数据与内容质量，逐条给出评分说明；不得照搬 JS 分数、使用评分公式或模板化空评。
- **单商品调用纪律（v7.31）**：AI 生成与 AI 评分均为每商品单次调用（评分合并描述/标题/Meta 一次评审）；评分仅在 JS 合规门禁通过后执行；JS 门禁失败只重生成不评分；评分不达标重生成+重评审（≤2 轮，单商品 AI 上限 5 次）；批处理不默认。


## R16. 商品标题/描述/Meta 必须由 AI 生成（v7.16 用户铁律）

- 商品的 title / body_html / meta_title / meta_keywords / meta_description **必须由 AI 生成**（基于商品真实数据 + GEO 数据 + 规格变体 + 类别知识库 + 本套铁律）；**禁止用 JS 脚本生成或修改任何文案**（含句子替换、变体选择、细节追加、格式化改写）。JS 仅允许：读取数据、客观合规校验（结构/词数/禁词/同质化/事实保全）、handle=slugify(标题) 机械派生、API 保存。最终文案中的每一个字都必须由 AI 产出。
- AI 生成必须遵守现有全部规则：R2 结构（h2 3–6 且必须 ≥3、每个 h2 不同角度且下含 ≥1 段阐述、ul/li 3–8）、R3 内容禁令、R5 标题、R6 Meta、R14 同质化、R15 AI 评分。
- **禁止硬编码商品/品类信息到 skill**：skill 内不得出现任何具体品牌、品类或商品关键词/模板句（含示例）；行业表达只来自本轮 category-knowledge / GEO 数据，示例一律使用 {占位符}。
- 生成后必须通过 JS 合规门禁 + AI 评分（R15）方可保存；任一未达标 → AI 修改后重新生成，≤2 轮，仍不足列入报告不保存。
- **三步写作法（v7.19 铁律）**：AI 生成前必须经历「事实提取 → 商品定位 → 写作角度」三步——先列该商品事实（型号/材质/五金/颜色/用途/目标用户），再定唯一定位（core value），最后选与同批其他商品不同的写作角度；开头段、h2 标题、bullet、结尾段均须由该商品自身数据驱动，禁止套用同批其他商品的角度或句式。
- **Meta 长度（v7.35）**：meta_description 80–1000 字符；meta_title 40–150 字符；AI 生成后逐条数符。
- **类型/材质一致性（v7.22）**：GEO 的 product_type / category_path / product_attributes.material 只能由商品自身数据（标题/正文/变体）推导；禁止从混合类目名默认类型（如 footwear-belts 内凉鞋/鞋不得标 Leather Belt）、禁止无源默认 "leather" 材质；geo-quality 内置类型-原标题一致性与材质声明溯源检查（warn），命中必须修正。
- **全等级 AI 生成（v7.23 明确）**：商品标题/描述/Meta 的等级 3 微调、4 中度、5 完全重写，以及等级 2 空值填充，一律由 AI 生成；任何等级禁止 JS 脚本生成或修改文案。
- **等级 1 保护执行**：title_level、body_level、meta_level 均为 1 时，geo-runner 必须跳过 optimize-write、score-gate、optimize-apply；verify-all 同步跳过商品优化 AI 评分。不得生成 product-optimizations，不得调用商品 update API。
- **实体 GEO 硬编码禁令（v7.24）**：专辑/页面/博客专辑/博客文章的 GEO 必须由 AI 基于实体自身数据生成；禁止内置品牌/品类/商品词/实体 ID/固定类目路径；类型/主题/类目/实体/关键词由正文与真实数据推导（详见 entity-geo.md）。


## R17. 全量源快照与线上覆盖门禁

- **生成前**：`geo-source-coverage-verify.js` 必须确认 `products-array.json` 的唯一商品 ID 集合与当前线上商品 ID 集合完全相等，并核对 `site-data.json.productTotal`。分页截断、旧快照、重复 ID、缺失 ID、陈旧 ID任一出现即停止。
- **生成后**：`geo-coverage-verify.js` 必须对商品、专辑、页面、博客专辑、文章五类实体做当前 ID 与线上英文 GEO ID 的集合全等比较。
- 保存脚本的 `saved` 数和少量 hash 抽样仅说明已提交/样本一致，不能作为全站完成证据；覆盖门禁 `pass=false` 时禁止报告完成。
- `geo-gen-input.js` 禁止任何店铺、行业或品类硬编码；未分类商品使用中性 `Unclassified`，由 AI 依据本轮真实数据判断。变体 option1/2/3 不得按位置猜测颜色或尺寸，只能依据 option 名称解析。



## R18. 商品知识与 AI 推荐复核（4.11.0）

商品 GEO 新版按 product-knowledge.md 执行：完整证据输入、逐项来源和冲突、真实查询推荐评估、独立 review 与保存硬门禁。此规则取代商品 GEO 的旧 600 字符摘要输入、技术重量全禁、每句必须含商品差异信息及基于重复句直接阻断的规则；商品 title/body/meta 优化规则不受影响。所有字段的声明均须可支持；技术量保留，平台交易/物流字段仍默认排除。仅维护 skill 不启动业务工作流。

## R19. 决策事实覆盖与最终公开知识视图（4.12.0）

逐品 review 必须对会改变身份识别、选型、使用条件、边界或采购动作的已知事实建立 decision_facts 处置，不能只证明已写出的句子有来源而漏掉关键证据。来源出现但缺少对象、条件、测试方法或独立佐证的推荐相关标签标为 withheld_unverified，不得静默忽略或直接发布。FAQ/search_terms 不按固定条数验收，以增量决策价值和意图覆盖为准；规范事实按 attributes/specifications/applications/commercial_info 分责，禁止为丰富而跨字段复制。

内部冲突及双方来源留在本地 review；公开 GEO 不得叙述“记录/后台数据冲突”，影响决策时只发布有证据的中性边界。保存后必须运行 geo-public-view-audit，对公开 `/capi/geo/product/info` 全量比对。平台合并的每个非空 category 都须由 AI 处置为 aligned / merchandising_context / conflict；未解决 conflict 阻断验收。空 vendor 只报告身份缺口，禁止从店铺身份自动推断商品品牌或制造商。
