# Schema 完整参考

> `{% schema %}` 是每个 section `.liquid` 文件中的 JSON 配置块，定义了卡片的 UI 配置面板、子卡片类型、预设值等信息。

---

## Schema 顶层字段

```json
{
  "name": { "text": "幻灯片", "lang_params": { "en": "Slideshow" } },
  "class": "",
  "disabled_on": { "groups": ["header", "footer"] },
  "enabled_on": { "templates": ["product"] },
  "max_blocks": 6,
  "settings": [ ... ],
  "blocks": [ ... ],
  "presets": [ ... ]
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | object `{text, lang_params}` | ✅ | **Section 名称**，后台装修页面显示的卡片名称，支持多语言 |
| `class` | string | ❌ | 保留字段（目前未使用） |
| `disabled_on` | object | ❌ | 限制此卡片**不可**添加的位置。见下方说明 |
| `enabled_on` | object | ❌ | 限制此卡片**仅可**添加的位置。与 `disabled_on` 互斥 |
| `max_blocks` | number | ❌ | 最多可添加的子卡片数量。如 `6` 表示最多 6 个子卡片。不设置则表示无限制 |
| `settings` | array | ✅ | **卡片配置项数组**，定义后台装修面板中的可编辑字段 |
| `blocks` | array | ❌ | **子卡片类型定义数组**，定义该卡片可包含的子卡片 |
| `presets` | array | ❌ | **预设值数组**，将卡片添加到装修页面时的默认初始值 |

---

## disabled_on — 禁止添加的位置

控制卡片**不能**被添加到哪些区域。

```json
"disabled_on": {
  "groups": ["header", "footer"]
}
```

| groups 值 | 含义 | 对应的配置文件 |
|-----------|------|---------------|
| `"header"` | 不可添加到头部 | `sections/header-group.json` 中 `"type": "header"` |
| `"footer"` | 不可添加到尾部 | `sections/footer-group.json` 中 `"type": "footer"` |

- `["header", "footer"]` — 仅可添加到**内容区**（最常用，52 个 section 使用）
- 不设置 `disabled_on` — 任何区域都可添加

## enabled_on — 仅可添加的位置

控制卡片**仅**能在哪些页面类型下添加。

```json
"enabled_on": {
  "templates": ["product"]
}
```

| templates 值 | 含义 |
|-------------|------|
| `"product"` | 仅在商品详情页可添加 |
| `"collection"` | 仅在专辑页可添加 |
| `"page"` | 仅在自定义页面可添加 |
| `"home"` | 仅在首页可添加 |
| `"blog"` | 仅在博客页可添加 |
| `"cart"` | 仅在购物车页可添加 |

- 不设置 `enabled_on` — 任何页面类型都可添加
- `disabled_on` 和 `enabled_on` **互斥**，不同时存在

使用统计：52 个 section 使用 `disabled_on`，8 个 section 使用 `enabled_on`。

---

## settings — 配置项

`settings` 是一个数组，每个配置项定义后台装修面板中的一个可编辑字段。

### 所有配置项的通用字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `type` | string | **配置项类型**，决定 UI 渲染形式（select / checkbox / text / range 等） |
| `id` | string | **唯一标识**，也作为保存值的 key。必须唯一，可自定义命名 |
| `label` | object | **配置项名称**，显示在装修面板中，格式 `{"text":"名称","lang_params":{"en":"Name"}}` |
| `default` | any | 默认值（格式取决于 type） |
| `info` | object | **描述信息**，配置项下方的提示文字，格式 `{"text":"描述","lang_params":{}}` |

### 配置项常用类型

| type | UI 渲染 | 详情 |
|------|---------|------|
| `header` | 分组标题（仅显示文本） | [schema-text.md](./schema-text.md) |
| `paragraph` | 描述段落（仅显示文本） | [schema-text.md](./schema-text.md) |
| `text` | 单行/多行文本框 | [schema-basic.md](./schema-basic.md) |
| `number` | 数字输入框 | [schema-basic.md](./schema-basic.md) |
| `checkbox` | Switch 开关 | [schema-basic.md](./schema-basic.md) |
| `radio` | 单选按钮 | [schema-basic.md](./schema-basic.md) |
| `select` | 下拉选择条 | [schema-basic.md](./schema-basic.md) |
| `range` | 滑块 | [schema-basic.md](./schema-basic.md) |
| `textarea` / `html` / `richtext` | 多行文本框（三个等价） | [schema-basic.md](./schema-basic.md) |
| `video_url` | 视频链接输入 | [schema-basic.md](./schema-basic.md) |
| `language_input` | 多语言输入框 | [schema-basic.md](./schema-basic.md) |
| `color_scheme_group` | 配色方案配置组（仅全局配置） | [schema-basic.md](./schema-basic.md) |
| `image_picker` / `image` | 图片选择器 | [schema-basic-select.md](./schema-basic-select.md) |
| `video` | 视频选择器 | [schema-basic-select.md](./schema-basic-select.md) |
| `url` | 链接选择器 | [schema-basic-select.md](./schema-basic-select.md) |
| `color` | 颜色选择器 | [schema-basic-select.md](./schema-basic-select.md) |
| `color_scheme` | 配色方案选择器 | [schema-basic-select.md](./schema-basic-select.md) |
| `font_picker` | 字体选择器 | [schema-basic-select.md](./schema-basic-select.md) |
| `time_picker` | 时间选择器 | [schema-basic-select.md](./schema-basic-select.md) |
| `language` | 语言选择器（不产配置值） | [schema-basic-select.md](./schema-basic-select.md) |
| `currency` | 货币选择器（不产配置值） | [schema-basic-select.md](./schema-basic-select.md) |
| `link_list` | 菜单选择器 | [schema-data-select.md](./schema-data-select.md) |
| `section_item_type:product` | 商品选择器 | [schema-data-select.md](./schema-data-select.md) |
| `section_item_type:product_collection` | 专辑选择器 | [schema-data-select.md](./schema-data-select.md) |
| `collection` | 专辑产品列表选择器 (Shopify 兼容) | [schema-data-select.md](./schema-data-select.md) |
| `section_item_type:custom_page` / `page` | 自定义页面选择器 | [schema-data-select.md](./schema-data-select.md) |
| `section_item_type:blog_collection_articles` | 博客文章列表选择器 | [schema-data-select.md](./schema-data-select.md) |
| `section_item_type:custom_review` | 评论选择器 | [schema-data-select.md](./schema-data-select.md) |

> ⚠️ **`section_item_type:blog_collection` 这个 schema type 不存在。**

### 特殊：type=text 时的 input_type

当 `type` 为 `text` 时，可以通过 `input_type` 指定渲染方式：

```json
// 多行文本框（4行高）
{ "type": "text", "id": "custom_css", "input_type": "textarea", "rows": 4, "label": {...} }

// 不设 input_type → 默认单行输入框
{ "type": "text", "id": "custom_class", "label": {...} }
```

`language_input` 同样支持 `input_type: "textarea"` 渲染为多语言多行框。

### 特殊：type=select / radio 时的 options

```json
{
  "type": "select",
  "id": "container",
  "default": "w-full",
  "options": [
    { "value": "w-full", "label": {"text":"全宽","lang_params":{"en":"Full width"}} },
    { "value": "container", "label": {"text":"容器框","lang_params":{"en":"Container"}} }
  ]
}
```

---

## blocks — 子卡片类型定义

`blocks` 是一个数组，每个元素定义一个子卡片类型。

```json
"blocks": [
  {
    "type": "slider_item",
    "name": { "text": "图片幻灯片", "lang_params": { "en": "Image slide" } },
    "limit": 1,
    "settings": [ ... ]
  }
]
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `type` | string | **子卡片类型**，作为 block 的唯一标识符 |
| `name` | object | 子卡片名称，多语言格式 |
| `limit` | number | **限制可添加次数**。不设则无限制；设为 `1` 则该子卡片最多只能添加 1 次 |
| `settings` | array | **子卡片的配置项数组**，格式与 section 的 `settings` 完全相同 |

子卡片的 `settings` 和 section 的 `settings` 使用完全相同的字段格式和类型系统。

---

## presets — 预设值

`presets` 是数组格式，将卡片添加到装修页面时使用的默认初始值。**可以有多个预设值**，每个预设对应一组不同的默认 settings 和子卡片。

```json
"presets": [
  {
    "name": { "text": "幻灯片", "lang_params": { "en": "Slideshow", "tw": "幻燈片" } },
    "card_type": "static",
    "category": { "text": "图片", "lang_params": { "en": "Image", "tw": "圖片" } },
    "settings": {
      "layout": "layout-1"
    },
    "blocks": [
      { "type": "slider_item" },
      { "type": "slider_item" },
      { "type": "slider_item" }
    ]
  }
]
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | object | 预设的显示名称，多语言 |
| `card_type` | string | 固定值 `"static"` |
| `category` | object | 预设分类名称，多语言。决定在后台"添加卡片"菜单中的分类 |
| `settings` | object | **预设的 settings 值**。key 为配置项 id，value 为预设值。覆盖 schema 中的 `default` |
| `blocks` | array | **预设的子卡片数组**。`[{ "type": "slider_item" }]` 表示添加时自动创建该类型的子卡片 |

### 多预设示例

```json
"presets": [
  {
    "name": { "text": "带滑块的图像-1", "lang_params": {...} },
    "card_type": "static",
    "category": "",
    "settings": { "layout": "layout-1" },
    "blocks": [
      { "type": "item_slide" }, { "type": "item_slide" }, { "type": "item_slide" }
    ]
  },
  {
    "name": { "text": "带滑块的图像-2", "lang_params": {...} },
    "card_type": "static",
    "category": "",
    "settings": { "layout": "layout-2" },
    "blocks": [
      { "type": "item_slide" }, { "type": "item_slide" }, { "type": "item_slide" }
    ]
  }
]
```

不同预设可以有不同的 name、category、settings 值、block 数量和类型。

---

## 相关文档

- **值类型参考** (每种 type 对应的配置值格式) → [schema-values.md](./schema-values.md)
- **文本显示** (header, paragraph) → [schema-text.md](./schema-text.md)
- **基本类型** (text, number, checkbox, select, range 等) → [schema-basic.md](./schema-basic.md)
- **基本选择器** (image, color, url, font_picker 等) → [schema-basic-select.md](./schema-basic-select.md)
- **业务选择器** (menu, product, collection, blog, review 等) → [schema-data-select.md](./schema-data-select.md)
