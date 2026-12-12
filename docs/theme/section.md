# Section — 装修卡片

Section 是页面的独立结构单元。在模版装修中，**一个卡片 = 一个 section 文件**。

## 文件位置

`sections/*.liquid` — 每个文件就是一个装修卡片。  
`sections/*-group.liquid` — Section Group（多个 section 的 JSON 组合配置，如 `header-group.liquid`）。

## 引入方式

三种方式可引用 section：
1. **Layout 入口**：`{% section 'js-group' %}` — 仅在 `layout/theme.liquid` 中
2. **Sections 文件**：`{% sections 'header-group' %}` — 加载 Group 的 JSON 配置
3. **Templates 文件**：`templates/home.json` 等页面配置中的内容部分

---

## 文件结构（以 `header.liquid` 为例）

### 1. CSS / JS 引入
```liquid
{{ 'header.css' | asset_url | stylesheet_tag }}
{{ 'header.js' | asset_url | script_tag: defer: 'defer' }}
```

### 2. 卡片自定义 CSS
```liquid
{%- style section.id -%}
  {{ section.settings.custom_css | card_custom_css: section.id }}
{%- endstyle -%}
```

### 3. 内置 CSS
```liquid
{% style %}
  :root { --logo-width: {{ section.settings.logo_max_width }}px; }
{% endstyle %}
```
> **必须用 `{% style %}` 标签**，不要直接用 `<style>`。原因：自动压缩 + 加入 section.id。

### 4. HTML 自定义标签
```html
<f-header data-section-id="{{ section.id }}" data-sticky="{{ section.settings.sticky }}">
</f-header>
```
`data-*` 传变量给 JS，自定义标签绑定交互事件。

### 5. 引用 Snippet
```liquid
{% render 'header__topbar', header: section %}
```

### 6. Schema（最后）
```liquid
{% schema %}
{ "name": {...}, "settings": [...], "blocks": [...], "presets": [...] }
{% endschema %}
```

---

## Schema

Schema 定义卡片在模版装修中的配置项 UI。位于 `{% schema %} ... {% endschema %}` 之间。

### 结构字段
| 字段 | 说明 |
|------|------|
| `name` | 卡片名称（多语言） |
| `class` | CSS class |
| `settings` | 配置项数组 |
| `blocks` | 子卡片类型定义 |
| `presets` | 预置配置，**有此字段才能通过"添加卡片"添加** |
| `disabled_on` | 禁止在哪些 sections 中添加 |
| `enabled_on` | 只允许在哪些位置添加 |

### presets 示例
```json
{
  "presets": [{
    "name": { "text": "品牌列表", "lang_params": { "en": "Brands" } },
    "category": { "text": "图片", "lang_params": { "en": "Image" } },
    "blocks": [{ "type": "image" }]
  }]
}
```
没有 presets 的卡片不能被手动添加（如商品详情页的 `main-product.liquid`）。

### 位置限制
```json
{ "disabled_on": { "groups": ["header", "footer"] } }
{ "enabled_on": { "templates": ["product"] } }
```

---

## 值结构

Section 配置值保存位置：

| 引入方式 | 保存位置 |
|----------|----------|
| `{% section 'xxx' %}` (layout) | `config/settings_data.json` → `current.sections` |
| header / footer (sections) | `sections/header-group.liquid` |
| 内容部分 (templates) | `templates/home.json` 等 |

### JSON 值结构

**每个 section 的 settings 中必须包含 `cardID` 和 `visibility`**：

- `cardID`：string，卡片唯一 ID，**值等于该 section 在 `sections` 对象中的 key**。如 key 为 `"slider-abc"`，则 `cardID` 也为 `"slider-abc"`
- `visibility`：boolean，`true` = 显示，`false` = 通过 CSS 隐藏（HTML 仍在 DOM 中，不渲染）

```json
{
  "sections": {
    "slider-abc": {
      "type": "slider",
      "name": { "text": "幻灯片" },
      "settings": {
        "cardID": "slider-abc",
        "visibility": true,
        "container": "w-full",
        "autoplay": true
      },
      "blocks": {
        "item_1": { "type": "slider_item", "settings": { "title": {...} } }
      },
      "block_order": ["item_1"]
    }
  },
  "order": ["slider-abc"]
}
```

> ⚠️ **关键规则**：
> 1. `cardID` 值必须等于 section key（即 `sections` 中的属性名）
> 2. `visibility: false` 时卡片通过 CSS 隐藏，并非从 DOM 中删除
> 3. 所有页面类型 100% 都有这两个字段——包括固定 section（如 `main-product` 的 cardID 为 `"main"`）
> 4. 添加新卡片时需同时设置 `cardID` 和 `visibility: true`

### 在模版中读取
```liquid
{{ section.settings.container }}           → "w-full"

{% for block_key in section.block_order %}
  {% assign block = section.blocks[block_key] %}
  {{ block.settings.title | language }}
{% endfor %}
```
