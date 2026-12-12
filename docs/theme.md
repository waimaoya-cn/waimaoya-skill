# 模版装修（Theme Decoration）

> **v4.16公共契约**：独立装修和智能建站共用 [统一执行模型](./theme/workflow.md)、[图片管线](./theme/workflow-img.md)、[动态导航与承载](./theme/navigation-layout.md)、[三端细节QA](./theme/responsive-qa.md)。最新公共契约覆盖下文相冲突的历史尺寸/两行导航/未审图回退/清空缓存说明；智能建站的缺资料续办由其编排层负责。


> **智能建站例外（详细材料）**：智能建站使用 [详细确认规范](./workflows/site-builder/detailed-confirmation.md) 与 [完整报告模板](../prompts/site-builder-confirm.md)，下文普通局部装修的精简卡不能替代整站报告。业务方案确认与脚本 token 分开；用户先选模板时，不提前确定颜色/风格或自动批准整站写入。

> 🎯 **装修入口**。收到"装修/美化/换主题/套用风格"类请求时按本文件执行。
> 🌐 **整站复刻（输入 URL 1:1 复刻样式，仅限自有站点）→ [`workflow-ree.md`](./theme/workflow-ree.md)**
> 🔧 二次开发（改代码/新增卡片/改结构）→ [`dev.md`](./theme/dev.md)。
> 📋 统一执行模型 → [`workflow.md`](./theme/workflow.md)；铁律全集 → [`rules.md`](./theme/rules.md)。
> 💡 **装修前必读实战经验（快速避坑）→ [`lessons.md`](./theme/lessons.md) · 问题速查 → [`common-issues.md`](./theme/common-issues.md)**
> 🎨 **视觉质量标准（图片背景/文字配色/字号/间距 + 三端验收）→ [`visual-quality.md`](./theme/visual-quality.md)**

## 目录导航

```
theme.md                  本文件（装修入口：模式/三段式确认/执行流程骨架）
rules.md                  主题铁律全集（A-G，装修+开发共用）
workflow.md               统一执行总纲（10 步模型 + 护栏 + 分阶段策略）
dev.md                    二次开发入口
tools.md                  工具速查（脚本用途/参数）
lessons.md                实战经验与教训（脚本 bug / 视觉审查清单 / 快速工作流）
common-issues.md          装修/开发问题速查库（问题→原因→解决→预防）
workflow-copy.md           复刻模式确认（风格/高度/像素三模式 + 二阶段门禁，入口强制）
workflow-ree.md            像素级复刻流程（URL → 蓝图 → 四层 QA；动效/对比度数值断言）
visual-quality.md         视觉质量标准（图文配色/字号/间距 + PC/平板/手机三端验收）
workflow-img.md           图片处理管线
color-design.md           配色体系（18 字段模板 + 节奏 + checklist）
file-tree.md / config.md / layout.md / section.md / snippets.md / templates.md / locales.md
header-footer.md          头部/底部配置
section-card-guide.md     装修卡片使用指南（推荐子卡片数/默认值）
section-config-gotchas.md Section 配置陷阱与字段对照
section-design-guide.md   Section 视觉设计与组合
sections/                 装修卡片特性库（87 张卡片特性/宽度模式/SEO/GEO/组合规则；入口 docs/theme/sections/index.md；评分脚本 scripts/theme/select-section-combination.js）
layout-recipes.md         排版配方库（40 主题 home 序列速查）
theme-styles.md           24 套经典预置样式 + 16 款公司官网型
css-guide.md / css-patterns.md   CSS 指南/招式库
liquid/                   Liquid 语法（basics/tags/filters/advance/schema/）
api/                      模版管理 + 装修 API（19+ 个）
schemas/                  装修卡片 Schema 总结（B2C 104 / B2B 97，extract-theme-schemas.js 从 liquid 生成）
samples/                  预置模板库（B2C 40 主题 / B2B 19 主题）
```

> 🔴 **先判断店铺类型**：B2C（`shop_type=10`）→ `new_default_theme`；B2B（`shop_type=20`）→ `new_default_theme_b2b`。混用会导致 API 级错误。
> 🎨 族独有卡片（v6.96/6.97 目录实测）：B2B 独有 `background-slider`、`page-header`（`service-swiper` 为历史残留引用，不生成 schema，宽容处理）；B2C 独有 `product-bundles`、`custom-review`、`affiliate-*`（9 张）+ 系统卡 header/annoucement/footer。其余主卡片两族大多相似但存在小差异（settings 键/默认值），**必须按族使用与核对**（check-section-schema）。图片尺寸/字段映射用 `scripts/theme/image-sizes.js` / `block-image-fields.js`（自动按 identity 区分）。

## 装修模式（控制 AI 自由度）

> 用户未指定 → **默认模式**。首次涉及模式选择时展示三种模式的实际改动边界（见 `prompts/theme-confirm.md`）；已有选择无需重复索取。智能建站详细程度依 detailed-confirmation，不以短模式说明代替整站方案。

| 模式 | 触发 | 特点 |
|------|------|------|
| 🌴 宽松 | "宽松/自由发挥/创意" | AI 可调配背景色、增删 section、调整结构；效果不稳定 |
| ⭐ 默认 | 未指定时默认 | 示例模版 + 配色微调 + 文字/图片/数据选择器更新；默认保留结构，用户已授权的结构调整按下述开发边界执行 |
| 🔒 严格 | "严格/保守/最小改动" | 只替换文字和图片，不改任何配色；最稳定 |

**按商品适配**：用户委托 AI 选择真实示例、允许按商品调整装修卡片时，直接记录选择与理由、结构调整范围，并执行既有开发子流程；不为保留样例而编造工厂、客户、评价或数据。智能建站的图文内容及适配验收见 [visual-pages](./workflows/site-builder/visual-pages.md)。这种授权不改变模板库导入方式，也不跳过技术门禁或允许发布。

**冲突处理**：用户指定配色 + 严格模式 → 提示"严格模式无法更改配色，是否切换默认模式？"；未指定模式 → 默认，不询问。
> 🔒 **智能建站全自动模式（plan.md 确认模式=全自动）强制默认模式**（site-builder rules #104），禁止宽松/严格；用户显式要求时以其为准。

## 模板库装修模式

> 用户提交了**模板库（模版中心）模版 id** 时触发（与宽松/默认/严格是不同维度：本模式决定模版从哪来）。
- 用 [center-add-shop](./theme/api/center-add-shop.md) 导入 → 取 `shop_theme_id`（必须是正整数并用创建前后列表核实；旧服务返回 `true` 时只能用唯一新增同 identity 记录，有歧义则保留检查点待核验）→ 验证 `identity` 以 `new_` 开头（否则退出）
- 🚨 **总纲：全程使用导入模版自身**（读它自己的 home.json/settings_data.json/*-group.json），**绝不加载/套用本地 samples**
- 卡片结构完全不动：只改文字/图片 + 微调配色；**decorate-images 必用 `--images-only`**；不改数据选择器绑定/block color_scheme/文字色/HTML
- 失败即退出：`code != 200` → 报错退出，不重试、不改走标准流程
- 专用确认模板：`prompts/theme-confirm-theme-center.md`

## 确认流程（三段式：0 能力检查 / 1 收集+计划 / 2 确认卡，不可跳过）

> 普通局部装修设计原则：**确认卡承载用户必须拍板的决策点及具体改动**；产品画像紧凑展示；长说明（三种模式/三种翻译）默认一行标注、按需展开。所有决策写入 `temp/_theme_plan.json`（实体状态，支持增量修改与中断恢复）。

### 第 0 段：系统能力检查（自动）

```bash
node scripts/base/check-config.js
node scripts/proxy/api-call.js GET /api/skill/theme/get-addons-theme-list
```

返回中存在 `identity` 以 `new_` 开头的项 → 继续；否则终止并提示"店铺没有新架构模版，不支持模版装修"。

### 第 1 段：收集信息 + 写入计划

- 🚨 **必填仅一项：商品信息**（卖什么）。其余全部有默认值，**一行列出，不逐项展开长说明**：

| 决策项 | 默认值 |
|--------|--------|
| 模版选择 | 新建（或用户指定 theme_id / 模板库 id） |
| 装修模式 | ⭐ 默认（宽松/严格按需说明） |
| 配色/风格 | 自动匹配行业（用户指定则用） |
| 多语言 | 不翻译 |
| 本地图片 | 无（宿主声明原生生图时无需外部 AI Key；用户也可提供本地图片文件夹） |

- AI 丰富化产品画像（紧凑 8 维：品类/客群/风格/卖点/场景/关键词 + 至少 2 选填；禁价格），一句提示用户核对。
- **写入计划**：`node scripts/theme/theme-plan.js init <theme_id> --product="..." [--mode=...] [--template=...] [--translate=...] [--local-images=...] [--colors=...]`
- 匹配 Top3 示例模版（B2B 19 个全列）写入计划 `top3`。

### 第 2 段：确认卡（硬性阻断点）

- 普通局部装修输出**精简确认卡**，具体改动及未决项不可省略；智能建站必须改用完整报告（装修展示模板 `prompts/theme-confirm.md` / `-theme-center.md` 按需引用）：
  1. 复述（1 行）
  2. 产品画像（紧凑 6-8 行）
  3. 决策点表：模版（推荐 Top3 + 理由 1 行）/ 模式 / 配色倾向 / 翻译 / 本地图片 / 专辑（复用 or 新建）/ **结构/开发调整**（默认否；勾选"允许结构调整"后，装修中可嵌入开发子流程）
  4. 按当前明确展示范围理解用户“确认/继续/执行”；有同范围既有授权不重问。仅选模板只记录模板选择，不能据此设置整站 `confirmed=true`；完整装修范围获确认后才记录执行状态
- 确认依据必须是用户会话中的实际授权与上下文；不能用脚本 token、报告自填状态替代，也不能忽略已有授权。铁律零自检清单见 `rules.md`。

### 确认后（增量修改）

- 执行阶段读取 `temp/_theme_plan.json`；用户追加指令（如"换成粉色/换 surfboard"）→ `theme-plan.js set colors=xxx template=xxx` → 只更新对应决策项，**不重跑确认**。
- 中断恢复：plan 文件即 checkpoint（配合 `workflow.md` G.40），`theme-plan.js get` 恢复现场。

## 执行流程（用户确认后，按 workflow.md 10 步模型执行）

> 装修前运行 `node scripts/theme/ensure-render-preview.js`，确认可领取短期凭证。不要更改全店缓存开关；每次真实预览都通过公共脚本生成新地址并校验页面状态，详见 `theme/page-cache-gate.md`。

> 每步的完整细节与铁律编号见 `rules.md`；图片管线见 `workflow-img.md`；工具见 `tools.md`。

### 执行中混合开发

- 装修执行中若需**结构调整**（加/删/重排 section、改 schema、改 CSS/snippet）→ 按 `workflow.md`「开发子流程」执行：授权 → 备份 → 小步改 → 校验 → 影响检查 → 回主流程。
- 仅配置值调整（文案/配色/图片/数据选择器）→ 留在 §5，不需要进开发子流程。

### §5.0 创建/确定模版
- 模板库模式 → center-add-shop（失败退出）；用户给了 theme_id → 直接用；否则 shop-add-theme（按 shop_type 选 identity）→ 比较创建前后 shop-list，只接受唯一新增的同 identity 记录；不取最大 id
- 🚨 验证 identity 以 `new_` 开头；**创建后立即重命名**（`{颜色} {商品}-{品牌}`）；重命名后**回读 shop-list 验证名称无乱码**（铁律 §44）

### §5.1 匹配模版（模板库模式跳过）
- B2C → `samples/new_default_theme/_index.json`（40 个，行业/色调/section 数/block 数多维度打分；含 16 款公司官网型模版）；B2B → `new_default_theme_b2b/_index.json`（19 个全列）
- 标准模式必须推荐 **Top3** 并给出匹配度（可附 1-2 个备选）；B2B 例外（19 个全列）
- **🚨 复杂模版降权（v6.25）**：`main`（51 blocks）/ `boutique`（32）/ `parade`（29）为 `recommend_level="low"` 复杂模版（sample_data.json 已标记），**默认不出现在 Top3**，不得置顶；仅当用户明确指定（`--template=main`）或行业唯一强匹配时列入候选并标注"❌ 复杂模版，除非用户要求"。theme-new.js 未指定模板时机械兜底自动跳过这三个（优先 normal 模版）。

### §5.1.1 专辑准备（不可跳过）
- 列出专辑 → 复用匹配专辑（商品 ≥10 且主图有效）→ 否则创建专辑 + 添加商品；不足时按真实商品量选更合适卡片，不为凑数创建虚假商品

### §5.2 写配色方案
- 从 sample 的 `settings_data.json` 复制 `color_schemes` 作为起点 → 扫描所有引用 → 三区节奏分配（顶 badge-*/default / 内容 default+scheme-* 交替 / 底 footer）→ 每个被引用 key 按 18 字段模板填写（`color-design.md`）→ 不创建新 key → 保存后回读验证

### §5.3 写 home.json
- 基于匹配模板修改，结构不动（铁律 A.1）；可改：文案/图片/collection/product ID/color_scheme 引用；禁止改 type/order/block 数量/结构参数
- slider 严禁 video_slide；ID 必须来自真实 API；保存后回读检查中文编码（`\ufffd`）

### §5.4-5.6 子页面 / header / footer
- 子页面 `color_scheme` 引用名通常不变（值已在 §5.2 覆盖）；header 保持 `default`、公告栏保持 `badge-hot`、footer 保持 `footer`；改品牌促销语/版权

### §5.7 填充文案 + 收集图片需求
> 🚨 **内容质量（v6.102，规范见 [content-quality.md](./theme/content-quality.md)）**：写文案前必须先走 8 阶段流程——获取店铺上下文 → 商业模式分析（B2B 工厂/批发/DTC/零售）→ 页面策略 → **模块角色定义（module_goal / customer_question / content_angle）** → 内容生成。**同一 section 每张卡片必须回答不同买家问题、用不同内容角度；同页相似度 >70% 重写；Feature/Card 描述 ≥40 词、About ≥150 词；禁无事实营销词（high quality/best/excellent…）；未确认事实（年限/面积/认证/客户名）一律不写，占位用明显占位符**。生成后按评分（<80）自检优化。
> 💡 **效率优化**：模版文件读取优先走分层缓存（`scripts/base/file-cache.js`，L1 schemas 本地 / L2 develop_tree / L4 API 实时）。判断"文件是否二次开发"用 `node scripts/theme/theme-status.js <theme_id>`（一次 file-tree 全量清单，**不要逐个 get-file-content 读 is_system**——`is_system` 官方定义只表示"系统模版文件(true)/用户新建文件(false)"，不代表修改状态，与二次开发是不同维度）；再配合 `check-schemas-vs-api.js <theme_id>` 决定哪些 section 读本地 schemas、哪些走 API。改动前备份用 `theme-snapshot.js <theme_id> --dev`（只快照开发模块文件，秒级完成，替代超时的 `--all`）。
- 用 `fill-text.js`（禁止硬编码 section 类型假设）→ 三层扫描图片字段（schema image_picker / CSS 背景 / custom-content HTML）→ 图片任务清单写入 `temp/_img/theme-<id>/`（decorate-images.js 实际输出目录）
- 🚨 **子卡片（blocks）一并填充**：文案与图片不只在 section 级 `settings`，多数卡片的内容在**子卡片** `sections.<id>.blocks.<block_id>.settings` 中——slider 的每个 slide（`title`/`subheading`/`description`/`background`）、collection-list 的每个分类、icon-box 的每个图标、featured-collection 的专辑选择器都是 block 级。填充与扫描必须遍历全部 blocks（fill-text.js 已覆盖；手动改 JSON 时逐 block 检查，不得只改 section 级）。

### §5.8 一键装饰
> 🚨 **默认模式硬门禁（v6.103，rules #110）**：图片/文字必须与示例模版保持一致——示例未配置的图不新增、示例未配置的文字不新增；示例已配置的图/文字必须替换且长度落在示例字长 0.5x~2.0x。theme-new 装修后自动运行 `check-image-parity.js` + `check-text-parity.js`（违规 exit 2），decorate-images 带 `--template` 时自动跳过示例未配置的图字段。

> 🚨 **宿主原生媒体能力（v4.10.1）**：先读取 `host-capabilities.js` 的显式能力契约。宿主声明图片理解/生图能力时直接使用；未声明时才使用用户已配置的外部 Provider/视觉适配器。禁止依据 Agent 名称猜测能力；脚本只输出结构化任务并接收结果回填。
```bash
node scripts/theme/decorate-images.js <theme_id> --confirm --product="<商品类型>" [--local-images=<文件夹>] [--images-only]
```
- `--product` 必传；模板库模式加 `--images-only`；🚨 **重生前只失效受影响槽位的旧图片hash，保留原图和证据**——包括改 `--product`、换本地图、换模板三种情况，否则 AI 会复用旧图

- 🎨 **图标来源（rules #80）**：小图标链路 = Iconify（三方）→ AI 生图 → 本地图 → 跳过记录缺图；**严禁自生成几何图形占位**；装修后用 `check-header-menu.js`（页眉菜单护栏）与 `cleanup-geometric-icons.js`（存量几何图标清理，默认 dry-run）
### §5.9 自检
> 🚨 **宿主交互浏览器最终验收铁律（rules #111/#113）**：装修完成后先运行 `qa-rendered-visual.js` 取得三视口机械检查与截图，再使用 Codex Chrome/宿主真实交互 Chrome。每个页面、每个视口导航或再次验收前，用 `preview-url.js` 生成新签名地址，实际页面必须为 active 且 key 与本次地址一致。必须读取可见导航、主内容、各 section 标题/内容与页脚，检查 PC/平板/手机布局、图片、控制台错误并完成至少一个关键交互；截图交给宿主原生图片理解能力审查。Playwright/CDP 是辅助证据，不能替代真实交互 Chrome；缺少能力时标记阻塞/未验收，不得报告完成。
- `verify-theme.js`（含**模板默认文案残留 / 模板默认图未替换 / 空数据选择器**三项，覆盖 section 与 block 级）
- 🚨 **专辑商品主图检查**：先运行 `node scripts/theme/check-product-images.js <collection_id>` 检查 URL/404/空图，再由宿主图片理解能力或外部视觉适配器抽查错图与行业相关性
- 🚨 **相邻卡片背景色交替间距检查**：`node scripts/theme/theme-spacing-check.js <theme_id>`（不同背景衔接处两侧各 ≥40px、建议 50px，衔接 ≥80px；同背景不检查）——**间距以确定性数值断言为准，宿主视觉用于发现观感问题，不替代数值检查**（lessons §6.5）
- 🚨 **视觉审查（任何模式必做，最终验收标准=视觉好看）**：宿主交互浏览器截图首页与关键分区 → 宿主视觉能力审查 → 逐项修复 → 重新加载并截图复查，直至通过。详见 rules.md §32 与 `prompts/local-images.md`
- 浏览器逐 section **逐子卡片**检查（配色/图片/文字/间距/专辑商品，5 轮修复上限；清单见 workflow.md §5）

- 🚨 **顶部菜单错位检查（v6.11 / rules #79）**：三端截图确认顶部菜单不错位/不溢出/不换行；运行 `node scripts/theme/check-header-menu.js <theme_id>` 核对页眉设计上限——错位 → 页眉设计=LOGO居左（logo-left-menu-center）；仍过长 → 按真实文字宽度缩短标签/语义分组/调整折叠断点，禁止两行一级菜单；修改后保存并回读 header-group.json、刷新缓存
- 🚨 **中断恢复**：每完成一个阶段更新 `temp/_theme_task.json`（阶段/theme_id/文件清单/快照位置）；中断后先读该文件恢复现场；theme-new另保存theme/_creation_checkpoint.json，新建结果不明时先对账，不重新创建

### §5.9.5 插件配色同步（必做）
- 🎨 **插件配色机制（用户确认）**：这几个插件**都有自己的配色选项**（后台可单独设置），同时**其中一部分颜色会被模版全局配置的配色影响**——sync 的目标是让两者一致：把插件自己的颜色字段设为当前主题色，未单独设色的部分自然跟随全局配色。
- 装修完成后检查并同步前端插件配色与当前模版主题色一致：
  ```bash
  node scripts/theme/theme-plugins.js <theme_id> --check   # 检查 4 个插件存在 + 开关状态
  node scripts/theme/theme-plugins.js <theme_id> --sync    # 存在且开启 → 配色同步主题色
  ```
- 覆盖插件：**购物车悬浮栏(fixedcart) / Cookie意见征求(gcookie) / 商品浏览记录(prodviewed) / 商品购买弹幕(barrage)**
- 🚨 prodviewed（商品浏览记录）：文档注明颜色**仅对 vue 模版生效，新架构 liquid 模版(mirox/birox)走全局配色方案** → 只检查状态，不单独 set 颜色
- 同步逻辑：fixedcart/gcookie/barrage **先 get 完整配置 → 只改颜色字段 → set 全量**（避免清空其他配置）；颜色取自 `settings_data.json color_schemes.default`（背景/按钮/文字/边框/副文字）

### §5.10 发布（严禁自动）
- 🚨 **开发/装修完成后不发布**：交付模版 ID 和 `preview-url.js --path=/ --theme-id=<id>` 的预览生成方式（短期地址仅用于当次浏览器，不进入长期报告），**等用户确认没问题后**，用户明确说"发布"才调 shop-publish；
- 🚨 **装修预览与正式发布分开**：装修查看效果不自动刷新全店缓存。发布后按用户实际授权及发布工作流处理 `reflush-shop-cache`，再验证无凭证的正式地址；已有授权不重复询问，未授权的发布或配置变更不得执行。
- ⚠️ 注意：`theme-new.js` 一站式脚本会在流程末尾自动刷新缓存；**手动分步流程**（本文档 §5）必须显式询问，不自动刷新

### §5.11 多语言翻译（可选）

> 🚨 **启用多语言 ≠ 自动翻译**：装修时只填默认语言（如英文）、`lang_params` 留空，前台其他语言会**回退显示默认语言**（`| language` 找不到时回退 `text`）。是否翻译**取决于用户是否给翻译指令**，AI 不得自作主张翻译。用户确认翻译后才走下方流程：

```bash
node scripts/theme/translate-text.js <theme_id> --mode=smart   # 收集
# AI 翻译 → temp/_translate_result.json
node scripts/theme/translate-text.js <theme_id> --apply         # 应用
```

## 参考

- 规则：`rules.md`（A-G 全集）· 执行模型：`workflow.md` · 开发：`dev.md` · 工具：`tools.md`
- 图片：`workflow-img.md` · 配色：`color-design.md` · 陷阱：`section-config-gotchas.md`
- Liquid：`liquid/` · API：`api/` · 卡片指南：`section-card-guide.md` · 排版：`layout-recipes.md` · 风格：`theme-styles.md`
