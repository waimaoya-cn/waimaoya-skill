# Common Issues And Solutions（装修/开发经验库）

> 按问题类别速查，**装修/开发前先读本节**。每条 = 问题 → 原因 → 解决 → 预防规则。
> 详细轮次复盘见 `lessons.md`；铁律见 `rules.md`；本文件是"现象 → 答案"的索引，优先复用。

## 1. 渲染/显示类

### 1.1 装修后台 iframe 下自研 section 不显示（直接访问正常）
- **问题**：普通预览正常，商家后台模版装修 iframe（URL 带 `oseid=` / `template_type=home`）里卡片空白/塌陷。
- **原因**：装修模式下 `{% sectionblock %}` 给每个 block 外包 `<div class="section_block_id_xxx">`（display:block），插入 grid/flex 容器与卡片之间。grid 行高/flex-basis 作用在包装器上，卡片（img absolute / aspect-ratio）无撑高 → 宽高塌陷为 0。
- **解决**：容器 CSS 加 `> [class^="section_block_id_"] { display: contents; }`，让包装器布局透明。
- **预防**：**所有用 `{% sectionblock %}` 且父容器是 grid/flex 的自研 section 必须加兜底**；新 section 写完必须在实际后台编辑器 iframe（`oseid`）验证字段联动和包装器。此项不附加渲染凭证；完整前台效果另由生成器生成新签名地址并核对 active/key，两项不能互相替代。

### 1.2 footer `custom_css` 用 `@media` 不生效（整块被丢弃）
- **问题**：footer-group.json 的 `custom_css` 里写 `@media` 包裹规则，前台完全不生效。
- **原因**：`| card_custom_css: section.id` 过滤器会把 `@media` 错误前缀化为 `.section_id_footer-xxx @media ...`（无效语法），浏览器丢弃整个 @media 块。
- **解决**：关键布局规则写成**顶层规则**（不用 @media）；桌面/移动差异放到独立 assets CSS 文件。
- **预防**：凡经 `card_custom_css` 的字段，禁止用 @media 包裹规则。

### 1.3 footer 底部法律菜单不渲染
- **问题**：footer_bottom_menu 填了菜单数据，前台不出法律链接。
- **原因**：`section_item_param.id` 填了菜单**数据库 id**（如 770），服务端实际按**菜单树 s_id**（该菜单的 s_id=22）拉取。
- **解决**：id 填 s_id；`section_item_data` 保持 `""`（服务端按 s_id 拉取）。
- **预防**：绑定菜单/专辑等数据选择器前，先查 API 返回的 `s_id` 字段，不用数据库主键。

### 1.4 HTML 特殊字符在富文本字段被转义
- **问题**：copyright/description 里写 `<br>` 显示成字面量。
- **原因**：字段输出时 HTML 被转义。
- **解决**：多行文本用 `\n` 换行 + CSS `white-space: pre-line`；不要写 HTML 标签。
- **预防**：富文本类字段先确认是否允许 HTML（`| language` 输出会转义），需换行用 pre-line。

### 1.5 电话/链接被全局 `a{display:block}` 挤成多行
- **问题**：footer contact 电话链接换行、排版松散。
- **原因**：全局规则 `.xxx .f-footer--block-content a { display:block }` 影响所有链接。
- **解决**：目标区域 `a { display:inline !important; white-space:nowrap }`。
- **预防**：改样式前先查全局 a 规则；块内链接如需同行显示必须显式 inline + nowrap。

## 2. 样式/选择器类

### 2.1 CSS 类名凭记忆写 → 不生效
- **问题**：按猜测的选择器写样式，页面无变化。
- **原因**：实际渲染类名与预期不同（如 `.social-media-links` 非 `.f-social-links`、`f-slide__content` 非 `content-wrap`）。
- **解决**：先用 `--dump-dom` 或 CDP 确认真实类名再写选择器；改完回读验证规则存在。
- **预防**：写 CSS 前必验证类名；`getComputedStyle` 确认命中。

### 2.2 覆盖主题规则需要高特异性 + !important
- **问题**：自定义 CSS 覆盖不了主题样式。
- **原因**：主题规则特异性更高（如 0,4,0 盖过 0,2,0），两条都 !important 时比特异性。
- **解决**：先用 CDP `getComputedStyle` 找匹配规则的 selectorText 与特异性，用更高特异性（+1 类）+ !important 覆盖。
- **预防**：覆盖规则前先算特异性；CSS 类名验证后写。

### 2.2b footer custom_css 生成的选择器特异性是 0,3,0，assets CSS 必须用 :root body 前缀覆盖
- **问题**：在 bluetti-custom.css 写 @media 移动端规则 `body .f-footer--middle .f-footer--block-custom_text { width:100% !important }`，手机端仍是 6 列 65px 挤在一起（footer-group.json custom_css 顶层规则 width:16.6666% !important 生效）。
- **原因**：footer custom_css 经 | card_custom_css: section.id 处理后选择器变成 .section_id_footer-xxx .f-footer--middle .f-footer--block-custom_text（特异性 0,3,0）；assets CSS 的 body 前缀只有 0,2,1，两边都 !important 时比特异性，内联 custom_css 赢。
- **解决**：assets CSS 移动端规则用 `:root body .f-footer--middle .f-footer--block-custom_text`（特异性 0,3,1，必然压过 0,3,0）+ !important。
- **预防**：凡要覆盖经 card_custom_css 的 section 顶层规则，先算特异性：.section_id_xxx 前缀 = 1 个类；body/html 元素前缀不够，必须 :root body 或更高。

### 2.2e 无 AI 配置 + 无本地图时：跳过图片生成（v4.5 修订）
- **问题**：模版装修用户既没配置 AI 生图、也没指定本地图片文件夹 → 图片空缺。
- **原因**：decorate-images.js 的 AI 生图前置检查未通过时优雅降级只跳过 AI 图，没有替代图片来源。
- **解决**：图片来源仅两种——AI 生图、本地图片文件夹。无 AI 配置 + 无本地文件夹时，**跳过图片生成**（不报错、不中断、不抓网图），文案/配色/专辑绑定等其余流程照常完成。
> ⚠️ **智能建站全自动模式例外（v6.58）**：site-builder 全自动（用户授权）下，无 AI/本地图时改用研究链参考站采集图（website_download，`--local-images=collected`），仅采集失败才跳过；见 domain-collection §1.7。
- **预防**：装修前先判定图片来源（用户规则 v4.5）：AI 生图 > 本地文件夹；都没有则跳过图片生成。AI 生图模型为可选配置：初始安装/装修时仅提示、不强制提交；`fetch-site-images.js` 行业站抓图已废弃，仅当用户逐字明确要求且书面确认测试/占位用途时才可执行。
### 2.2f 页头（header）卡片禁止添加巨型菜单子卡片（只允许顶部栏）
- **问题**：装修/复刻时给页头卡片添加 `banner`（横幅/巨型菜单）子卡片，前台出现"鼠标悬停菜单弹出大图"的不合理导航行为。
- **原因**：header section 的 blocks 支持 `topbar` / `banner` / `product-list` / `collection-list` / `bloglist` / `custom_html` 六种子卡片；其中后五种是巨型菜单（mega menu）类，会在菜单悬停时渲染大图/内容弹层，不符合普通商城导航习惯，且依赖菜单数据结构、装修易出错。
- **解决**：页头卡片只添加 `topbar`（顶部栏）子卡片；已存在的巨型菜单子卡片按用户要求移除或停用。
- **预防**：任何模版装修/二次开发，页头子卡片一律只用 `topbar`（rules.md #69 铁律）；页头其余能力（logo/菜单/搜索/购物车）通过 header section 顶层 settings 配置，不新增子卡片。
### 2.2d swiper 轮播卡片（swiper-wrapper 直接子元素必须是 .swiper-slide）禁止用 {% sectionblock %} 包裹
- **问题**：bluetti-blog（博客轮播）在商家后台装修模式（oseid iframe）下，swiper-wrapper 直接子元素变成 `<div class="section_block_id_article_1">`（无 swiper-slide 类），swiper 不初始化、卡片不显示；普通预览正常（无 oseid 时 sectionblock 不输出包装器）。
- **原因**：装修模式下 `{% sectionblock block_key %}` 给每个 block 外包 `<div class="section_block_id_xxx">`（display:block），插在 swiper-wrapper 与 a.swiper-slide 之间。Swiper 要求 wrapper 的直接子元素带 `.swiper-slide` 类，包装器破坏了该结构。
- **解决**：**swiper/横向滚动类卡片不要用 sectionblock 包裹 slide**，与系统卡片 slider/press 一致：swiper-wrapper 直接输出 `<a class="swiper-slide ..." data-index="{{ forloop.index0 }}">`（press 用 data-index、slider 用 data-slide）。子卡片选中/编辑联动靠 `data-section-id`（section 级）+ `data-key`（叶子元素）+ slide 上的 `data-index`。
- **预防**：新开发轮播/横向滚动卡片，先确认容器直接子元素必须带 slide 类；`{% sectionblock %}` 只用于 grid/flex 普通布局（配 `display:contents` 兜底），绝不可包在 swiper-slide 外层。写完必须用装修 URL（oseid）验证 swiper-wrapper 直接子元素是 slide 标签。
  - **装修联动重初始化（swiper 卡片专属）**：装修模式编辑字段失焦后，`iframeGetDataFn` 会用服务端新 HTML `replaceWith` 整个 section，swiper 不会自动重初始化。系统做法（press.js/slideshow.js）：卡片 JS 监听 `__THEME_BLOCK_SELECT_EVENT__` 事件（check-mode-iframe-methods.js 的 `cardUniqueConfiguration` 在每次编辑后必派发，带 `detail.index`/`target.dataset.index`），事件回调里**先幂等重初始化 swiper**（`el.classList.contains('swiper-initialized')` 判断 + 旧实例 `destroy(true,true)`），再 `slideToLoop(index)`。slide 元素必须带 `data-index="{{ forloop.index0 }}"` 供后台定位。
### 2.2c footer custom_text 列手机端默认是折叠手风琴，不要用顶层宽度规则锁死列数
- **问题**：footer 装修 custom_css 写 `.f-footer--middle .f-footer--block-custom_text { width:16.6666% !important }`，手机端 6 列全部 65px 挤在一起、菜单乱。
- **原因**：footer 区块手机端（≤767px）官方行为是手风琴折叠单列（.f-accordion--item-content max-height:0，点击标题展开）；顶层 width 规则绕过断点，把折叠列也锁成等宽多列。
- **解决**：桌面/移动差异必须放独立 assets CSS（card_custom_css 会破坏 custom_css 里的 @media）；移动端用 :root body 前缀恢复 width:100%，保持折叠手风琴默认。
- **预防**：footer/任何 section 的 custom_css 只写所有断点一致（顶层）规则；断点差异一律进独立 assets CSS，并验证手机/平板/桌面三端。
### 2.3 图标提取漏元素（SVG 只抓 path/polygon）
- **问题**：从原站提取 SVG 图标后形状残缺（如人物无头）。
- **原因**：图标含 `<ellipse>`/`<circle>`/`<rect>` 等元素，正则只抓了 path/polygon。
- **解决**：`matchAll` 覆盖 path / polygon / ellipse / circle / rect / polyline / line 全部元素类型并按属性重建。
- **预防**：提取 SVG 前先统计元素类型；用 CDP 核对渲染出的元素数量。

### 2.4 图标颜色不对（currentColor 继承）
- **问题**：fill="currentColor" 的图标颜色偏灰、不够黑。
- **原因**：currentColor 继承卡片 color（如 #404040）。
- **解决**：图标显式 `fill="#000"`。
- **预防**：需要固定颜色时不用 currentColor，显式 fill。

### 2.5 grid/flex 高度不对齐（左侧留白）
- **问题**：左大图 + 右两小图的网格，右列总高超过左图，左图下方留白。
- **原因**：右侧小图用了正方形比例（aspect-ratio:1/1），两图+gap 超过左图高度。
- **解决**：右侧小图用横向长方形（如 aspect-ratio:2.13/1），使右列总高 = 左图高；用 CDP 量左图高与右列 bottom 对齐。
- **预防**：grid 多行布局先算各列总高；用 `getBoundingClientRect` 断言底边对齐，不靠视觉猜。

## 3. 数据/字段类

### 3.1 data-key 缺失 → 后台装修改字段预览空白
- **问题**：后台改配置项，中间预览直接空白。
- **原因**：新 section 字段没加 `data-key`（卡片级 `data-key="settings.xxx"`、子卡片级 `data-key="blocks.{{ block_key }}.xxx"`）。
- **解决**：每个可编辑字段的显示标签加 data-key；textarea 也加 + `| language`。
- **预防**：新 section 必加 data-key；改完在后台装修验证一次联动。

### 3.2 数据选择器绑定错误（菜单/专辑）
- **问题**：绑了菜单/专辑前台不渲染或渲染空。
- **原因**：id 用错（数据库主键 vs s_id）、section_item_data 填了数组被服务端忽略。
- **解决**：查 schema-values.md 权威格式；id 用 s_id；section_item_data 保持 ""。
- **预防**：绑定前读 schema 文档 + API 真实返回值。

### 3.3 save=200 但线上未变
- **问题**：保存成功但前台还是旧版。
- **原因**：页面缓存（page_full_cache / page_sections_cache）或 Cloudflare。
- **解决**：保存回读后，由 `preview-url.js` 生成凭证＋新随机 key 的地址，并核对实际页面 `active` 与本次 key；静态资源另查版本号，发布后正式地址另行复验。
> **渲染预览检查**：通过 `node scripts/theme/ensure-render-preview.js` 确认当前店铺可领取预览凭证；不调用 cache-set，不更改整页或局部缓存开关。每次查看效果由 `preview-url.js` 生成凭证＋新随机 key 的地址，并验证实际页面预览状态和随机 key。接口不支持或凭证无效时停止预览验收，禁止自动关闭缓存兜底。详见 `docs/theme/page-cache-gate.md`。

## 4. JS/注入类

### 4.1 主题 JS 不执行/不加载
- **问题**：写好的 JS 前台无效果。
- **原因**：注入通道不对（addons-scripttag 被禁、script_tag filter 收集到 jsBlocks、内容被转义）。
- **解决**：**唯一正确通道 = `file-content-save` 创建 `assets/*.js` + `asset_url | script_tag`（或直接 `<script src>`）**；每个卡片独立 js/css 文件；禁止 custom-content 写 JS。
- **预防**：先做 2 分钟最小标记脚本验证再上大段代码；保存后回读。

### 4.2 `</script>` 带反斜杠导致 JS 报错
- **问题**：注入脚本保存后页面 JS SyntaxError。
- **原因**：构造字符串时为防 HTML 闭合写了 `<\/script>`，被原样落库。
- **解决**：最终存储必须是标准 `</script>`；构造时用拼接（`'</' + 'script>'`）。
- **预防**：保存后回读验证；大段代码先 `node --check`。

## 5. 验证/工具类

### 5.1 qwen 视觉误判（Cookie 遮挡 / 深灰字 / 对齐）
- **问题**：qwen 说"缺失"/"没对齐"，但 DOM 实际正常。
- **原因**：Cookie 条遮挡底部、深灰小字对比度低、lazy 图未加载、视觉模型对像素级对齐不稳定。
- **解决**：截图前移除 fixed 遮挡条（`el.remove()`）；以 CDP `getBoundingClientRect`/`getComputedStyle` 为准；图片用 `img.complete && naturalWidth>0` 判断。
- **预防**：视觉问题先数值断言（间距/对比度/对齐），qwen 只做参考；截图前清理遮挡。

### 5.2 headless 截图 lazy 图不加载
- **问题**：截图里图片区域空白。
- **原因**：`loading="lazy"` 图片在 headless 下未触发加载。
- **解决**：滚动到目标后等待，或强制 decode/滚动后再截；用 img.complete 判断。
- **预防**：验证图片加载用 CDP 检查，不靠截图。

### 5.3 环境坑（PowerShell/编码/Chrome）
- **问题**：中文乱码、截图黑边、进程残留。
- **原因**：PowerShell UTF-16 输出、`--screenshot` 只截视口、Chrome 进程残留。
- **解决**：JSON 一律 node writeFileSync utf8；截图用视口内滚动分区；先杀残留进程。
- **预防**：见 lessons.md §5 完整清单。

## 6. 流程/规范类

### 6.1 CSS/JS 必须独立文件（铁律）
- **问题**：section 里内联 style/script 污染源码。
- **解决**：`file-content-save` 创建 `assets/<type>.css/.js` + `asset_url` 引入；`{% style %}` 仅输出 schema 变量值。
- **预防**：新卡片开发第一步就建独立 css/js 文件。

### 6.1 装修联动三件套与动画类铁律（后台装修可用性）
- **问题**：自研 section 后台装修点不到卡片 / 编辑文字不联动 / 内容消失。
- **原因**：缺三件套（data-section-id / sectionblock / data-key）之一；或用了"初始隐藏+一次性 JS 初始化"动画类（bb-reveal），装修 replaceWith 后新 DOM 无 is-in 且 JS 不重跑 → 内容永远隐藏。
- **解决**：三件套齐全 + 禁用一次性初始化隐藏动画类（用系统 `f-scroll-trigger animate--` 或保持可见）。
- **预防**：开发自研 section 前必读 `liquid/check-mode.md`（rules.md H.60-63 / dev.md 铁律 8-9）；装修 URL 下用 `api.get` 调 `/api/init/get-section-html` 验证新 HTML 不含隐藏类。
- **data-key 位置铁律**：必须放在只含字段值的叶子元素（H2/H3/P/SPAN/A/DEL），禁止放卡片容器 `<a>`/`<div>`（`$el.html()` 会整卡替换丢图片）；每个 language_input 字段都要有 data-key，图片字段不加。
### 6.2 新 section 完整落地清单
1. `assets/<type>.css`（独立文件）
2. `sections/<type>.liquid`（schema + data-key + sectionblock + `> [class^="section_block_id_"]{display:contents}` 兜底）
3. `templates/home.json` 注册（替换位置 + 删旧 section）
4. `docs/theme/schemas/{identity}/<type>.json`（装修管线识别）
5. 普通预览 + 装修 URL（oseid）双验证

### 6.3 素材提取：拼接图裁剪
- 原站"一张宽图"可能含多个视觉单元（左/右上/右下）。需要独立素材时：下载 → 按比例裁剪 → 上传 waimaoya（image_name 必须带扩展名）→ 回填 CDN URL。

### 6.4 多轮复盘去重原则
- 同一类问题（如菜单样式、qwen 局限）出现多次后，**合并为一条通用规则**写入本文件，轮次细节留在 lessons.md 作背景。

### 6.5 装修编辑器"单卡片预览"不执行 JS（动效误判）
- **问题**：jarallax 视差、swiper 轮播等依赖 JS 的效果在编辑器单卡片预览看不到 → 误判"没生效"。
- **原因**：装修编辑器预览模式不执行 JS；效果只在正常预览页/发布后可见。
- **解决**：动效类以生成器输出的完整签名预览页为准验证（核对 active 与本次 key）；编辑器预览只验证结构/字段联动。
- **预防**：开发动效卡片时在交付说明中标注"需在正常预览页查看"，不要反复在编辑器预览返工。

### 6.6 全局 .f-bg-lazy 覆盖内联背景图（换封面不生效）
- **问题**：卡片封面/背景换图（装修中）不生效，内联 background-image 被压掉。
- **原因**：全局 CSS `.f-bg-lazy { background-image: none !important; }`，懒加载 JS 未移除类之前背景不显示；编辑器预览不触发懒加载。
- **解决**：封面元素去掉 `f-bg-lazy` 类（内联背景直接生效），或改用 `data-bg` 方案。
- **预防**：新卡片背景图不用 f-bg-lazy + 内联 background-image 组合；规范见 section-dev-conventions.md §4。

### 6.7 区块重渲染后 JS 不重新初始化（jarallax 等）
- **问题**：编辑器修改配置重渲染区块后，视差等效果失效；需刷新浏览器才恢复。
- **原因**：jarallax 等只在 DOMContentLoaded 初始化一次；__THEME_SECTION_LOAD_EVENT__ / shopify:section:load 不保证派发。
- **解决**：用 document.body 上的 MutationObserver 监听新增 `.jarallax` 等节点 → destroy 后重建（封装为通用初始化工具）。
- **预防**：所有依赖一次性初始化的效果接入该机制；规范见 section-dev-conventions.md §6。

### 6.8 dialog-video 多实例重复绑定（同时弹多个弹窗）
- **问题**：同一页面多个使用 dialog-video 的卡片会渲染多个实例，每个都给所有 [data-video-play] 绑定 → 点击同时开多个弹窗。
- **解决**：dialog-video 改为页面级单例（页面底部只渲染一次，全局复用播放绑定）。
- **预防**：新卡片引用 dialog-video 前确认全页单例；规范见 section-dev-conventions.md §6。

### 6.9 Swiper 异常宽度（如 3.35e+07px）
- **问题**：accordion-reviews 等场景渲染出 width:3.35544e+07px 异常宽度。
- **原因**：Swiper 未初始化完成时对隐藏/宽度异常容器做宽度计算。
- **解决**：初始 HTML 用纯 CSS 给 swiper-slide 定宽；初始化前检测 container 可见且宽度有限，未初始化完成不触发宽度计算。
- **预防**：轮播卡片初始 HTML 必须好看（慢网/JS 禁用也不乱）；规范见 section-dev-conventions.md §3。

### 6.10 移动端 Swiper 被全局 66vw 规则影响
- **问题**：自研轮播移动端布局异常（图片竖排/只显示一行）。
- **原因**：全局 `@media (max-width:767px){.swiper-container:not(.swiper-initialized) .swiper-slide{min-width:66vw;flex:0 0 auto}}` 影响。
- **解决**：自研轮播外层避免用全局 `.swiper-container` 类，或显式覆盖该规则；移动端用 Swiper（禁止自写轮播 JS、禁止 CSS 兜底模拟）。
- **预防**：开发前查全局 swiper 规则；规范见 section-dev-conventions.md §3。

### 6.11 修改必须基于最新线上版本 + 保存后刷缓存
- **问题**：基于本地旧缓存修改 → 改错版本；保存后不刷缓存 → 预览看不到。
- **解决**：每次修改 get → 改 → save 原子操作（禁止本地旧缓存）；保存回读后，由 `preview-url.js` 生成凭证＋新随机 key 的地址，并核对实际页面 `active` 与本次 key。
- **预防**：见 section-dev-conventions.md §7；修改前先 theme-status.js 确认目标主题与 develop_tree。

### 6.12 主题副本内容不自动同步（复制/发布主题）
- **问题**：复制/发布新主题后，旧主题装修成果不出现，造成"内容丢失"困惑。
- **原因**：主题副本之间内容不自动同步；发布主题切换（is_default）不迁移装修内容。
- **解决**：复制/发布主题前提示"装修成果不随副本迁移"；用 theme-status.js + 主题列表核对目标主题；如需同步先备份旧主题文件再复制。
- **预防**：任何主题操作先确认当前发布主题（is_default=1）与目标 theme_id；文档见 dev.md §1。
