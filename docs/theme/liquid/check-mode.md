# 装修检查模式（卡片选中 + 输入框编辑联动）

> 后台模版装修有"检查模式"：点击页面中间的卡片 → 左侧自动选中该卡片、右侧显示其配置。**新开发/复刻的卡片必须接入**，否则装修时点不到配置。

## 一、卡片选中（data-section-id）

section 最外层 `<section>` 加属性：
```html
<section
  class="{{ section_class }}"
  data-section-id="{{ section.id }}"
  style="--section-padding-top: {{ section.settings.padding_top }}px; --section-padding-bottom: {{ section.settings.padding_bottom }}px;"
>
</section>
```
加上 `data-section-id="{{ section.id }}"` 即可实现卡片选中。

## 二、子卡片选中（sectionblock 标签）

子卡片（blocks）循环必须用 `{% sectionblock %}` 包裹：
```liquid
{%- for block_key in section.block_order -%}
  {% sectionblock block_key %}
    {%- assign block = section.blocks[block_key] -%}
    <div data-media-item>
      {% render 'cascade-collection-card', block: block %}
    </div>
  {% endsectionblock %}
  {{ item_separator }}
{% endfor %}
```
`{% sectionblock block_key %}...{% endsectionblock %}` 包裹 block 渲染内容即可实现子卡片选中。

## 三、输入框编辑联动（data-key）

装修时编辑输入框 → **即时联动**预览（iframe 通信实现）；失焦后才调用 API 保存（省资源）。

### 卡片级字段
显示值的 HTML 外层标签加 `data-key="settings.{id}"`（id = schema 里的 id）：
```liquid
{% assign heading = section.settings.heading %}
{% if heading != blank %}
  <h3 class="{{ heading_size }}" data-key="settings.heading">
    {{ heading | language }}
  </h3>
{% endif %}
```

### 子卡片级字段
`data-key="blocks.{{ block_key }}.{id}"`：
```liquid
<a
  class="f-cascading-collection-card__button f-button f-button--white"
  href="{{ collection.url | default: '#' }}"
  data-key="blocks.{{ block_key }}.collection_title"
>
  {{- collection_title -}}
</a>
```


## 五、🚨 自研卡片联动铁律（2026-08 实战）

- **禁止用"初始隐藏 + 一次性 JS 初始化"的自定义动画类**（如 `bb-reveal`：CSS `opacity:0` + JS 加载时加 `is-in`）。装修后台编辑字段失焦后，`iframeGetDataFn` 会用 `/api/init/get-section-html` 的**服务端新 HTML `replaceWith` 整个 section**，新 DOM 里该元素没有 `is-in` 且初始化 JS 不会重跑 → 内容永远隐藏，编辑联动"看起来失效"。
- 如需滚动动画，用系统机制 `f-scroll-trigger animate--{{ animation_effect }}`（系统卡片 press/collection-tabs/product-tabs/slider 均如此，replaceWith 后无此问题）；或保持内容始终可见。
- 新 section 必接三件套：`data-section-id="{{ section.id }}"` + `{% sectionblock %}` + `data-key`（textarea 也加）。
- **验证**：装修 URL（带 `oseid=`/`template_type=home`）用页面全局 `api.get` 调 `/api/init/get-section-html`，确认新 HTML 不含隐藏内容的类；不能只看普通预览。
### data-key 位置（🚨 关键）

`updateDomByDataKey` 用 `$el.html(val)` 直接赋值 HTML——**data-key 必须放在"只包含该字段值"的叶子元素上**（H2/H3/P/SPAN/A/DEL 等，内部无 img、无复杂子结构）。**禁止放在卡片容器 `<a>`/`<div>` 上**，否则编辑时整卡图片/结构被文字替换（实测 scenes/stories/blog/services 踩坑，见 lessons.md §6.31）。

**每个可编辑文本字段（schema 的 language_input）都要有 data-key**，不能只加部分：
- 卡片级：`data-key="settings.{id}"`
- 子卡片级：`data-key="blocks.{{ block_key }}.{id}"`（含 textarea、tag/category 等全部字段）
- 图片字段（image_picker）不加 data-key（走失焦重渲染），避免整卡被替换

**校验**：装修 URL（oseid）下 CDP 遍历 `.section_id_{cardID} [data-key]`，断言每个元素无 `img` 子元素且子节点 ≤1；对照 schema language_input 字段逐一核对覆盖。
## 四、要点

- **不加 data-key 不影响功能**：失焦后系统仍会调 API 保存，只是没有"即时联动"效果
- schema 字段用 `language_input`（支持多语言输入框），输出用 `| language`
- 新卡片建议三个都接：`data-section-id`（必做）+ `{% sectionblock %}`（有 blocks 时必做）+ `data-key`（可选，体验优化）
