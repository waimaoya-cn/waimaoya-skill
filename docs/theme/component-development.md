# 装修卡片开发（Theme Component Development）

> 面向"新增装修卡片（section）"的二次开发规范。适用新架构 liquid 模版（mirox / birox）。
> 目标：让 AI 能快速、无冲突地开发新卡片，并自动接入装修管线（文案填充 / 图片装饰 / 多语言）。
> 原则：**复用系统组件与类名，不做与现有规范冲突的新发明**。
> 🚨 **真 section 优先（2026-08 用户要求）**：新增区块一律开发真正的装修卡片（sections/*.liquid + `{% schema %}`），这样图片/文字可在后台模版装修中上传填写。**尽量少用 custom-content 自定义 HTML 实现装修卡片样式**——其图片无法在装修中上传、字段无法被装修管线识别；非 100% 强制，但只有确有必要（复杂营销布局临时兜底、复刻一次性卡片）才用 custom-content。

## 1. 架构总览

```
装修卡片 = sections/<type>.liquid（渲染 + {% schema %}）
        + 页面 JSON 注册（templates/home.json 的 sections + order）
        + schemas 总结（docs/theme/schemas/{identity}/<type>.json，驱动装修管线）
        + （可选）assets/<type>.css / <type>.js（**用 file-content-save 创建，dir_name=assets**，见 api/file-content-save.md；在 section 内用 `asset_url | script_tag` / `stylesheet_tag` 引入）
```

- 卡片类型由 liquid 文件名决定（`type` 字段与文件名一致）。
- 每个卡片在页面 JSON 中是独立实例：`sections.<key>`（key 含随机后缀）+ `order` 数组。
- **同类型卡片可注册多个实例**（不同 key、独立 settings/blocks），CSS 必须用 `section.id` 前缀隔离。
- 装修管线（fill-text / decorate-images / translate-text）通过 schemas JSON 识别字段，**新卡片必须同步生成 schemas 总结**，否则图片/文案不会被自动填充。

## 2. Schema 设计规范（{% schema %}）

- `name` / `presets.name` / 各 `label` 用多语言结构 `{text, lang_params:{en,tw}}`。
- 用户可编辑内容一律进 settings / blocks.settings：文字用 `language_input`，图片用 `image_picker`（带 `recommended_image_size`），链接用 `url`，颜色用 `color_scheme`，开关用 `checkbox`，下拉用 `select`。
- 通用 settings 模板（直接复用系统约定）：
  - `visibility`（checkbox，默认 true）
  - `heading` / `heading_size` / `subheading` / `header_alignment`
  - `container`（container / container-fluid / w-full）
  - `color_scheme`（color_scheme 类型）
  - 间距：`gap` / `gap_mobile` / `padding_top` / `padding_bottom`（range，0-100/200，step 2）
  - `animations`（inherit/fade-in/fade-in-up 等）
  - `custom_class` / `custom_css`（text/textarea）
- 子卡片用 `blocks`：每个 block 有 `type`、`name`（多语言）、`settings` 数组。
- `presets`：`card_type: "static"` + `category`（如"图片"） + 示例 blocks，供后台可视化添加。

## 3. Liquid 渲染规范

### 3.1 区块头（title/subtitle 顺序）
- 🚨 **系统 `index-section-header` 的渲染顺序是"副标题在上、标题在下"**（先 subheading 后 heading）。
- 若设计稿要求标题在上，**不要改系统组件**（影响所有卡片），在本卡片内自定义 header：
  ```liquid
  <div class="f-section__header m:text-{{ section.settings.header_alignment }}">
    {% assign config_heading = section.settings.heading | language %}
    {% if config_heading != blank %}<h2 data-key="settings.heading" class="f-section__heading {{ section.settings.heading_size }}">{{ config_heading }}</h2>{% endif %}
    {% assign config_subheading = section.settings.subheading | language %}
    {% if config_subheading != blank %}<p data-key="settings.subheading" class="f-section__subheading">{{ config_subheading }}</p>{% endif %}
  </div>
  ```
  复用系统类名（`f-section__heading` / `f-section__subheading`）保证视觉一致。

### 3.2 Blocks 遍历（新架构关键约定）
- 🚨 **不要用 Shopify 标准的 `{% for block in section.blocks %}`**——新架构中 blocks 是对象，取不到。
- 必须遍历 `section.block_order`，再按 key 取 block：
  ```liquid
  {%- for block_key in section.block_order -%}
    {%- assign block = section.blocks[block_key] -%}
    {% if block.type == 'kit' %}
      ... {{ block.settings.title | language }} ...
    {% endif %}
  {%- endfor -%}
  ```
- 参考实现：`sections/custom-content.liquid`（有 blocks）；**`image-with-text.liquid` 无 blocks，不可作为 blocks 参考**。

### 3.3 图片与占位
- 图片用系统组件：`{% render 'responsive-image', image_obj: block.settings.image, image_class: 'm:w-full m:h-full' %}`。
- 空图片显示占位：`{{ 'image' | placeholder_svg_tag: 'f-placeholder-svg ...' }}`。
- **CLS 优化**：图片容器固定 `aspect-ratio`（如 5/3）+ `object-fit: cover`，避免布局跳动。

### 3.4 链接
- 链接用 `{{ block.settings.button_link | base_url }}`（系统 filter）。

### 3.5 多语言
- 所有用户可见文字：`{{ xxx | language }}`（从 lang_params 取当前语言）。

## 4. CSS / JS 规范

- 🚨 **铁律：CSS/JS 一律独立成文件，禁止内联进 section.liquid** — 卡片自定义样式/脚本必须用 `file-content-save` 创建 `assets/<type>.css` / `assets/<type>.js`，在 section 内用 `{{ '<type>.css' | asset_url | stylesheet_tag }}` / `{{ '<type>.js' | asset_url | script_tag: defer: 'defer' }}` 引入（见 api/file-content-save.md）。
- ✅ `{% style section.id %}` 仅用于输出 **schema 变量值**（padding 数值、`{{ section.settings.custom_css | card_custom_css: section.id }}` 等动态字段），不得在里面写死成段 CSS；交互 JS 一律独立 assets 文件。
- 独立 CSS 中选择器一律带 `f-section-{{ section.id }}` 前缀隔离多实例：
  ```css
  .f-section-{{ section.id }} { --section-padding-top: {{ section.settings.padding_top }}px; ... }
  .f-section-{{ section.id }} .f-xxx__card { ... }
  ```
- 颜色用主题变量（`var(--color-background)` / `var(--color-sub-text)` / `var(--color-border)`），不要硬编码色值；需要强调色时优先 `color_scheme` 机制。
- 🚨 **分隔线避免用 `hr` + border**（全局样式可能把 border-top 覆盖为 0），用 `height:1px + background` 更可控。
- 移动端响应式：`@media (max-width: 767px)`；多卡网格可切横向滚动（flex + overflow-x:auto + 卡片 min-width 80% + 右侧 peek）。
- 🚨🚨 **无 JS 初始布局（SSR 兜底，铁律）**：任何依赖 JS 的轮播/横向滚动/动态宽度卡片，必须先纯 CSS 铺好初始布局——slide 显式 `width`（PC/平板/手机断点）+ `flex-shrink:0`，容器 `overflow:hidden`，图片高度固定或 aspect-ratio。JS 只做增强（拖动/自动播放），不做布局底线。**验证**：CDP `Emulation.setScriptExecutionDisabled(true)` 后三端布局正常（见 lessons.md §6.32）。
- 动画：卡片加 `f-scroll-trigger animate--fade-in-up` + `data-cascade` + `--animation-order`。

## 5. 页面注册

页面 JSON 添加：
```json
"sections": {
  "bundle-kits-<随机key>": {
    "type": "bundle-kits",
    "blocks": { "kit_1": { "type": "kit", "settings": {...} } },
    "block_order": ["kit_1"],
    "settings": { "cardID": "bundle-kits-<key>", ... },
    "name": { "text": "场景套装推荐", "lang_params": { "en": "Bundle kits" } }
  }
}
```
- `cardID` 必须等于 section key；`order` 数组同步插入。

## 6. Schemas 总结（装修管线识别）

- 新卡片保存后，把 `{% schema %}` 内容生成为 `docs/theme/schemas/{identity}/<type>.json`（JSON 化即可）。
- 用途：`block-image-fields.js` / `image-sizes.js` / `fill-text.js` / `decorate-images.js` 据此识别字段类型、推荐尺寸、图片字段。
- 未生成 schemas → 图片字段不会被 decorate-images 扫描填充、文案不会被 fill-text 处理。

## 6.5 装修联动三件套（后台装修可用性，铁律）

> 详见 [`liquid/check-mode.md`](liquid/check-mode.md)。自研 section 缺一不可：

1. **`data-section-id="{{ section.id }}"`**：section 标签属性 → 后台点击卡片可选中
2. **`{% sectionblock block_key %}`**：blocks 循环包裹 → 后台可选中子卡片
3. **`data-key`**：每个可编辑字段显示值外层标签 → 后台编辑即时联动预览
   - 卡片级：`data-key="settings.xxx"`；子卡片级：`data-key="blocks.{{ block_key }}.xxx"`
   - textarea 的 language_input 也加 data-key + `| language`

🚨 **禁止"初始隐藏 + 一次性 JS 初始化"动画类**（如自定义 bb-reveal）：装修后台 replaceWith 后内容永远隐藏；如需动画用系统 `f-scroll-trigger animate--{{ animation_effect }}`。
## 7. 开发流程（组件专用）

0. 🚨🚨 **先精读 [`liquid/check-mode.md`](liquid/check-mode.md)**（装修检查模式三件套：`data-section-id` + `{% sectionblock %}` + `data-key`；以及"禁止一次性初始化隐藏动画类"铁律）——**不读就开发 = 后台装修点不到卡片/编辑不联动/内容消失**（实测教训 lessons.md §6.30、rules.md H.60-63）。
1. 需求理解（有设计图先用 qwen 视觉提取布局/配色/文案结构）
2. 环境扫描 + 快照（`theme-snapshot.js <theme_id> --dir=templates --file=home.json`）
3. 通过 API 读 1-2 个参考 section（**优先带 blocks 的**，如 custom-content；不要读本地源码）
4. 编写 liquid（schema + 渲染）——自定义 CSS/JS 一律放独立 assets 文件，不内联在 section 里；**若父容器是 grid/flex，必须加 `容器 > [class^="section_block_id_"] { display: contents; }` 兜底**（装修后台 iframe 下 `{% sectionblock %}` 会包一层 block 容器，无兜底则卡片塌陷不显示，见 common-issues.md §1.1）
5. `validate-file.js` 校验（Liquid 标签配对 + schema JSON）
5.5 🚨 若卡片需要 JS/CSS：**必须**用 `file-content-save` 创建独立 `assets/<type>.js|css`，并在 section 内引入：`{{ "<type>.js" | asset_url | script_tag: defer: "defer" }}` / `{{ "<type>.css" | asset_url | stylesheet_tag }}`（新建资源文件即可被主题加载，不需要改 theme.liquid）。**禁止在 section.liquid 内联大段 style/script**（铁律，见 §4）。
6. 保存 section → 生成 schemas JSON → 注册页面 JSON（文案先填好，图片可留空）——**新 section 完整落地五件套缺一不可**：assets CSS/JS 独立文件 → section.liquid（schema+data-key+sectionblock+兜底）→ home.json 注册 → schemas JSON → 普通预览+装修 URL（oseid）双验证（详见 common-issues.md §6.2）
7. decorate-images 填充图片（image-map 指定或自动匹配）
8. 渲染验证：CDP 检查 cards/blocks/liquidErrors/横向溢出 → PC + 移动端截图 → qwen 视觉审查
9. 边界场景确认：空数据（无 blocks / 无标题）、图片缺失（placeholder）、超长标题（换行不破版）、多实例（CSS 前缀隔离）
10. 🚨🚨 **执行 §7.5 质量门禁清单**（A 装修联动 / B 布局响应式 / C 内容交互 / D 结构与数据，12 项逐项打勾）——**全部通过才算交付**；未过门禁禁止进入下一步。

## 7.5 🚨🚨 新卡片开发质量门禁（交付前逐项检查，缺一不可）

> 以下 12 项来自 BLUETTI 1081 多轮实战教训（lessons.md §6.18-6.33），每项都必须通过才能交付。开发流程第 9 步"边界场景确认"后执行本清单。

### A. 装修联动（后台可用性）
- [ ] **A1 三件套齐全**：`data-section-id="{{ section.id }}"`（section 标签）+ `{% sectionblock %}`（blocks 循环）+ `data-key`（每个可编辑字段）
- [ ] **A2 data-key 在叶子元素**：放在只含字段值的 H2/H3/P/SPAN/A/DEL 上，**禁止放卡片容器 `<a>`/`<div>`**（`$el.html()` 会整卡替换丢图片）；每个 language_input 字段都要有，textarea 也加 + `| language`；图片字段不加
- [ ] **A3 无隐藏动画类**：禁止"初始隐藏+一次性 JS 初始化"动画类（如 bb-reveal）；如需动画用系统 `f-scroll-trigger animate--`
- [ ] **A4 装修 URL 实测**：在实际后台编辑器 iframe（`oseid=`/`template_type=home`）检查，CDP 查 `.section_id_{cardID} [data-key]` 可定位、无 img 子元素；用页面 `api.get` 调 `/api/init/get-section-html` 确认新 HTML 不含隐藏类。此项只测编辑联动，不附加渲染预览凭证；完整前台效果另用生成器签名地址核对 active/key。

### B. 布局与响应式
- [ ] **B1 sectionblock 包装器兜底**：grid/flex 容器加 `> [class^="section_block_id_"] { display: contents; }`
- [ ] **B2 三端布局正确**：PC/平板/手机分别验证——列数、等宽/非对称（如"第一行左大右小 + 第二行 3 等宽"）、单列滚动等按目标定；用 CDP `gridTemplateColumns` + rect 断言，不用视觉猜
- [ ] **B3 无 JS 也好看（SSR 兜底）**：轮播/横向滚动/动态宽度卡片必须纯 CSS 铺好初始布局（slide 显式 width + flex-shrink:0 + 容器 overflow:hidden）；`Emulation.setScriptExecutionDisabled(true)` 三端验证
- [ ] **B4 相邻区块间距协调**：不同背景色区块间 padding 要一次调到位（footer 三块、深浅交替），用数值断言 gap 30-80px

### C. 内容与交互
- [ ] **C1 文案可读性**：深色底白字（显式 color + !important，防全局 h2/h3 覆盖）、浅色底深字；图片上文字加遮罩/text-shadow；对比度 CDP 断言 ≥4.5:1
- [ ] **C2 轮播三端正确**：Swiper breakpoints 必须含 0 断点（手机 1 张可拖、平板 2、桌面 3）；导航按钮显式样式（≥40px 触摸目标）；`visibleCount` CDP 断言
- [ ] **C3 交互真实可用**：滚动浮现/hover/拖动用 CDP 真实事件验证（Input.dispatchMouseEvent / scroll），不靠截图

### D. 结构与数据
- [ ] **D1 Liquid 结构正确**：for/sectionblock/div 开闭配对（曾因循环内多余 `</div>` 导致卡片掉出容器）；保存前 validate-file.js
- [ ] **D2 五件套完整**：assets CSS/JS 独立文件 → section.liquid（schema+data-key+sectionblock+兜底）→ home.json 注册 → schemas JSON → 双验证（新签名完整前台预览 + 实际装修编辑器 iframe）
## 8. 常见错误

| 错误 | 后果 | 正确做法 |
|------|------|---------|
| `for block in section.blocks` | blocks 不渲染（卡片区为空） | `for block_key in section.block_order` + `section.blocks[block_key]` |
| 直接改 `index-section-header` 顺序 | 影响所有卡片 | 卡片内自定义 header，复用系统类名 |
| `hr` 用 border 做分隔线 | 可能被全局样式覆盖为 0 不可见 | `height:1px + background` |
| CSS 选择器不带 section.id 前缀 | 多实例互相污染 | 一律 `.f-section-{{ section.id }} ...` |
| 漏生成 schemas JSON | 装修管线不识别字段，图片/文案不填充 | 保存 section 后同步生成 schemas |
| 硬编码颜色 | 换主题色后突兀 | 用 `var(--color-*)` 或 color_scheme |
| 图片容器无 aspect-ratio | CLS 跳动 | 固定 aspect-ratio + object-fit cover |
| 在 section.liquid 内联 `<style>`/`<script>` | 污染源码、无法独立维护 | 一律新建 `assets/<type>.css/.js` 并在 section 内 `asset_url` 引入 || 新 section 字段缺 `data-key` | 后台装修改配置预览空白 | 每个可编辑字段显示标签加 `data-key="settings.xxx"` / `data-key="blocks.{{ key }}.xxx"` || 新 section 只验证普通预览 | 后台装修 iframe 显示空白/塌陷 | 用装修 URL（`oseid=`/`template_type=home`）验证 + sectionblock 包装器兜底 || grid/flex 容器直接用 `{% sectionblock %}` 渲染卡片 | 装修后台 iframe（oseid）下每个 block 被包 `section_block_id_*` 容器，卡片高度/宽度塌陷为 0、不显示 | 容器 CSS 加 `> [class^="section_block_id_"] { display: contents; }`（详见 lessons.md §6.21） || 自研 section 用"初始隐藏+一次性 JS 初始化"动画类（如 bb-reveal） | 装修后台编辑字段 replaceWith 后新 DOM 无 is-in、JS 不重跑 → 内容永远隐藏、联动失效 | 禁用此类动画类；用系统 `f-scroll-trigger animate--` 或保持可见（详见 lessons.md §6.30 / check-mode.md §5） |
| 以无 blocks 的 section 为参考写 blocks | 写出不生效的遍历 | 参考 custom-content 等带 blocks 的实现 |
