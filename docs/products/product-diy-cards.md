# 商品描述可用卡片参考

> 列出商品描述内容装修中常用的静态卡片，以及**如何获取每种卡片的完整配置字段定义（Schema）**。

---

## 核心概念：Schema 决定一切

**每个装修卡片（如 `rich-text`、`image-with-text`）对应一个 `.liquid` 文件**，位于模版目录的 `sections/{type}.liquid`。文件中 `{% schema %}...{% endschema %}` 之间的 JSON 定义了该卡片的所有可配置字段。

Schema 告诉你：这个卡片有哪些 settings、哪些 blocks（子卡片）、每个字段的类型和默认值。**构建 `description_json` 必须严格遵循 Schema 定义。**

### 获取 Schema 的两种方式

#### 方式一：预提取 Schema（优先推荐）

`docs/theme/schemas/{identity}/` 下已预提取了每个卡片的 schema JSON：

```
docs/theme/schemas/new_default_theme/rich-text.json
docs/theme/schemas/new_default_theme/image-with-text.json
docs/theme/schemas/new_default_theme/specifications.json
docs/theme/schemas/new_default_theme/compare-highlight.json
...
```

直接读取对应文件即可。这是最快的方式。

#### 方式二：实时读取 .liquid 文件（回退方案）

当预提取 schema 中没有某个卡片时：

```bash
'{"theme_id":"1056","dir_name":"sections","file_name":"rich-text.liquid"}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content
```

从返回的 `data.file_content.content` 字符串中提取 `{% schema %}` 和 `{% endschema %}` 之间的 JSON。

> 📌 API 详情：[../theme/api/file-content-get.md](../theme/api/file-content-get.md)
> 📌 Schema 语法：[../theme/liquid/schema/schema-basic.md](../theme/liquid/schema/schema-basic.md)

---

## Schema 结构快速理解

```json
{
  "name": "Rich text",             // 卡片名称
  "class": "section-rich-text",    // CSS class
  "settings": [                    // 卡片级配置字段
    {
      "type": "select",
      "id": "container",
      "label": "Container width",
      "default": "container-fluid",
      "options": [
        { "value": "container-fluid", "label": "Full width" },
        { "value": "container", "label": "Fixed width" }
      ]
    },
    {
      "type": "image_picker",
      "id": "image_1",
      "label": "Decor image"
    }
  ],
  "blocks": [                      // 子卡片类型定义
    {
      "type": "heading",
      "name": "Heading",
      "settings": [
        { "type": "text", "id": "heading", "label": "Heading", "default": "" },
        {
          "type": "select",
          "id": "heading_size",
          "label": "Heading size",
          "default": "h3",
          "options": [
            { "value": "h1", "label": "H1" },
            { "value": "h2", "label": "H2" },
            { "value": "h3", "label": "H3" }
          ]
        }
      ]
    },
    {
      "type": "text",
      "name": "Text",
      "settings": [
        { "type": "richtext", "id": "text", "label": "Content", "default": "" }
      ]
    }
  ],
  "presets": [                     // 预设值（添加卡片时的默认初始值）
    {
      "name": "Rich text",
      "blocks": [
        { "type": "heading", "settings": { "heading": "Talk about your brand" } },
        { "type": "text", "settings": { "text": "Share information about your brand" } }
      ]
    }
  ]
}
```

### Schema settings type → description_json 值格式

| Schema type | 构建 description_json 时的值格式 |
|------------|--------------------------------|
| `text` / `textarea` / `richtext` | `{"text": "内容", "lang_params": {}}` |
| `image_picker` | `{"src": "", "alt": {"text": "", "lang_params": {}}, "width": 0, "height": 0, "ratio": "", "type": ""}` |
| `select` | 从 `options` 中选一个 `value`（如 `"container-fluid"`） |
| `color` / `color_background` | `"#XXXXXX"` 或 `null` |
| `checkbox` | `true` / `false` |
| `range` | 数值（如 `50`） |
| `header` / `paragraph` | 无配置值（仅 UI 用途，不写入 description_json） |

---

## 常用卡片类型速查

### 文本内容类

| type | 说明 | blocks | 图片 | 适合 |
|------|------|:---:|:---:|------|
| `rich-text` | 富文本 | heading/text/subheading | ⚠️ 可选 | 标题段落 |
| `collapsible-tabs` | 可折叠标签 | item | ⚠️ 可选 | FAQ |
| `custom-content` | 自定义版块 | 丰富(text/image_card/video等) | ⚠️ 可选 | 灵活布局 |

### 图文展示类

| type | 说明 | blocks | 图片 | 适合 |
|------|------|:---:|:---:|------|
| `image-with-text` | 图文模块 | ❌ | 1-2张 | 产品图+说明 |
| `image-with-text-1` | 图片卡片列表 | item | 每block 1张 | 多图并列 |
| `image-with-text-2` | 图文变体2 | ❌ | 1张 | 全宽背景图文 |
| `image-and-text-tab` | 图文 Tab | tab | 每tab 1张 | Tab视图切换图文 |
| `video-and-text-tab` | 视频图文 Tab | tab | 视频/图片 | 视频+图文Tab切换 |
| `multiple-image-with-text-list` | 多图文列表 | item | 每item 1张 | 纵向图文列表 |
| `hotspots-image` | 热点图片 | hotspot | 底图+N个热点图 | 产品部位标注 |
| `icon-box` | 特色图标 | iconbox | 每block 1张 | 功能特色 |

### 对比/规格类

| type | 说明 | blocks | 图片 | 适合 |
|------|------|:---:|:---:|------|
| `compare-highlight` | 对比卡片 | item | 每item 1张 | 产品对比 |
| `specifications` | 规格参数 | spec | ❌ | 技术参数 |
| `specifications_image` | 规格图片 | spec_image | 每block 2张 | 参数图 |

### 媒体/多媒体

| type | 说明 | blocks | 图片 | 适合 |
|------|------|:---:|:---:|------|
| `video` | 视频 | ❌ | ⚠️ 封面 | 产品视频 |
| `collection-tabs` | 专辑Tab | collection | 每block 1张 | 分类展示 |
| `slider` | 幻灯片 | slider_item | 每block 2张 | 轮播 |

> 📌 各卡片的详细字段定义，读取 `docs/theme/schemas/new_default_theme/{type}.json`。
> 📌 通用字段格式（文本对象/图片对象/name对象）见 [product-diy-config.md](./product-diy-config.md)。

---

## 快速示例：用 Schema 构建 rich-text 的 description_json

Schema（`rich-text.json`）定义了 settings 数组 + blocks 数组：

```json
// Schema 节选
"settings": [
  { "type": "select", "id": "container", ... },
  { "type": "color_background", "id": "color_scheme", ... },
  { "type": "range", "id": "padding_top", "default": 52 },
  ...
]
"blocks": [
  { "type": "heading", "settings": [{ "type": "text", "id": "heading" }, { "type": "select", "id": "heading_size", ... }] },
  { "type": "text", "settings": [{ "type": "richtext", "id": "text" }] }
]
```

根据 Schema 构建的 `description_json`：

```json
{
  "rich-text-abc12345": {
    "type": "rich-text",
    "name": { "text": "富文本", "lang_params": { "en": "Rich text", "tw": "富文本" } },
    "settings": {
      "cardID": "rich-text-abc12345",
      "visibility": true,
      "container": "container-fluid",
      "color_scheme": null,
      "content_alignment": "center",
      "padding_top": 52,
      "padding_bottom": 10,
      "animations": "inherit",
      "custom_class": null,
      "custom_css": ""
    },
    "blocks": {
      "heading_1": {
        "type": "heading",
        "name": { "text": "标题", "lang_params": { "en": "Heading", "tw": "標題" } },
        "settings": {
          "heading": { "text": "Product Introduction", "lang_params": {} },
          "heading_size": "h2"
        }
      },
      "text_2": {
        "type": "text",
        "name": { "text": "文本", "lang_params": { "en": "Text", "tw": "文本" } },
        "settings": {
          "text": { "text": "Describe your product here...", "lang_params": {} }
        }
      }
    },
    "block_order": ["heading_1", "text_2"]
  }
}
```
