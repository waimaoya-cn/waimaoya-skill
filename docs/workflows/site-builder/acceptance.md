# 阶段 6：验收与上线（B2C / B2B）

> **v4.16执行优先级**：经营资料缺失按[delivery-resilience](./delivery-resilience.md)继续可做工作、收尾集中補交；本文旧“任一待办即停整阶段”不适用于已安全隔离的经营资料。装修阶段共用[公共总纲](../../theme/workflow.md)及其图片/菜单/三端QA规则。最终按[delivery-review契约](./delivery-review-contract.md)留真实证据。

> **语言与图文验收**：按 [内容语言规范](./content-language.md) 核实后台当前默认语言，检查本轮全部可见字段及回读结果；按 [图文页面规范](./visual-pages.md) 逐页验证正文配图、内容对应、CTA 与桌面/平板/手机渲染。中文内部解释不等于网站违规，静态草稿不等于前台验收通过。
> 必读（v6.53）：本阶段只需读本节必读段落 + `preflight --stage` 输出的 keypoints；禁止通读无关文档（rules #102）。

> 所有建站改动提交完成后执行本阶段：链接校验 → SEO 复查 → robots/sitemap 确认 → 运营就绪检查 → 前台走查 → 缓存刷新 → 发布上线 → 多语言提示。验收通过后才算建站完成。

## 执行顺序（严格顺序）

- **正文标题层级（v6.30.5，rules #100）**：保存的自定义页面与博客正文不含 `<h1>`，首个正文标题为 `<h2>`；`div`、`section`、`figure` 等语义容器可出现在标题之前，不要求首个 HTML 标签是 H2。核查完整正文标题及最终渲染页面唯一 H1，不能只看开头标签。主题可在明确受控首屏渲染唯一 H1并停用标准重复页头，保存正文仍无 H1；详见 [图文页面规范](./visual-pages.md)。博客词数按其专用规范；自定义页面按内容覆盖与阅读任务核验。
- **正文/翻译回读用 info 接口**：博客用 `blog-article/info`、页面用 `page/info` 确认正文非空（`list` 不返回 body_html）；多语言用无头 Chrome 加载 `/cn` `/ru` 查 DOM 文本。
- **数据源与 llms 无乱码**：新生成的站点事实按目标语言输出；线上原有的合理多语言内容默认保留，不得仅因语言删除。校验无 `\uFFFD` 等替换字符；固定 info endpoint 中的 `?handle={handle}` 是必需查询规则，不得误判为乱码。
- **多语言翻译完整**：check-translations 通过（键与 master 精确一致 + 实际语言全量）；prodattr 回填后 `get-attr-all-and-items` 抽查；模板 home/header/footer 文案 lang_params 覆盖非默认语言。
- **AI 图片前台来源标签禁令**：公共写入先过 `scripts/theme/public-image-copy-policy.js`；最终页面三端 DOM 不得在标题/正文/图注/`alt`/`title`/`aria-label`/Meta/JSON-LD 中出现 AI 生成来源说明，图片视觉审核确认像素内也无来源水印。非装饰图 `alt` 仍须客观描述主体；工厂/证书/检测/客户案例等证据必须为已核验真实材料。详见 [专项铁律](../../theme/public-ai-image-copy.md)。



### 1. 链接校验

```bash
# 仅事实基线变化时刷新；验收不要无条件改写前序输入触发整链失效
node scripts/builder/validate-links.js      # 校验菜单每个子项链接可达
# 要求 ok=true；broken 必须修复后重跑
- **Footer 菜单渲染（v6.62，rules #109）**：footer 菜单块必须写入 block_order（apply-footer-menus.js 生成），并由 check-menu-binding（结构）与 check-rendered-layout/qa-rendered-visual（footer 内 collection/page 链接 ≥2）双重断言。
- **Contact 系统页（v6.63，rules #110）**：联系入口必须用系统 /contacts（url_type=9），禁止挂自定义页面；check-menu-binding 断言（违者 exit 2）。
- **B2B 菜单结构（v6.59，rules #107）**：顶部菜单必须为 Products 分组结构（Home → Products（仅一级专辑子项，url_type=2，不放自定义页面/博客等）…，禁止一级专辑平铺顶部）；运行 `node scripts/theme/check-menu-binding.js <theme_id>` 断言（阶段 5/6 与验收必跑）。
```

### 2. SEO 复查

- 对照 `temp/site-builder/seo-plan.json` 抽查：每个专辑/页面的 meta_title/meta_description 非空，`similar` 标记的页面已调整标题与描述（差异化）。
- 首页 SEO：`addons-siteseo/get` 回读，确认 seo_title/seo_description/seo_keywords 已按行业关键词更新。
- 菜单名称与落地页标题相关性抽查。
- 自定义页面按 [custom-pages](./custom-pages.md) 与 [买家问题分配](./buyer-questions.md) 检查角色适用、问题筛选、事实、首页预算与相关内链；多页布局有区别且共用主题风格，商品视觉具备参考图生图记录。
- **GEO 结构与真人采购语言**：按 [human-centered-geo-writing](./human-centered-geo-writing.md) 逐页走读。问题池只作覆盖回查，页面不得机械按问题顺序展开；底层标题/事实/实体/表格/内链保持 GEO 清晰，公开语言须自然、具体、体现条件和取舍。review.json 必须有 reader_walkthrough，并通过 geo_structure/human_readability/natural_voice/buyer_journey/question_integration。
- **页面交付门禁**：运行 `node scripts/builder/check-page-plan.js --phase=final`，逐页检查真实对象/handle、正文与审核哈希、问题与必需主题覆盖、素材来源、桌面/平板/手机证据；保留 meta/标题结构/真实内链检查。页面无统一 1500 词要求，短政策不因词少失败；审核/截图存在不等于自动证明内容真实或视觉通过。
- **GMC 与资料缺口**：按 [gmc-readiness](./gmc-readiness.md) 核查当前 Google 官方要求、网站政策/联系/经营资料和跨页一致性。缺资料时交付已完成部分并列补交项；gmcWebsiteReady 与账户/Feed/结账检查分别汇报，不能仅因页面齐全声称 GMC 通过。
- **博客校验（v6.1）**：每篇正文 ≥1500 英文词（口径同 v6.11：去 HTML 标签与实体后的全部英文词数，用 `count-words.js` 校验）、封面非空、handle 唯一无随机后缀、meta 非空、无敏感数据、与网站相关（见 [blog-content](./blog-content.md)）。
- **内容策略校验**：按page-plan真实业务角色/问题/资料与逐页交付核验，不固定英文页名、页数或要求所有B2B都是工厂。局部任务不以未授权旧内容问题逼迫扩大修改；任何缺口须明确记录。
- **询盘能力只读验收**：读取当前插件/表单状态并实际检查适用入口，不在验收中运行apply-b2b-plugins开启或覆盖配置。需要变更回operations任务并核实授权。

### 3. robots.txt 与 sitemap 确认

- robots.txt：先通过 `get-site-base-url` 返回的 `data.public_url` 公开 GET `/robots.txt`，核查成功状态及 robots 文本，拒绝 404、网络失败和 200 HTML 错误页；空白/纯注释的 `text/plain` 按空规则集记录。`addons-customfile/list` 仅作后台来源说明：系统内置文件可无该记录，后台有记录也不能代替公开核查。`verify-site.js` 只读并记录 URL、状态、内容类型与失败原因；失败时先查明原因，不因后台缺记录而自动创建或覆盖 robots。爬虫放行策略仍需单独按已授权方案检查。
- llms.txt：按 `docs/llms.md` 先读取线上现有全文再增量生成；当前宿主 AI 完成宽松语义核验并通过 `llms-content-policy.js`，确认未经说明的用户内容没有被删除。随后 `addons-customfile/create|update` 提交（type=1）；公开回读 `/llms.txt` 返回 200，合理原有内容仍在且固定 10 组 identifier + `GEO` + endpoint 完整，附加完整 URL 时域名 = `get-site-base-url` 的 `data.public_url`（不得写死）。新建文件推荐四段基础结构，已有文件不强制重排成四段。
- sitemap：`addons-sitemap/get-sitemap-info` 确认 `is_exist=true`；**系统自动生成，禁止调用 `addons-sitemap/generate`**，未生成时稍后重查（异步），勿误判失败。

### 4. 运营就绪检查（只提示，不配置）

```bash
node scripts/builder/verify-site.js
# 输出 temp/site-builder/verify-report.json：seo / sitemap / robots / llms / ops(payment/shipping/email)
# 退出码 1 = 存在阻断项（SEO/sitemap/robots/llms 缺失）
```

- 支付方式、物流方案、邮件通知未就绪：**仅在验收报告中提示用户**，不自动配置、不阻断建站完成。
- **配置环境就绪报告**：`verify-site.js` 输出的 config 段（基础四项 / notice 邮件 / goseo / gcookie / scripttag / 商品 tag / 多语言 / 多货币）逐项核对：已配置→忽略、用户提供→已设置、默认关→保持关闭、插件不存在→标注跳过；仅提示不阻断。
- robots/sitemap/llms.txt/首页 SEO 缺失为阻断项，需先补齐后重跑。

### 5. 前台全链路走查（新模版预览）

- 每个页面分别运行 `preview-url.js --path=<该页实际路径及查询参数> --theme-id=<新theme_id>`，打开当次返回的签名地址并核对 active 与本次 key；点击后的下一页须重新生成后再验收。走查：首页 → 专辑 → 商品 → 加购 → 结账页（B2C）/ 询盘入口（B2B）。
- 检查：页面 200、图片无 404、菜单全展开可达、移动端排版不溢出、核心页 CTA 可见。
- **案例库验收（用户提供网址并启用 --cases 时）**：`cases/candidate-sites.json`（seed/expanded 来源标注）、每站 `site-case.json` 分析字段齐全（industry/positioning/designStyle/coreFeatures/pageStructure/reusableSections/waimaoyaFit/recommendedPageStructure）、`case-library.json` 汇总正确（约 10 站、designPatterns、sourceConfidence）；采集页面无商品页/分类页误入。
- **采集素材库验收（用户提供网址时）**：`temp/site-builder/collected/` 下各站 `report.html` 可打开、`image_catalog.json` 有效图分类齐全（hero-banner/carousel/custom_page/blog 等）、`pages.json` 页面分类无商品页误入、装修已使用采集图且无 404；采集图仅测试/占位，交付提示上线前替换。
- **深度采集文字验收**：各站 `content/` 子文件夹（menu/homepage/pages/blog/seo/products/brand/trust/faq）已生成、`structure.json` 与 `analysis.json` 存在、`candidate-sites.json` 含 verified 探测与六维评分；AI 已补齐分析字段（industry/designStyle/qualityScore）。
- **卡片间距验收（v6.16，rules #89）**：首页各可配置 padding 的卡片按邻居规则（上邻不可设→pt75、下邻不可设→pb100、邻可设→50、末卡 pb100）设置且 `theme-spacing-check --rule=neighbor` 通过；浏览器实测相邻卡片渲染间距 ≥60px 且 ≤220px。
- **首页配图多样性（v6.68，rules #115）**：首页非图标配图全页唯一，check-image-variety.js 断言（违者 exit 2）。
- **图片源硬门禁（v6.66，rules #113）**：验收必跑 `check-image-source.js --phase=ready`（采集/AI/本地三源至少其一），并核对 plan.md image_mode 无未授权 skip；违者 exit 2。
- **装修图 webp/压缩（v6.60，rules #108）**：模板/专辑横幅/博客封面装修图必须真实WebP，尺寸按实际槽位且不放大；200KB等是质量优先的软预算，超预算留视觉/性能核验，由 check-image-spec.js 断言（违者 exit 2）。
- **图片规格验收（v6.15，rules #88）**：专辑页 Banner PC 宽 ≥1400 且 w/h∈(2,3)、手机高 ≥600 且 h/w∈(1,2)；首页专辑列表卡比例=卡片配置；博客封面宽 1200-1400 且 w/h∈(1.35,2)、每篇非空且宽高比已回填；`config/settings_data.json` 的 `pcard_image_ratio` 已按 333.txt 3.1/3.2 配置（无宽高数据时取最近预设且非 original，有宽高数据时 original）。
- **商品属性过滤验收（v6.18，rules #91）**：prodattr 开启且属性/值回读一致；商品抽样 tagIds 含属性 tag、productattr_info 非空（updated=N、failed=0）；专辑页 filter 块与属性总表一致、无 0 商品值/单值组；浏览器实测点击属性值后 `filter_tag[]=<tagId>` 生效、商品数正确下降且 >0（见 [attribute-filter](./attribute-filter.md)）。
- **专辑侧栏过滤统一复验（v6.39，无论属性管线是否跳过）**：每个大类模板文件（collection.json + 全部 collection.<key>.json）必须含「按标签筛选」filter 子卡片（`node scripts/theme/check-collection-layout.js <theme_id>` 硬门禁，缺失/空 filtergroup/非法 tag id 即 exit 2）；每个大类任选一个专辑页浏览器实测侧栏：点击属性值 → URL 出现 `filter_tag[]=<tagId>` → 商品列表按标签过滤、数量正确下降且 >0。
- **专辑布局统一与 template_type 绑定验收（v6.38，rules #101）**：全部 collection 布局无 banner_promotion、sidebar=fixed、grid_columns=4、横幅 image_position=top/layout=inside、lang_params 无乱码；各大类专辑 template_type 绑定并回读一致（`node scripts/theme/check-collection-layout.js <theme_id>` exit 0）。
- **浏览器/视觉 QA 硬门禁（v5.0.1）**：`temp/site-builder/qa/<theme_id>/qa-report.json` 存在且 layout.ok=true，`qa-1440.jpg`/`qa-768.jpg`/`qa-390.jpg` 非空；随后必须使用 Codex Chrome/宿主真实交互 Chrome 打开 `preview-url.js` 当次生成的签名 URL；每页、每视口重新导航时生成新地址并核对 active 与本次 key，以 PC、平板、手机三视口读取可见导航、主内容、各 section 标题/内容与页脚，检查控制台、图片和至少一个关键交互，并直接使用 Codex/宿主原生图片理解能力审查截图。Playwright 标签页和本地 CDP 只提供辅助证据，不能取代交互 Chrome；缺少能力时必须标记阻塞/未验收。
- **顶部菜单悬停下拉检查（v6.49，rules #87 扩展）**：qa-rendered-visual 桌面视口对每个含子菜单的一级菜单项悬停，下拉/巨幕菜单必须弹出且子链接在视口内可见（menu-hover 检查），任一弹不出即 exit 2。
- **顶部透明文字颜色检查（v6.51，rules #106）**：页头 transparent_on_top 开启时，qa-rendered-visual 对首页首屏 hero/slider 背景采样亮度，深底须白字、浅底须深字（transparent_text_color），不匹配 exit 2。
- **模版渲染实测（v6.14，rules #87）**：发布前运行 `node scripts/theme/check-rendered-layout.js <theme_id>`（1440/1280 两档），断言一级菜单单行（header ≤120px 无溢出）、首页 hero 类区块、hero 单大图无叠图、文字对比（真实背景像素测量，普通文字 ≥4.5:1、大字 ≥3:1）、无模板默认文案/非拉丁残留；失败 exit 2 需修复后重跑。
- **禁止无浏览器降级**：装修前必须检查 Codex Browser/Chrome/Computer Use/Unified Computer Use 插件、Browser MCP、Playwright 和真实启动结果；缺失则在现有授权范围内安装/启用并重载。若真实 Chrome 因沙盒、Windows ACL、权限、扩展或 MCP 状态不可用，必须修复连接并重试；独立 Playwright/CDP、纯 HTML/API/DOM 回读不能替代真实交互 Chrome 与视觉审核。确需用户重启应用或管理员解除策略时保持任务阻塞，不能判定验收完成。

### 5.5 版本记录与证据保留

- 实际高风险或覆盖写入前保存对应对象完整前值；需要版本快照时运行build-version --snapshot，核实complete=true及精确版本文件。方案文字修订不必重复全店快照。
- 验收后保留全部temp检查点/原始回读/截图供复验，不自动清理。cleanup-build --auto为保留文件的兼容检查。

### 6. 缓存刷新

```bash
node scripts/proxy/api-call.js GET /api/skill/base/reflush-shop-cache
```

- 装修、菜单、自定义文件、SEO 全部提交完成后刷新一次；`reflush-shop-cache` **一次调用同时刷新系统缓存与 Cloudflare 缓存**（含 CDN 页面缓存，见 [刷新缓存](../../shop-info/reflush_cache.md)）。

### 7. 发布上线（用户确认后）

- 所有适用机械/交互/视觉/事实验收通过后，向用户展示验收摘要与预览 URL，**用户明确同意后**执行发布：`POST /api/skill/theme/publish-theme`（body `{"theme_id": <新模版id>}`），新模版成为线上默认（is_default=1），原模版自动失效。
- 发布后再次 `reflush-shop-cache`（**同时刷新系统缓存与 Cloudflare 缓存**），并回读 `theme/get-shop-theme-list` 确认新模版 `is_default=1`。
- 🚨 遵循 theme.md §5.10：**严禁自动发布**；只有用户明确说"发布"才调用。

### 8. 多语言提示

- 本工作流以默认语言完成建站；若店铺开启多语言插件，提示用户可走多语言翻译工作流（见 [language](../../language.md)）将专辑/页面/菜单/商品翻译到其他语言。

## 完成标准

- 菜单链接 100% 可达（validate-links ok=true）
- 与行业 IA 一致性抽查：菜单类目 / 专辑维度 / 页面类型覆盖 research-ia 核心结构（来源不足时按 sourceConfidence 标注）
- SEO 复查通过（meta 非空、similar 已消除、首页 SEO 已更新）
- robots.txt 存在、sitemap 已生成
- llms.txt 存在且内容完整（固定 10 组 GEO 记录、用户合理内容保留、AI 核验记录齐全；新文件推荐四段基础结构）
- 网站基础配置（site_name/site_logo/site_ico/site_email）回读一致；logo/favicon/品牌色前后台一致
- verify-site.js 无阻断项（运营就绪项仅提示）
- 配置环境就绪报告已核对（基础/邮件/结构化数据/插件按"已配置忽略、提供才设置、默认关、缺插件跳过"原则）
- 前台走查通过（首页→专辑→商品→加购/询盘链路无阻断）
- 宿主交互浏览器验收通过（导航/主内容/各 section/页脚可识别，桌面与移动端布局、截图视觉、控制台和关键交互均通过）
- AI 图片前台文案与像素内均无生成来源标签，内部 provenance 仍完整留在会话 temp；AI 图未被用作工厂/证书/检测/案例的真实证据
- 自定义页面问题池规模有理由但无数量 KPI；正文按真人采购阅读路径组织，逐页 reader_walkthrough 与 GEO/真人语言五项审核均通过，无 FAQ 堆叠、关键词拼文或 AI 模板腔
- 预览交付与线上发布分开记录；仅用户请求发布时要求实际目标主题已为线上默认（is_default=1）
- 全站缓存已刷新

## 失败处理

- 权限错误（10000014）/ 店铺类型错误（10000025）：立即停止并反馈，不重试不换路径。
- 单项失败：修复后从对应步骤重跑；重复执行遵循幂等规则（同名专辑/页面/菜单更新而非新建）。
- 回滚先核实具体受影响对象与当前值；build-version --rollback仅生成精确版本恢复方案。按实际授权恢复本轮字段，不覆盖之后的商家编辑；重新发布旧主题也需发布授权。

> 阶段4数据检查的 `publishReady=false` 报告不能替代本页验收。阶段5延期的模板、菜单绑定、过滤、图片规格及真实QA全部完成，阶段6全量复验；发布前仍运行 `check-build-gates.js <本次新theme_id>` 全套门禁，任何未执行/失败不得视为通过。见 [阶段依赖](./stage-dependencies.md)。

### Hero 对比度的可核验测量

check-rendered-layout 与 qa-rendered-visual 共用 hero-contrast.js，在它们自身控制的本地 CDP 浏览器中采集 PNG 原图、临时隐藏标题后的背景图和恢复后的原图；此能力不能通过只允许读取 DOM 的宿主工具执行。只在本地标签页附加匹配标题的临时样式表，finally 删除；原始元素 style 属性保持不变，不调用保存 API。原生交互浏览器视觉验收仍独立保留。

证据写到本次 QA 目录 contrast-<viewport>-<time>/evidence.json，含主题、URL、视口、文字、CSS 颜色/字重/字号、Range 行框、背景图源、三张截图路径和 SHA256、自动测量结果。前后 DOM/布局/图源必须相同；恢复后的原图须逐像素相同，遮字操作不能改变行框外像素。Pillow 从背景截图的每个行框采样全部像素，按最小比值决定，不接受手填 pass、评分或最低对比。前景颜色来自原始 computed style，避免把抗锯齿边缘当文字颜色。

按 [WCAG 2.2 SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)：普通文字最低 4.5:1；字号 ≥24 CSS px，或字重 ≥700 且字号 ≥56/3 CSS px，最低 3:1。比较不四舍五入。浅底深字、深底浅字采用同一算法，白字或遮罩本身不是通过证据。

没有 Python/Pillow、标题不在视口、半透明文字、混合文字样式、滤镜/混合模式、动态背景、快照变化或恢复失败均返回未验证并阻断；不能把未知变成通过。整行框包括字间空白，最小比值可能比实际字形所需更保守；文字阴影/描边等未支持效果也可能需进一步核实。此时保留失败及原生视觉观察，不删除对比要求或填入通过分数，也不擅自改变用户批准配色。只有实际不足才处理设计；测量不覆盖整站 WCAG 或交互验收。

### 只读与范围

按[架构](./architecture.md)与[编排](./orchestration.md)的modules选择本轮验收；脚本报告scopeReady不等于全站/视觉/GMC/运营或发布通过。发现缺陷回对应写任务修复，再失效相关后代，不在验收中顺手配置。未要求发布时可以完成预览交付；缺资料可交付已完成部分和待办，但不能把待办任务标done。
