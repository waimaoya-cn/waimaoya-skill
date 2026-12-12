# Section 卡片开发约定模板（v6.29，吸收 birox B2B 用户反馈）

> 适用范围：模版二次开发新卡片 / 复刻 custom_required 新组件 / 已有卡片增量修改。
> 本文件是"第一次就做好"的约定清单，开发前先读；铁律原文见 `rules.md`，坑位索引见 `common-issues.md`。

## 1. 文字标签必须带 data-key（装修联动命门）

- 每个可编辑文本字段的**叶子元素**（H2/H3/P/SPAN/A/DEL）加：
  - 卡片级：`data-key="settings.字段名"`
  - 子卡片级：`data-key="blocks.{{ block_key }}.字段名"`
- **禁止**放在卡片容器 `<a>`/`<div>` 上（`$el.html()` 会整卡替换丢图片）。
- textarea 也要 `data-key` + `| language`；图片字段不加 data-key（走重渲染）。
- 校验：装修 URL（oseid）下 CDP 遍历 `.section_id_<cardID> [data-key]`，断言每个元素 tag∈{H2,H3,P,SPAN,A,DEL} 且 `querySelector('img')===null`、`children.length≤1`。

## 2. B2B 链接约定（仅 new_default_theme_b2b / birox）

- B2B 卡片链接 a 标签必须带：`{% if 链接.url_type == 728 %} data-open-ask-question{% endif %}`（触发询盘弹窗）。
- B2C 模版不套用此约定。

## 3. 轮播（Swiper）约定

- **一律用主题通用**：`{{ 'swiper-bundle.min.js' | asset_url | script_tag: defer: 'defer' }}`（必要时补 `swiper-bundle.min.css`）。
- **禁止自写轮播初始化 JS**：只允许自写"除初始化外的逻辑"（点击切换、数据绑定等）。
- 移动端判断用主题约定：`__THEME_GLOBAL_OBJECT__.config.mqlMobile` / `matchMobile` / `unmatchMobile`。
- 自研轮播外层**避免使用全局类** `.swiper-container`（会被全局 `@media (max-width:767px){.swiper-container:not(.swiper-initialized) .swiper-slide{min-width:66vw}}` 影响导致移动端布局异常），或显式覆盖。
- **初始 HTML 必须纯 CSS 定宽**（swiper-slide 给默认宽度），避免 Swiper 未初始化/初始化失败时卡片堆叠无宽度、或异常宽度（如 3.35e+07px）。
- 编辑器"单卡片预览"不执行 JS：swiper/jarallax 效果在该预览看不到，**以正常预览页/发布后为准**，不要误判"没生效"。

## 4. 图片与占位

- 未配置图片时**不渲染图片与占位图**：图片/封面块一律 `{% if 图片字段 != blank %} ... {% endif %}` 包裹。
- 封面背景图**不要用 `.f-bg-lazy` 类 + 内联 background-image**：全局 `.f-bg-lazy{background-image:none!important}` 会覆盖内联背景，懒加载 JS 未移除类前背景不显示（编辑器预览尤其明显）。用 `data-bg` 方案或去掉 f-bg-lazy。

## 5. 默认值与配置项统一

- 新增卡片要有**合理默认值**（每个字段都填默认，含默认配色方案；未配色时给合理底色如 `#191A1A`）。
- 文字大小统一用**下拉"小/中/大"**（禁用滑块）；模块级统一配置 + 子 block 级可覆盖。
- 展开/自适应宽度**不写死像素**（用 max-width 过渡随内容）。
- 补"容器类型"通用配置（container / container-fluid）。
- 视频播放按钮：仅当配置了视频链接才渲染（`{% if 视频链接 != blank %}`），禁止渲染空链接按钮。

## 6. JS 生命周期（编辑器重渲染）

- 依赖 DOMContentLoaded 一次性初始化的效果（jarallax 视差等），编辑器重渲染区块后**不会自动重跑**（__THEME_SECTION_LOAD_EVENT__ / shopify:section:load 不保证派发）。
- 通用机制：`document.body` 上的 **MutationObserver**，监听新增 `.jarallax`/swiper 等节点 → destroy 后重建；封装为可复用初始化工具函数。
- dialog-video 弹窗组件**必须页面级单例**：整页只渲染一次（多卡片共用），避免多个实例重复绑定 `[data-video-play]` 导致同时弹多个。

## 7. 修改铁律

- **每次修改基于最新线上版本**：get → 改 → save 原子操作，禁止基于本地旧缓存。
- 保存后回读，并由 `preview-url.js` 生成凭证＋新随机 key 的地址，并核对实际页面 `active` 与本次 key。不为装修预览关闭缓存或清空全店；CSS/JS 等资源单独核对版本。
- 改动范围严格限定：用户点名"只改某个 class/区域"时，**只动指定范围**，不顺手改其他。
- 合并卡片以**用户指定基准**为准（如合到"服务风格"），不自行换基准。

## 8. 新卡片落地清单（复用 common-issues §6.2）

1. `assets/<type>.css`（独立文件，禁内联）
2. `assets/<type>.js`（需要时；swiper 用通用引入，自写仅业务逻辑）
3. `sections/<type>.liquid`（schema + data-key + sectionblock + `> [class^="section_block_id_"]{display:contents}` 兜底）
4. `templates/home.json` 注册（替换位置 + 删旧 section）
5. `docs/theme/schemas/{identity}/<type>.json`（装修管线识别）
6. 普通预览 + 装修 URL（oseid）双验证；动效类以正常预览页为准
