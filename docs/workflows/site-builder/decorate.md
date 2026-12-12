# 阶段 5：模版装修（B2C / B2B，已获授权范围内的技术两步）

> **v4.16执行优先级**：经营资料缺失按[delivery-resilience](./delivery-resilience.md)继续可做工作、收尾集中補交；本文旧“任一待办即停整阶段”不适用于已安全隔离的经营资料。装修阶段共用[公共总纲](../../theme/workflow.md)及其图片/菜单/三端QA规则。最终按[delivery-review契约](./delivery-review-contract.md)留真实证据。

> 用户委托选模板、允许按商品调整卡片时，按 [图文页面规范](./visual-pages.md) 记录实际选择和模块增改依据，继续已授权工作，不重复询问。所有装修文字、图片内文字、表单和辅助文本遵循 [内容语言规范](./content-language.md)。
> 必读（v6.53）：本阶段只需读本节必读段落 + `preflight --stage` 输出的 keypoints；禁止通读无关文档（rules #102）。

> ⚠️ 对应具体装修方案已获用户确认或明确自动执行授权后，由 AI 完成技术两步，无需重复询问；遵循 [详细确认规范](./detailed-confirmation.md)，token 不代表业务批准。
> 🔒 **装修模式（v6.40，rules #104）**：全自动（plan.md 确认模式=全自动）→ 固定默认模式（示例模版基础上适度替换文字/图片/配色与局部调整，禁止宽松自由重构/严格完全不动）；精细确认 → 按确认卡展示宽松/默认/严格三种模式由用户选择。用户显式指定宽松/严格时以其为准并记录 plan.md。theme-new 调用命令不变（模式为 AI 行为指令，非 CLI 参数）。
> **页面缓存门禁**：preflight只读；在已授权的真实装修提交前运行ensure-render-preview，取得有效凭证后继续，不改变缓存开关。theme-new在Phase1/确认时的复查保留，不能以预检成功代替真正写入前检查。

## 创建新模版（新架构模版）

阶段4的数据门禁通过后进入本阶段，保留以下 theme-new 技术两段式。按 [阶段依赖](./stage-dependencies.md) 收齐本阶段延期检查：创建新主题 → 记录真实theme_id → 模板同步与template_type → 逐类过滤 → 仅处理用户明确指定的DIY页面例外 → 最终菜单树与header/footer绑定 → 图片规格 → 结构与真实QA。任一失败保留真实断点，不标记阶段5完成。

> 🚨 **图片来源（v5.0）**：按采集计划确认的 **image_mode** 执行——`website_download`：阶段 1.8 深度采集已产出 `temp/site-builder/collected` 分类素材库（images/ + content/），作为来源参考供宿主筛选、参考生图和审核；`local`：使用用户指定本地文件夹（`--local-images=<本地文件夹>`）；`ai_generate`：AI 生图（先检查宿主原生能力；否则仅用用户已配置的 Provider）。采集素材只作授权参考；正式装修按公共图片管线准备真实商品参考AI图/商家真实材料并WebP，禁止自动用样例/采集图作交付回退。完整流程见 [domain-collection](./domain-collection.md)。

> **主题策略按本轮范围**：全站新设计默认创建新架构主题；已有站局部修复可使用用户明确指定的目标新架构主题，不强制再建一个。B2C=new_default_theme，B2B=new_default_theme_b2b；旧vue架构不支持本流程AI装修。真实ID写target-theme.json，重试不重新创建。
> **🚨 新模版装修必须先保存 config/settings_data.json（v6.12.3，rules #84）**：新建模版后、装修过程中，必须 get→save `config/settings_data.json`（即使无修改也执行一次保存，确保全局配置显式写入模版、随发布生效）；保存后回读验证再发布。
> **模版选择**：方案预览阶段通过 `node scripts/theme/sample-store.js --identity=new_default_theme` 获取示例模版候选（watch/jewelry/smartlight/electronic/sapphire 等，含 header_design 与 section 数），用户确认后 `theme-new.js --template=<所选>` 使用；默认按行业推荐最匹配模版。样例源码采用 base + family + industry 内容寻址层，运行时按需物化到会话 temp。**B2C 现共 40 款**；新增 industry/engineering/construction/factory 等 16 款“公司官网型”模版（文字内容多/商品少的品牌站优先推荐）。**🚨 复杂模版降权（v6.25）**：main/boutique/parade 为低推荐复杂模版（51/32/29 blocks，sample_data.json `recommend_level="low"`），默认排除在 Top3 之外，仅用户明确要求或行业唯一强匹配才列入候选且不置顶；theme-new.js 未指定模板时自动跳过它们。
> B2B（new_default_theme_b2b）候选 19 款：solar / solar2 / solar3 / industry / engineering / construction / build_forge / laboratory / metallurgy / oil_gas / renewable_energy / factory / robotic / architecture / manufacturing / automation / abode / textile_industry / agriculture_industry（自包含于 skill 内，随包分发）；B2C 候选见 new_default_theme 目录。

1. **内部执行 theme-new.js 两段式**（仅在具体装修范围已获授权后由 AI 自动完成；token 不能替代业务批准）：
   - 第一步（生成 token）：

```bash
node scripts/theme/theme-new.js --product="<行业/建站主题描述>" [--local-images="temp/site-builder/collected"] [--template="<示例模版名>"]
```

   - 第二步（自动执行创建 → 装修 → 校验，需带第一步 token）：

```bash
node scripts/theme/theme-new.js --product="<行业/建站主题描述>" --confirm --token=<token> --brand="<品牌名>"
```

2. **theme-new.js 内部流程**（AI 无需手工逐条调用，脚本按序完成）：
   - 🚨 **品牌文案**：`--product` 描述不要重复包含品牌名（`--brand` 已自动拼入），避免生成 `FEC_FEC_WOMEN'S_FASH` 这类下划线/重复文案；装修后检查首页/header 文案无下划线堆叠与重复品牌词。
   - `theme/shop-add-theme`：按 `shop_type` 新建新架构模版（B2C=`new_default_theme`，B2B=`new_default_theme_b2b`），得到新 `theme_id`；
   - `theme/rename-theme` 重命名（行业 + 品牌）；
   - 应用示例模版（`settings_data.json` / `home.json` / `header-group` / `footer-group` / `collection.json` / `product.json`）；
   - `verify-theme.js --fix` 填充文案 → `decorate-images.js` 生成/替换图片（`--local-images` 优先本地图）→ `theme-spacing-check.js` 间距检查 → `theme-plugins.js --sync` 插件配色同步；
   - 最后 `base/reflush-shop-cache` 刷新缓存。
3. **市场预设样式（可选增强）**：如需指定市场预设样式，新建模版后用 `theme-liquid/get-market-list`（按新模版 theme_identity）→ `theme-liquid/use-market-theme-diy` 应用（覆盖布局与组件配置），随后重跑 `verify-theme.js --fix` 补文案。
4. **主题配色**：运行 `node scripts/marketing/theme-colors.js` 读取主体配置并计算页面/插件配色（见 [配色自动生成](../../popup/field.md) 规则）。

## 自定义页面内容模式

- 首页仍按主题装修流程处理；关于我们、服务条款等**新建自定义页面默认直接生成 HTML**，以 `description_json_status=2` 在阶段4创建。核心程度不能自动触发页面 DIY；系统 `/contacts` 也不新建同用途自定义页。
- 只有用户明确指定“自定义页面内容部分使用模板装修”并记录当前会话证据的页面，才进入本节 DIY 例外。所有此类页面使用**本轮已确认目标主题**的theme_id：记录 theme-new 创建响应中的真实ID；必要时用 `theme/get-shop-theme-list` 按该ID与identity复核，不凭“最新记录”猜测，不得使用店铺旧模版。
- DIY 例外流程：先运行 `content-mode-choice.js record --entity=page` → 读取模版页面类型与可添加 sections → 构建 description_json（含 sections + order）→ `get-liquid-html` 渲染 body_html → `page/create` 或 `page/update` 提交（description_json + description_json_status=1 + body_html）。无用户明确指令或无证据时不得执行；`page/create` 还会由统一 API 客户端机械阻断。
- 新架构 Liquid 模板装修细节见 [页面 DIY 工作流](../../page/workflow-page-diy.md) 与 [模版装修入口](../../theme.md)。
- 🚨 **页头子卡片铁律**：装修卡片“页头”（header-group 下 type=header 的 section）可添加的子卡片（blocks）**仅限 `topbar`（顶部栏）**；**一律禁止添加** `banner`（横幅）、`product-list`（产品列表）、`collection-list`（专辑）、`bloglist`（博客文章）、`custom_html`（自定义 HTML）等巨型菜单类子卡片（会导致鼠标悬停菜单弹出大图等异常导航行为，且这些子卡片依赖菜单数据、装修易出错）。页头功能通过 header section 顶层 settings（logo、菜单选择器、搜索、购物车等）实现，不需要巨型菜单子卡片（铁律原文见 [theme rules](../../theme/rules.md) 第 69 条，装修与模版二次开发均适用）。**应用模版后必须净化**：theme-new 应用示例模版后自动执行 `scripts/theme/sanitize-header-blocks.js` 清理非 topbar 子卡片（回读验证）。
- **品牌视觉落地**：将 logo/favicon/品牌色写入新模版 `config/settings_data.json`（loading_logo/favicon 等）与 `sections/header-group.json`（logo_text/logo/logo_mobile/logo_transparent）；**首页结构由 AI 按行业/商业模式动态设计**（B2C 示例：hero/信任/分类/热销/博客/订阅；B2B 示例：hero/产品能力/OEM 展示/案例/询盘——示例禁止照搬，结合 site-model 与装修方案确定），每页 CTA 可见。
   - **B2C 首页清单（默认遵循）**：hero / 信任条 / 商品分类 / 热销 / 新品 / 用户评价 / 促销活动 / 博客与订阅；CTA=加购/结账。
   - **B2B 首页清单（默认遵循）**：hero / 公司数据 / 产品能力 / OEM-ODM / 认证资质 / 服务流程 / 合作案例 / FAQ / 询盘入口；CTA=Request Quote/RFQ，不引导立即付款。
   - **文案参考**：优先参考采集站 `content/homepage/`（hero.md / modules.md）与 `content/pages/` 的结构与表达，结合本店数据重写（不照搬原文）。

## 装修后校验

- 渲染后的页面可访问；图片均有效（无 404）。
- 🚨 **模版文件读写规范**：`theme-liquid/get-file-content` 返回包装结构 `{file_content:{content:"..."}}`；读取时必须取 `r.data.file_content.content`（纯 JSON 字符串）；`theme-liquid/save-file-content` 的 `file_content` **只传纯 JSON 字符串**，**禁止把 get 返回的包装对象直接保存**（会导致文件嵌套包装、前台渲染异常/首页空白）；修改后回读验证 `sections` 数量与修改前一致。**推荐统一使用 `scripts/theme/theme-file.js` 的 read/write 封装**（自动解包 + 保存后回读验证）。
- 🚨 **装修卡片按族使用与核对（v6.55）**：B2C（new_default_theme）与 B2B（new_default_theme_b2b）的装修卡片不通用——主卡片大多相似但存在小差异，且各有独有卡片；新增/修改任何装修卡片必须先从**同族实际模版文件**（samples/<family>/ 或族 section schema）读取默认配置并核对 settings 键与类型，禁止凭记忆/备份手拼、禁止把 B2C 卡片用于 B2B（反之亦然）；装修后运行 `node scripts/theme/check-section-schema.js <theme_id>`（自动探测 identity，同族核对）确认零差异，`--strict` 时族内独有卡片也要求族 schema 存在。
- 首页与核心页内容与行业/品牌一致；无残留占位文本。
- **文本颜色**：图片块按明暗自适应设置 text_color/text_position（decorate-images 已内置），QA 校验文字与背景对比清晰（rules #70）。
- **顶部菜单错位检查（v6.10，rules #79）**
- **全局配置发布与正式域名复验（v6.12.2，rules #83）**
- **专辑页商品列表统一配置（v6.12.4，rules #85）**：回读 `templates/collection.json` 与全部 `collection.<key>.json` 校验 `main-collection-product-grid`（v6.38：产品列表无 `banner_promotion`、集合横幅保守方案三件套 `color_scheme`=全局主体配色方案 default_color_scheme（settings_data color_schemes 第 N 个方案，禁纯黑 dark，随全局一致）+ `image_position=top` + `layout=inside`（v6.41），运行 `node scripts/theme/check-collection-layout.js <theme_id>`） 的 `grid_columns="4"`、`sidebar="fixed"`，并抓取专辑页验证 `f-cols-4` 网格与筛选器侧栏。：装修完成并发布后，必须确认全局配置（config/settings_data.json）已随发布生效；抓取**正式域名（不带 preview_theme_id）**首页 HTML，校验 featured-collection 商品卡与博客卡片非空——预览 URL 正常不代表正式域名正常。：装修完成后检查页面顶部菜单是否错位/溢出/换行——错位则设置页头「页眉设计」为 LOGO居左（logo-left-menu-center）；仍过长按真实文字宽度缩短标签、归组或调整折叠断点，禁止两行一级导航；保存 header-group.json 后回读验证，再生成新签名 URL 检查效果；发布后正式页面另行复验。
- **图片相关性**：装修使用的采集/下载图须经 AI 识图确认与行业相关，不相关替换（`scripts/theme/verify-images.js`，rules #71）。
- **数量门槛**：featured-collection 绑定专辑商品 ≥6、博客区块文章 ≥4 且选择器已勾选（verify-theme 硬校验，不足先补齐）。
- 🚨 **图片规格生成与回填（v6.15，rules #88）**：theme-new/verify 之后、浏览器实测之前运行 `node scripts/theme/set-pcard-ratio.js <theme_id>`（商品卡宽高比按 333.txt 3.1/3.2 自动配置）与 `node scripts/builder/apply-image-spec.js <theme_id>`（专辑页 PC/平板/手机 Banner、首页列表卡、博客封面按规格生成并回填），规范见 [image-spec](./image-spec.md)。**v6.44 硬门禁**：`node scripts/theme/check-image-spec.js <theme_id>`（PC width≥1400 且 w/h∈(2,3)、手机 height≥600 且 h/w∈(1,2)，违规 exit 2）；专辑数据准备后、阶段5新theme_id可用时首次运行 apply-image-spec，禁止手工填 Banner 尺寸或复用装修图。
- 🚨 **Footer 双菜单与名称编码（v6.17，rules #90）**（并运行 `node scripts/theme/check-menu-binding.js <theme_id>` 硬检查 header main_menu 与 footer 菜单块绑定：id=s_id、editId=菜单 DB id，Header 允许 editId 空）：运行 `node scripts/builder/apply-footer-menus.js <theme_id>`（2 个菜单类型子卡片绑定 Shop/Support 两个 footer 菜单树，s_id+editId 绑定、子项不重复、标题相关），并运行 `node scripts/theme/check-name-encoding.js <theme_id>`（卡片/子卡片 name.text/lang_params 无 "?" 乱码）。
- 🚨 **首页卡片间距规范化（v6.16，rules #89）**：theme-new/verify 之后运行 `node scripts/theme/normalize-section-padding.js <theme_id>`（邻居规则：上邻不可设→pt75、下邻不可设→pb100、邻可设→50、末卡 pb100，并移除 section__flush-top/bottom），随后 `node scripts/theme/theme-spacing-check.js <theme_id> --rule=neighbor` 校验；浏览器实测（qa-rendered-visual 间距硬门禁：相邻卡片渲染间距 <60px 过窄、>220px 过松）与截图视觉复核作为最终修正依据。
- 🚨 **专辑侧栏属性过滤校验（v6.18，rules #91；v6.35 逐类）**：专辑页装修（各布局 collection.json / collection.<key>.json 的 main-collection-product-grid）完成后，回读 filter 块与对应 `attribute-master.<key>.json` 一致（值无 0 商品、无单值组、颜色属性 Color 用 color/default、filtergroup id=属性 tag id），并浏览器实测**每个大类**专辑页侧栏：点击属性值后 URL 出现 `filter_tag[]=<tagId>` 且商品列表按标签过滤、数量下降且 >0；未达标按 `sync-collection-templates.js` + `apply-collection-filters.js --category=<key>` 重建后重跑（**v6.39**：该校验已固化进 `check-collection-layout.js` 硬门禁——filter 块缺失/空 filtergroup/非法 tag id 即 exit 2，禁止缺失进入验收与发布；master 缺失时 apply-collection-filters 走 fallback 兜底，不再跳过）。
- 🚨 **装修后浏览器实测 + 截图 + 视觉排查（rules #111）**：theme-new/verify 后、交付预览前运行 `node scripts/theme/qa-rendered-visual.js <theme_id>` 完成三视口机械门禁并输出截图；随后由宿主交互浏览器检查真实页面、控制台和关键交互，宿主视觉能力审查截图。任一能力不可用时标记阻塞/未验收，不得以自动跳过冒充通过；发现问题后修复并重跑至全绿。
- 装修期间保存回读后使用新签名 URL 检查，不自动修改或清空全店缓存。正式发布后的缓存刷新见下一条。
- **装修预览**：输出带随机key的本轮目标主题预览及实际状态；未完成自定义页面/菜单时明确这是阶段预览，不叫全站交付。继续当前DAG的page-render/navigation，不回到execute从头重跑。
- **发布与缓存刷新（v6.2）**：完成全部适用验收后且**用户明确同意发布**才可发布：`theme/publish-theme`（body `{"theme_id": <新模版id>}`）；发布后立即执行 `reflush-shop-cache`——**一次调用同时刷新系统缓存与 Cloudflare 缓存**（含 CDN 页面缓存，见 [刷新缓存](../../shop-info/reflush_cache.md)），并回读 `theme/get-shop-theme-list` 确认 `is_default=1`。
- **不自动发布**：遵循 theme.md §5.10 **严禁自动发布**，只有用户明确说"发布"才调用。
- 完成当前任务证据后直接进入[验收与上线](./acceptance.md)，不回到execute重复数据或创建步骤。

## 自定义页面与首页内容协同

按 [自定义页面](./custom-pages.md)、[买家问题与首页](./buyer-questions.md)、[图文规范](./visual-pages.md) 执行 page-plan.json：共享本轮主题tokens，按用途使用不同布局；商品图作AI参考生成后绑定，真实证书不造图。首页只放预算内的短答/信任摘要并链接完整页面，保留商品发现与主行动。统一归并页面真实handle和内链，逐页桌面/平板/手机验收；待资料项继续保留，未就绪不伪标完成。
