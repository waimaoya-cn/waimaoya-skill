# 智能建站功能级铁律（Site Builder Rules）— 第三层

> **定位**：本文件是智能建站（site-builder）的功能级铁律入口（摘要 + 路由）。
> **规范源**：rules #1-#101 完整条文以 `docs/theme/rules.md` 为唯一规范源（编号沿用，避免跨文档引用断裂）；本文件按阶段分组列出 site-builder 适用规则的一句话摘要与链接。
> **专属规则**：#102（阶段执行前必读）、#103（三层结构维护）以本文件为规范源。
> **全局规则**：docs/rules.md（1-7 + 铁律零装修两段式）。

## 阶段 0-0.5：启动与重置

| 规则 | 摘要 | 完整条文 |
|------|------|---------|
| #72 | 新构建隔离，当前任务默认续跑；新任务显式归档，不自动清空 | docs/theme/rules.md |
| #75 | 云存储配置前置提示（建站第一步）：本地/未配置云引擎 → 最前面着重提示 | docs/theme/rules.md |
| #92 | 商品数门禁：product/list <1 → 拒绝建站 | docs/theme/rules.md |
| #94 | 对话内全自动触发（「后续步骤自行计算即可，不需确认」）；发布仍需明确「发布」 | docs/theme/rules.md |
| #97 | 研究先行：创建任何专辑/菜单/大类前必须完成参考站研究 | docs/theme/rules.md |
| #102 | 阶段执行前必读路由铁律（见「专属规则」） | 本文件 |

## 阶段 1-2：数据采集与研究

| 规则 | 摘要 | 完整条文 |
|------|------|---------|
| #81 | 采集图片总量上限（默认 500 张）与分类保留 | docs/theme/rules.md |
| #97 | 研究先行（1.5 → 1.7 → 1.8 采集链路，framework 前完成） | docs/theme/rules.md |
| #105 | 全量商品处理铁律：实际处理覆盖全部商品、报告真实 total、样本随机 200+、>5000 提示耗时、check-product-coverage.js 门禁 | 本文件 |

## 阶段 2b：商品属性过滤体系（核心）

| 规则 | 摘要 | 完整条文 |
|------|------|---------|
| #91 | 属性过滤体系：有效属性维度按真实商品决定（4仅推荐）、专辑重合丢弃、Color 统一命名、sentence case、tag 体系、色块、collvariantimage | docs/theme/rules.md |
| #95 | 大类专辑模板文件创建与同步（add-template-file + template_type 绑定） | docs/theme/rules.md |
| #96 | 汇总商品属性表与统一打标（merge-attribute-masters + 合并 tag-plan） | docs/theme/rules.md |
| #101 | 专辑布局统一与 template_type 绑定（check-collection-layout.js 门禁） | docs/theme/rules.md |

## 阶段 3-4：框架 / 内容 / 执行

| 规则 | 摘要 | 完整条文 |
|------|------|---------|
| #82 | GMC 合规页面与首页 JSON-LD | docs/theme/rules.md |
| #86 | 全量覆盖类更新接口必须传完整字段（先 info 再全量 update） | docs/theme/rules.md |
| #93 | 依据实际 B2C/B2B 业务和商品规划页面/问题/信任，GMC 资料与首页预算分开核验，不固定页数 | docs/theme/rules.md |
| #100 | 自定义页面与博客正文禁止 H1，标题从 H2 起 | docs/theme/rules.md |
| #122 | 问题池只作覆盖研究；GEO 强在结构，公开语言按真人采购路径写作并经语义走读门禁 | 本文件 + human-centered-geo-writing.md |

## 阶段 5：模版装修

| 规则 | 摘要 | 完整条文 |
|------|------|---------|
| #30 | 图文叠加可读性（文字与背景对比） | docs/theme/rules.md |
| #37-#46 | 快照 / 小步修改 / 校验 / 编码（#44 PowerShell 管道中文防乱码）/ 逐子卡片检查 | docs/theme/rules.md |
| #76 | 预览 URL 必须由生成器带凭证和新 key，并核对实际页面标记 | docs/theme/rules.md |
| #83 | 全局配置发布与正式域名复验 | docs/theme/rules.md |
| #84 | 新模版装修必须保存 settings_data.json | docs/theme/rules.md |
| #85 | 专辑页商品列表统一配置（grid_columns=4 / sidebar=fixed / 无 banner_promotion / 横幅保守方案三件套：color_scheme=全局主体配色方案 default_color_scheme（方案N=第 N 个，禁纯黑）+ image_position=top + layout=inside） | docs/theme/rules.md |
| #87 | 装修后必须浏览器实测渲染布局（qa-rendered-visual） | docs/theme/rules.md |
| #88 | 图片规格（专辑 Banner / 列表卡 / 博客封面；extend-canvas 背景同色填充） | docs/theme/rules.md |
| #89 | 首页卡片间距规范化 | docs/theme/rules.md |
| #90 | 顶部/底部菜单分流与 footer 双菜单树 + 名称编码检查 | docs/theme/rules.md |
| #98 | 装修输出稳定性（hero/slider 比例、footer 菜单绑定、QA 门禁） | docs/theme/rules.md |
| #101 | 专辑布局统一（collection.json + 全部 collection.<key>.json 同步） | docs/theme/rules.md |
| #116 | 首页数据选择器硬门禁（check-home-selectors.js：每个卡片选择器必须绑定真实存在的专辑/商品/博客专辑 id，缺绑或无效 exit 2） | 本文件 |
| #117 | 数据选择器绑定铁律（禁止整体覆盖 section_item_type；必须经 data-select.js 唯一入口；collection/product 带一致 handle、data 为字符串） | 本文件 |
| #120 | 价格过滤铁律（价格禁止进入属性总表/tag/附加属性/侧栏 tag 过滤；一律走系统原生 price filter，见 price-filter.md） | 本文件 |
| #118 | 渲染级商品卡门禁（featured-collection/featured-product-slider 必须渲染真实商品卡，占位卡拦截；QA 与 check-rendered-layout 共用 render-check-expr） | 本文件 |

## 阶段 6：验收与上线

| 规则 | 摘要 | 完整条文 |
|------|------|---------|
| #83 | 发布后双缓存刷新 + 正式域名复验 | docs/theme/rules.md |
| #101 | 专辑布局与 template_type 绑定验收（check-collection-layout.js） | docs/theme/rules.md |
| #116 | 首页数据选择器硬门禁（check-home-selectors.js：装修 QA 与发布前必跑，缺绑/无效 id exit 2） | 本文件 |
| #102 | 验收前完成各阶段必读清单与门禁 | 本文件 |
| #122 | 自定义页面通过 GEO 结构、真人可读性、自然表达、采购旅程与问题融入五项审核 | 本文件 + human-centered-geo-writing.md |

## 专属规则

### #102 阶段执行前必读路由铁律（v6.39；v6.42 必读段落化）
**#102 执行契约（v4.15）**：阶段开始先读取路由/规则与只读preflight；依赖与完成状态统一来自build-tasks/task-state。任务完成必须有当前输入与回读证据；preflight --mark仅检查派生阶段状态，不重复造done或再次执行整组门禁。check-build-gates不依赖自己的阶段6完成，禁止--skip-gates。具体见[orchestration](./orchestration.md)。


开始任何阶段前，必须按序完成以下清单，未完成禁止执行：
1. 读 `docs/workflows/site-builder/index.md` §4 阶段路由表，确认当前阶段入口文档与 `--stage=<键>`；
2. 运行 `node scripts/builder/site-builder-preflight.js --stage=<键>`，以输出为阶段路由参考（entry/rules/lessons/keypoints/checks）；checks是脚本索引，实际适用任务由registry与构建范围决定；
3. 按 keypoints 只读入口文档必读段落（禁止通读大文件）；
4. 读本文件对应阶段规则节与 `lessons.md` 对应阶段章节；
5. 确认适用任务的检查脚本存在，真实任务门禁通过；**执行摘要必须引用该 preflight 输出**，未读必读段落禁止动手。

### #103 三层结构维护铁律（v6.39）

- 新功能/新规则先落对应功能入口（index.md）或功能规则文件（site-builder/rules.md），**禁止回灌 SKILL.md**；
- 更新日志只进 `changelog/`（按模块拆分），SKILL.md 不再承载任何日志；
- 判断标准：所有功能都遵守 → 全局（docs/rules.md）；仅智能建站需要 → 本文件；仅主题/装修需要 → docs/theme/rules.md；仅是历史变化 → changelog/。

### 智能建站详细确认材料与范围

阶段 3 必读 [detailed-confirmation.md](./detailed-confirmation.md)：第一段提供完整可审阅方案，第二段只执行实际确认范围。普通装修精简卡不适用整站确认；模板、风格、结构调整、图片来源分别记录状态。全自动授权来自用户实际会话，技术 token 不代表业务批准；已授权事项不重复询问，缓存/API/QA/发布门禁保留。

### #104 全自动模式装修默认模式铁律（v6.40）

- 当用户已明确授权全自动，且 plan.md 记录实际授权出处与范围时，模版装修模式**固定=默认**：AI 在所选示例模版基础上做文字/图片/配色适度替换与局部结构调整；**禁止**宽松模式的自由重构/随意增删 section，**禁止**严格模式的"完全不动结构"。
- 覆盖「模式1 全自动（一次确认）」与「运行时对话切换全自动（v6.33）」两种全自动形态；发布上线仍按 rules #6.2 需用户明确说「发布」。
- 用户显式要求宽松/严格时以其为准，并记录 plan.md；方案预览（阶段 3）与装修执行（阶段 5）均按此约束。
- 机械门禁：`site-builder-preflight.js --stage=3/--stage=5` 校验 plan.md（全自动默认模式，或记录「用户显式指定」的宽松/严格）。

### #105 全量商品处理铁律（v6.54）

- 智能建站实际处理必须覆盖商城全部商品：商品加 tag、商品加入专辑、商品附加属性等流程一律处理全部商品，禁止只取前几百个；`--product-limit` 仅作显式降级（开发调试），正式建站会被门禁拦截。
- 报告商品总数必须为接口真实 `total`（`site-data.json` 记录 `productTotal`），禁止用截断后的已采集数量冒充总数；采集时点总数写入 plan.md。
- 分析样本可随机抽检 **200+ 个**（默认 200，`--sample-size=N` 可配），仅用于关键词/行业分析，不代表全量处理。
- 商品总数 **>5000**（`LARGE_PRODUCT_THRESHOLD` 可配）时，必须提示“商品数量非常多，商品加 tag、商品加入专辑、商品附加属性等操作耗时较长”（软提示，不阻断）。
- 机械门禁：`check-product-coverage.js` 对比接口最新 `total` 与 `site-data.json` 去重商品数，基线不完整 → 退出码 2 并提示重跑全量 `collect-site-data.js`；接入 preflight 启动检查、阶段 2b/4 checks 与 `check-build-gates.js`。
- 商品持续导入：建站期间若继续导入商品，重跑全量采集并复核归类/属性/专辑方案；基线不完整禁止进入 2b/4/发布。

### #116 首页数据选择器硬门禁（v6.69）

- 首页每个卡片数据选择器（专辑 product_collection / product_collection_products、商品 product、博客专辑 blog_collection_articles）必须绑定非空且真实存在的 id（对店铺实时实体列表校验）。
- 背景：博客卡片字段名为 `blog`（section_item_type=blog_collection_articles），按字段名 `blog_collection_articles` 匹配的绑定逻辑会漏绑，导致首页出现空博客/空专辑卡片。
- 机械门禁：`node scripts/theme/check-home-selectors.js <theme_id>`（`--all` 校验全部模板），接入 site-builder-preflight --stage=5/6 checks 与 check-build-gates 的 home-selectors 门禁；未通过禁止进入装修 QA 与发布。
- cleanup-build --auto 保留门禁所需产物（site-data.json / categories.json / collection-levels.json / stage-state.json / attribute-master* / attribute-translations.json / cases / collected），保证清理后仍可复验。

### #117 数据选择器绑定铁律（v6.70）

- 所有写入/修正数据选择器的代码必须通过 scripts/theme/data-select.js 唯一入口，禁止整体覆盖 section_item_type。
- canonical 类型见 data-select.js CANONICAL_TYPES，通用 collection 或空类型即违规。
- collection/product 选择器必须带与实体一致的 handle；section_item_data 必须为字符串（"" 允许）。
- 平台按类型注入 product_list：featured-collection 用 product_collection_products，collection-list 用 product_collection。

### #118 渲染级商品卡门禁（v6.70）

- render-check-expr.js（QA 与 check-rendered-layout 共用）断言 featured-collection / featured-product-slider 至少 1 张非占位商品卡；collection-list 带图链接；blog-posts 文章卡有标题。
- section 识别按 data-section-type / data-section-id 前缀 / class 多路兜底。
- 残留检查排除商品卡与价格/徽标元素；参考词表只保留短语（>=8 字符且含空格）。

### #120 价格过滤铁律（v6.72）

- 价格与货币相关，禁止作为属性写入：属性总表（attribute-master*）、商品 tag、商品附加属性（prodattr）、专辑侧栏 tag 过滤均不得出现 price/价格/Price Range 类内容。
- 价格区间过滤一律使用系统原生 price filter：get-all-filter-attr → get-current-filter-attr → set-current-filter-attr（工作流见 price-filter.md）。
- build-attribute-master.js 机械剔除草稿中的价格类属性（记录 priceDropped）；check-attribute-policy.js 门禁校验总表/tag/prodattr/模板/原生启用，接入 preflight 2b/4/6 与 check-build-gates。

### 阶段依赖边界

阶段显式顺序为 0 → 1 → 2 → 3 → 2b → 4 → 5 → 6。阶段3确认方案后才执行属性数据；阶段4完成标准是已核实的数据对象/关联/正文/meta/导航目标，不要求尚未创建的主题。阶段5负责本次已确认目标theme_id相关模板、布局、过滤、选择器、图片规格及真实QA；阶段6与发布前仍全部检查。只在本阶段实际范围通过后标记done，不得提前填阶段4/5状态、使用旧theme_id或删除最终gate解决依赖问题。具体命令与草稿延期契约见 [阶段依赖](./stage-dependencies.md)。

### 自定义页面体系与首页协同

按 [custom-pages.md](./custom-pages.md) 计算业务适用页面；阶段3生成 page-plan.json 并运行 check-page-plan.js --phase=plan。候选买家问题先广泛归纳再筛选，首页保留商品发现/主转化并限定问答预算，完整答案落相关页面。页面采用主题一致的多种布局，商品配图须原图参考生图，工厂/资质证据不得伪造。阶段4草稿按页隔离可并发，阶段5整合内链并逐页QA，阶段6通过 final；GMC 缺资料保留待办，其他工作继续，不能报告全站或 GMC 就绪。

### #122 GEO 结构与真人采购语言铁律

买家问题池仅是内部研究、去重与覆盖检查表，没有 100/150 条数量目标，不得直接充当页面大纲或逐条 H3。build/reuse 页面必须先固定 `reader_goal`、`voice_brief` 和 `content_flow`，再按真实顾客/采购决策路径写作，完成后反向核对 selected question 覆盖。GEO 保留在语义结构、直接答案、事实、实体、条件、内链与结构化数据中；公开语言不得关键词堆砌、连续 FAQ、统一套话或 AI 模板腔。最终 review 必须有实际 `reader_walkthrough` 并通过五项语义检查，详见 [human-centered-geo-writing.md](./human-centered-geo-writing.md)。

### 范围与同资源归并

步骤必要性、模块适用性、唯一字段负责人和失效范围以[architecture](./architecture.md)为准。清空全店tag、反复生成同一对象、无授权开插件、用发布作测试前置均不是默认建站步骤。catalog与attributes分开选择；部分修复不因门禁要求擅自扩大为全站改写。

### #121 确认后资料韧性与公共装修契约（v4.16）

经营资料缺失不能使已确认工作流整体中断，按[delivery-resilience](./delivery-resilience.md)留明确缺口和安全回读，继续可做工作，最后集中补交；completed_with_gaps可满足后续依赖但不等于全部完成。默认语言必须实时来自店铺，不用英文/工厂SEO套话。

装修公共规范以[workflow](../../theme/workflow.md)、[workflow-img](../../theme/workflow-img.md)、[navigation-layout](../../theme/navigation-layout.md)、[responsive-qa](../../theme/responsive-qa.md)为准。商品装修图原图参考AI重生、所有新使用图片真WebP与质量优先压缩；不伪造证明材料。必要容量扩展属于已批准的自适配范围，按开发流程执行；#104不禁止经过授权的合理增卡。图片/语言/菜单/三端QA不区分宿主品牌。

首页SEO由当前宿主AI按默认语言和真实商品生成，网站SEO插件set三字段后get回读并查真实head。按[交付证据契约](./delivery-review-contract.md)收口，不以文件存在、字符数量或自评分替代实际检查。
