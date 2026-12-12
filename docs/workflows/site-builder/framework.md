# 阶段 3：建站框架设计 → 详细方案预览（B2C / B2B)

> 本阶段先读 [内容语言规范](./content-language.md) 与 [图文页面规范](./visual-pages.md)。网站名称/标题/正文用店铺默认语言，解释另列；菜单落地页按图文设计，模板和卡片按已授权的商品需求适配。
> 必读（v6.53）：本阶段只需读本节必读段落 + `preflight --stage` 输出的 keypoints；禁止通读无关文档（rules #102）。

## 输入

- `temp/site-builder/site-data.json`（阶段 1）
- `temp/site-builder/keywords.json`（阶段 1）
- `temp/site-builder/research.md`（阶段 2）
- `temp/site-builder/cases/case-library.json`（案例采集，可选：行业设计模式/配色/布局/可复用模块，见 [case-collection](./case-collection.md)）
- `temp/site-builder/collected/*/content/` + `structure.json` / `analysis.json`（深度采集文字素材：首页/菜单/页面/博客/SEO/品牌/信任/FAQ，供菜单/专辑/页面/博客生成参考，见 [domain-collection](./domain-collection.md)）
- `collected/*/content/seo/colors.json`（配色频率 → AI 归纳 color_scheme/visual_style；用户提供参考域名时以其配色为主 70/20/10，见 [style-collection](./style-collection.md)）
- 用户对话提交的行业/特点（阶段 1）

## 案例库参考（可选增强）

- 存在 `case-library.json` 时：首页结构与装修卡片选择**参考各站 waimaoyaFit（useExisting/needNew）与 designPatterns**（配色/布局/模块频次）；菜单/专辑/页面清单仍以 research-ia 为准。
- 推荐页面结构可从 case-library 中高频 reusableSections 归纳（hero/信任条/分类/热销/场景/FAQ/博客），结合 site-model 与装修方案动态确定（示例禁止照搬）。

## 网站定位声明（建站前置）

- 用 1~2 句话定义网站身份：**卖什么（品类/行业）→ 卖给谁（目标受众/市场）→ 凭什么买（核心差异化/卖点）**。
- 确定品牌调性（风格关键词）与主转化目标：B2C=下单，B2B=询盘/订阅；所有页面 CTA 围绕转化目标设计。
- 定位声明写入 plan.md，作为菜单/专辑/页面/文案/装修的统一依据。

## 商城菜单设计

- 第一个菜单子项是 **home（首页）**。
- **B2B 商品目录分组（rules #107）**：shopType=20 时顶部包含已确认的商品目录根节点，名称使用店铺默认语言；在方案中以 `role: "product_catalog"` 或 `product_catalog: true` 标识，英文 Products 仅作兼容回退。目录下只放真实商品专辑（url_type=2），按确认树承载二级/三级分类，不把全部呈现scope专辑强制重复放到二级；非目录的顶部一级项仍不平铺商品专辑。父集合与其子集合商品并集一致；B2C 维持 logo-center ≤5 / logo-left ≤6 上限。
- **菜单层级验收输入**：从当前已确认方案投影 `temp/site-builder/menu-hierarchy-plan.json`，保留 `header_menu`、方案源hash及用户执行授权溯源；不得用旧方案或实际结果反推批准。`check-menu-binding.js <theme_id> --plan=<方案JSON>` 可显式指定；聚合验收默认优先规范文件，其次framework-plan.json。校验逐层核对名称/顺序、真实集合ID与URL、完整成员与父集合并集；未规划为导航的精选等呈现集合无需强塞导航。计划证据不授予额外API或发布权限。
- **Contact 系统页（rules #110，v6.63）**：联系入口一律用系统 `/contacts`（url_type=9），不新建自定义联系页，也不挂自定义页面到菜单。
- **菜单生成输入**：综合“采集站聚合菜单（多站 `content/menu/menu.json` 汇总）+ research-ia.menuTree + 用户提交数据 + 本店商品数据”动态生成，禁止固定模板。
- **顶部/底部菜单分流（v6.17，rules #90）**：顶部一级菜单受 #79 上限约束（logo-center ≤5 / logo-left ≤6），超限或过挤时把页面类型子项（About/FAQ/Contact/Policies 及 Blog）移入底部 footer；Footer 用 2 个菜单树（Shop=专辑+博客、Support=页面链接），子项不重复、标题相关，见 [rules #90](../../theme/rules.md)。
- **链接类型约束**：菜单链接仅 home / collection / page / blog / external（url_type 1/2/6/4/8 等），**一般不直接链商品详情页与单篇博客**；每个子项必须挂真实链接。
- 菜单数量合理、层级清晰：**一级菜单上限由所选示例模版样本的 header_design 决定**——先用 `sample-store.js --materialize={示例模版}` 物化到会话 temp，再读取 `sections/header-group.json`：`logo-center-*`（logo 居中）→ 一级 ≤5；`logo-left-*`（logo 居左）→ 一级 ≤6；保守优先取 5（过长会导致导航换行）。该上限记入 plan.md 菜单节，execute 菜单批1 按此执行；**新模版在装修阶段才创建**，批2 时回读新模版 header_design 校验修正；二级/三级承载细分。
- **多维度专辑（GEO tag 式）**：除按商品常规大类外，可按材质/风格/场景/用途/规格等维度建跨品类专辑，**一个商品可加入多个专辑**。⚠️ **维度由 AI 按当前行业动态确定**（服装可能是材质/风格/场合；手表可能是材质/机芯/表带/场景；工厂零件可能是材质/强度/认证/应用），上述 Dim 名为示例**禁止照搬**；结合 research-ia.topCollections / collectionDims 与本店商品数据归纳。
- **每个菜单子项必须挂真实链接**；菜单选择器（Header `main_menu` 与 Footer `type=menu` 子卡片）绑定规范：`section_item_param.id`=菜单树 s_id、`editId`=菜单 DB id（Header 可空）、`section_item_data` 留空，见 [rules #90](../../theme/rules.md)，装修后运行 `node scripts/theme/check-menu-binding.js <theme_id>` 校验：专辑（url_type=2 指向专辑 id）或自定义页面（url_type=6 指向页面 id）或固定链接（1/7/9/10/11/12）；**禁止建无链接的空菜单项**。
- 菜单名称与点击进入后的页面标题相关。
- 参考 research.md 的菜单模式，结合本店商品/专辑/页面实际数据生成（不照搬）。
- **菜单映射（来源标注）**：按 research-ia.menuTree 的行业类目树映射到本店专辑/页面——已有→复用，缺失→新建或并入相邻项；方案预览标注“结构来自行业调研 / 本店数据驱动”。
- **基于现有菜单树 merge 后提交**：方案 items 只描述"目标菜单"；提交前运行 `node scripts/builder/merge-menus.js --plan=temp/site-builder/menu-plan.json` 自动合并现有菜单（同名子项复用旧 id、未涉及旧子项自动保留、`removed:true` 才删除），输出 `menu-payload.json` 后再 `menu/create|update`，杜绝全量替换误删。
- **menu-plan.json 生成链路**：方案确认后，AI 将"目标菜单"写入 `temp/site-builder/menu-plan.json`（`{ "menus": [{ "name": "...", "translate_type": 3, "items": [{ name, url_type, url_value, object_id, object_title, child[], removed? }] }] }`），作为 merge-menus.js 输入；与 plan.md 菜单节保持同步（同名已存在 → 更新）。- **URL/handle 变更规划 301**：若专辑/页面 handle 与旧数据不同，方案中列出"旧路径 → 新路径"映射，执行阶段用 `redirect/create` 建立 301（见 [url-redirect](../../url-redirect.md)）。
- **robots.txt 规划**：方案中给出 robots 规则（允许 AI crawler 抓取），执行阶段用 `customfile/create` 落地（见 [customfile](../../customfile.md)）。
- **merge 决策规则**：头部/尾部导航（s_id=1/2，不可删除）优先基于现有树合并；业务域明确新增时可新建独立菜单树；方案中每个菜单标注"沿用并修改 / 新建"。

## 商品专辑

- 先分析商品数据（site-data.json.products），按行业/品类/价格带归纳专辑。
- **专辑双源驱动**：以 research-ia.collectionDims（行业专辑维度：品类/材质/风格/场合）为校验主轴，结合本店商品数据填充；维度专辑按行业习惯命名（不自造分类）。
- 专辑 → 商品归类（专辑下加入对应商品）→ 专辑挂到菜单，**一条线贯通**。
- **专辑描述格式（rules #114，v6.67）**：描述 body_html 仅用 `<div>/<p>` 段落、剥离标签后文字 ≤500、禁止 ul/li/h2 等其他标签；生成后必须通过 `scripts/collection/description-rule.js` 校验。
- 已有合理专辑保留；新增专辑按需创建。
- 每个专辑**最少 4 个商品**（不足时并入相邻专辑，或在方案中标注空专辑风险）；专辑需生成描述正文与 SEO meta（标题/描述/关键词），不只建壳。
- 重点/热销商品优先进首页可触达的专辑与菜单。

## 自定义页面清单

- 页面清单 = site-model.ia.pageTypes（AI 按行业/商业模式动态确定，参考 research-ia.pageTypes）+ research-ia.contentTopics（内容页：Blog/FAQ/对比/行业知识），每页带内容大纲来源。默认策略：
  - **所有新建自定义页面默认直接使用图文 HTML**：在内容阶段生成语义化、响应式 `body_html`，以 `description_json_status=2` 创建；核心页、政策页和重要性都不能自动触发页面模板装修。
  - **模板装修仅是用户明确指定的例外**：只有用户原始指令明确要求自定义页面内容部分使用模板装修时，才记录会话证据并把对应页面标为 `render_stage5`，进入 [页面 DIY](../../page/workflow-page-diy.md)。其余页面不得由 Agent 自行选择 DIY。直接 HTML 仍须满足图文规范和真实浏览器 QA，不能降级为纯文字墙。
- **自定义页面质量规范**：按 [custom-pages](./custom-pages.md) 的业务/商品/问题覆盖与图文设计验收，不统一要求 1500 词；handle 查重、事实与语言检查仍保留。
- 自定义页面创建后挂载到菜单对应子项。
- **handle 唯一性**：同一页面/专辑/博客**禁止重复创建**（重复会导致 handle 冲突、系统自动追加随机后缀）；创建前用 `node scripts/builder/entity-lookup.js <page|collection|blog_collection> <handle>` 查重（已存在 → 走 update），**禁止 delete+create 重建**（删除后 handle 可能仍被占用）；创建后检查 handle 不含随机后缀（如 `faqs-65b70a5a`），有则用 `page/update` / `product-collection/update` / `blog-collection/update` 修正为干净 handle，并同步菜单链接。
- **页面类型动态确定**：按 [custom-pages](./custom-pages.md) 和 [GMC 资料核验](./gmc-readiness.md) 建 page-plan.json，逐页定义业务角色、采用/复用/待资料/不适用、事实与缺口；按 [买家问题](./buyer-questions.md) 建立与业务复杂度相称的内部问题池并筛选、分配主答案页与首页预算。问题池没有数量 KPI，不能充当文章大纲；逐页先按 [GEO 结构与真人采购语言](./human-centered-geo-writing.md) 固定 reader_goal/voice_brief/content_flow，主题一致但页面布局按内容差异化。以 check-page-plan.js --phase=plan 检查，不能把待资料页伪标已完成。
- 每页定义**主搜索意图**（信息 / 对比 / 选择 / 方案 / 购买），与长尾词分配一致。

## SEO/GEO 设计要求（贯穿本阶段）

- **每页主题单一**：一个专辑/页面只聚焦一个细分主题（品类/场景/价格带），避免一页多主题。
- **长尾关键词分配**：运行 `node scripts/builder/seo-plan.js --research=temp/site-builder/research-ia.json` 生成页面级 SEO 方案（seo-plan.json，行业内容主题回流为新增指南/FAQ/对比页）；每页分配不同长尾词，页面间 meta 差异化（similarTo 标记的页面必须调整标题/描述）。
- **页面相关性**：页面标题、描述、正文与菜单名称/专辑内容强相关。
- **业务数据分布**：商品数据落商品详情、品类数据落专辑、公司/服务/行业数据落自定义页面，首页只放核心定位与入口。
- 完整规则见 [SEO/GEO 优化指南](./seo-geo.md)。

## 首页 SEO 拟稿

按行业关键词拟：seo_title / seo_description / seo_keywords（参考 siteseo 现有基线，建站完成后更新）。

## 图片来源规划（assets-plan）

自定义页面的商品视觉由原商品图作为参考进行 AI 生图，登记 source → generation → output；真实证书/工厂资料不生成式重造。此分支优先于下方全站通用图片来源优先级；详见 visual-pages.md。

- 框架确定后生成**完整**图片来源规划（覆盖现有 + 规划新增对象）：

```bash
node scripts/builder/site-assets.js [--site-dir="temp/site-builder/collected"] [--local-dir="<本地图文件夹>"] [--ai=0|1] [--mode=site|local|ai] --plan=temp/site-builder/framework-plan.json
# framework-plan.json：{ "collections": [{ "title": "..." }], "pages": [{ "title": "..." }] }（规划新增专辑/页面标题）
# 输出 assets-plan.json：每张图来源 site / local / ai / skip
```

- **首页配图多样性（rules #115，v6.68）**：首页非图标配图全页唯一（同一图 ≤1 次），门禁 check-image-variety.js 断言，违者 exit 2。
- **图片源硬门禁（rules #113，v6.66）**：进入框架/装修前运行 `node scripts/builder/check-image-source.js --phase=ready`，采集/AI/本地三源至少其一可用，违者 exit 2。来源须符合用户实际选择；用户拒绝同行图片时不得自动转为 website_download。先按宿主显式能力契约核实原生 AI 能力（无外部 Key 不等于无生图能力）；仍缺允许使用的素材时，在详细方案中披露缺口，不绕过门禁。
- 图片来源优先级：**用户指定网址采集（site）> 本地图（local）> AI 生图（ai）> 无图（skip）**；
- **装修图 webp/压缩（rules #108，v6.60）**：装修回填图（采集/本地/AI/商品来源）必须转 webp 并按 workflow-img.md 压缩目标压缩；门禁 check-image-spec.js（webp 格式 + ≥1600px 体积 ≤200KB+50% 容差）。用户提供网址时先执行 `collect-site-images.js` 采集（见 [image-collection](./image-collection.md)）；skip 项在方案与验收中标注"缺图"。
- ⚠️ **采集前置**：用户提供网址时，阶段 1.5（发现）→ 1.7（确认）→ 1.8（深度采集）必须先于本阶段完成（`collected/` 与 `cases/` 是本阶段 assets-plan 与案例库参考的输入）；尚未采集时先补执行再生成 assets-plan。
- **--mode 对应 image_mode**：website_download→site、local→local、ai_generate→ai；选定源无图时按原链降级并在方案标注。

## 方案预览（业务二段式第一段）

**必读 [详细确认规范](./detailed-confirmation.md)，按 [完整报告模板](../../../prompts/site-builder-confirm.md) 提交。** 以下表格是核查摘要，不是可直接发给用户的完整方案。对话内给实质结论，并附全部专辑/完整菜单/页面内容/首页模块/SEO-GEO/实际变更明细。当前只选择模板时提交详细模板报告，其余状态不自动确认；已有同范围授权不重复索取。

完整展示后仅请求本轮仍需用户决定的事项：

| 类型 | 内容 |
|------|------|
| 新建 | 将新建的专辑、自定义页面、菜单/菜单项 |
| 修改 | 将修改的菜单项、页面 SEO、首页 SEO |
| 保留 | 已有且合理、不动的内容 |
| 删除 | 默认无（不删除已有数据）；如有建议删除需明确列出 |
| 图片来源 | assets-plan.json 摘要：site / local / ai / skip 数量；用户提供网址时含采集站点清单；skip 项在验收中标注"缺图" |
| 参考网站与图片模式 | 分别列计划状态（已确认/待确认/用户拒绝）、实际有效站点/页面数、来源链接与结论；文字/结构/图片分别列，计划数不能当作实际完成数 |
| 模版选择 | 按店铺类型使用 `sample-store.js --identity=<new_default_theme 或 new_default_theme_b2b>` 获取真实候选，逐候选展示官方图/预览、header_design、实际 section 顺序、能力/占位内容、适配依据、必须增改的结构与影响；模板选择只锁定用户实际确认的事项；**全自动（plan.md 确认模式=全自动）下装修模式=默认模式并展示（rules #104），中途恢复人工确认则按 theme.md 三模式选择** |
| 配色方案与视觉风格 | 已确定时展示 color_scheme（primary/secondary/accent/background/text/button）+ visual_style；用户暂缓风格则明确待定，不把模板自带配色当作已确认；参考域名配色按用户选择及 [style-collection](./style-collection.md) |
| 采集图片路径 | 展示 `temp/site-builder/collected` **绝对路径** + 分类统计（hero-banner/carousel/section-banner/custom_page/blog 等 + 总数），作为 `--local-images` 直连目录，用户确认 |
| 插件与网站信息 | 确认阶段可填写：品牌名/logo/favicon/site_email、消息通知（收单邮箱/SMTP）、GA ID、goseo 开关、gcookie、多语言/多货币、自定义 JS、商品 tag；未填写的在**模版完成后再次提示提交**（不阻断，见装饰预览交付） |
| 建议清理 | 标记的垃圾/测试/重复数据（默认不删，仅在方案中列出，用户可勾选清理） |
| 系统与插件配置缺口 | 基础四项（logo/邮箱/当前默认语言/当前货币）+ notice 邮件五项+SMTP + gcookie（默认关）+ 多语言/多货币（默认关）+ 自定义 JS + 商品 tag + B2C 运费逻辑 + 支付（手动）——**已配置忽略、用户提供才设置、插件不存在跳过** |
| 商品数据优化 | **默认不处理**（保持商品数据不变）；用户要求时 AI 重写标题/描述/meta/handle（长尾 SEO + GEO，handle 100% 唯一）——见 [商品优化规范](./product-optimization.md) |
| 商品数据处置 | 真实商品保留 / 演示·测试商品标记（默认保留，用户可勾选清理）；无商品空店模式说明 |
| 运营就绪基线 | 支付/物流/邮件当前状态（只提示，不配置）；缺口在验收阶段再次复查 |

> 用户确认完整具体执行范围后进入 [阶段 4](./execute.md)，同范围不再逐条询问；仅选择模板时继续完成本地方案，不自动批准风格、整站写入或发布。
> **模版选择在方案预览中确认**（行业候选列表 + header_design 布局上限），执行阶段 `theme-new.js --template` 使用所选模版；未填写的插件/网站信息在模版完成后以"待补充清单"再次提示提交。
> 把报告版本/路径、用户实际回复或已有授权出处、具体已确认项、暂缓项和已执行状态写入 `temp/site-builder/plan.md`，供按范围执行与幂等续跑。
> 预览需包含**合并后的菜单结构摘要**（merge-menus 输出）与发布时间线（装修预览 → 用户确认 → 发布上线）。
> **归属与幂等**：本工作流新建/修改的对象在 plan.md 记录（名称+id）；用户原有同名对象（非本工作流创建）默认保留不动，不因"同名已存在 → 更新"被误改；仅方案明确"修改"的对象才更新。
