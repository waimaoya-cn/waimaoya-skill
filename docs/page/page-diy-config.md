# Page DIY — JSON 配置指南

> 如何从 `.liquid` 文件读取 schema → 构建正确的 `description_json` 配置值。

---

## 文件读取

```bash
'{"theme_id":"{id}","dir_name":"sections","file_name":"{type}.liquid"}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-file-content
```

返回的 `data.file_content.content` 是完整的 `.liquid` 文件内容（字符串），从中截取 `{% schema %}` 和 `{% endschema %}` 之间的 JSON，`JSON.parse` 得到 schema 对象。

---

## JSON 结构

### 顶层

```json
{
  "sections": {
    "{type}-{8位随机ID}": { /* section 配置 */ }
  },
  "order": ["{type}-{8位随机ID}"]
}
```

- `sections` 的 key = `{type}-{8位随机字母数字}`，必须等于 `settings.cardID`
- `order`：数组，决定 section 从上到下的渲染顺序

### Section

```json
{
  "type": "rich-text",
  "name": { "text": "富文本", "lang_params": { "en": "Rich Text" } },
  "settings": {
    "cardID": "rich-text-abc12345",
    "visibility": true,
    "color_scheme": "default",
    /* 其他配置项 */
  },
  "blocks": {
    "heading_1": {
      "type": "heading",
      "name": { "text": "标题", "lang_params": {} },
      "settings": { "heading": { "text": "...", "lang_params": {} } }
    }
  },
  "block_order": ["heading_1"]
}
```

- `name` 的值从 schema 的顶层 `name` 字段**直接复制**
- `type` = 卡片类型标识
- `blocks` 和 `block_order` 可为空对象/空数组

---

## Schema 类型 → JSON 值格式

核心规则：**schema 的 `id` → JSON settings 的 key，schema 的 `type` + `default` → 值的格式。**

### 基本类型

| Schema type | JSON 值格式 | 示例 |
|---|---|---|
| `text` (单行) | `string` | `"custom_class": ""` |
| `text` (多行, `input_type:"textarea"`) | `string` | `"custom_css": ""` |
| `number` | `number` | `"desktop_columns": 3` |
| `checkbox` | `boolean` | `"visibility": true` |
| `select` | `string`（options 中的一个 value） | `"container": "w-full"` |
| `radio` | `string`（options 中的一个 value） | `"layout": "layout-1"` |
| `range` | `number` | `"padding_top": 50` |

### 选择器

| Schema type | JSON 值格式 | 示例 |
|---|---|---|
| `image_picker` / `image` | `{src, alt: {text, lang_params}, width, height, ratio, type}` | 见下方 |
| `url` | `{url_type, url_value, object_id, object_title}` | `{"url_type":"page","url_value":"/pages/about","object_id":"","object_title":""}` |
| `color` | `string` (hex) | `"#FFFFFF"` |
| `color_scheme` | `string` (方案名) | `"default"` |
| `language_input` | `{text, lang_params}` | 见下方 |

### 无需填值（仅 schema 展示用）

| Schema type | 说明 |
|---|---|
| `header` | 分组标题，不在 settings JSON 中出现 |
| `paragraph` | 描述文字，不在 settings JSON 中出现 |

---

## 多语言文本对象

```json
{
  "heading": {
    "text": "中文文本",
    "lang_params": { "en": "English", "tw": "繁體中文" }
  }
}
```

- `lang_params` 是**对象 `{}`**，不是数组 `[]`
- 空翻译用 `{}`，不能用 `[]`
- sample JSON 中有些用了 `[]`，使用时必须改
- ⚠️ **Page DIY 不做多语言翻译**，所有 `lang_params` 统一用 `{}`；`text` 用店铺默认语言

---

## 图片值对象

```json
{
  "image": {
    "src": "/diy/15/image/2026/07/27/abc.webp",
    "alt": { "text": "", "lang_params": {} },
    "width": 1920,
    "height": 900,
    "ratio": "2.13",
    "type": ""
  }
}
```

- `src` 只填 path，不填完整 CDN URL
- `alt.lang_params` 用 `{}`
- 未上传图片时，全部字段填空值：`"src":"","width":"","height":"","ratio":"","type":""`

---

## url 值对象

```json
{
  "button_link": {
    "url_type": "page",
    "url_value": "/pages/about-us",
    "object_id": "",
    "object_title": ""
  }
}
```

| url_type | url_value | 说明 |
|---|---|---|
| `"page"` | `/pages/{handle}` | 自定义页面 |
| `"product"` | `/products/{handle}` | 商品详情 |
| `"collection"` | `/collections/{handle}` | 专辑页 |
| `"http"` | `https://...` | 外部链接 |
| `""` | `""` | 无链接 |

---

## color_scheme 说明

`color_scheme` 字段的可用值来自主题配置的配色方案。通过 `get-diy-navigation-add-sections` API 的返回数据中可获取（`data.theme.color_schemes`）。

常用值：`"default"`、`"dark"`、`"footer"`。部分卡片允许 `null`（无背景色）。

---

## 通用 settings 字段

多数 static 卡片共享的基础配置：

| 字段 | 类型 | 说明 |
|---|---|---|
| `cardID` | string | 必须等于 section 的 key |
| `visibility` | boolean | `true`=显示 |
| `container` | string | `"w-full"`=全宽 / `"container-fluid"`=居中容器 |
| `color_scheme` | string/null | 配色方案名 |
| `padding_top` | number | 上内边距（px） |
| `padding_bottom` | number | 下内边距（px） |
| `custom_class` | string/null | 自定义 CSS class |
| `custom_css` | string | 自定义 CSS |
| `heading` | language_input | 标题 |
| `subheading` | language_input | 副标题 |
| `description` | language_input | 描述文字 |
| `button_label` | language_input | 按钮文字 |
| `button_link` | url | 按钮链接 |
| `animations` | select | 动画效果（通常 `"inherit"`） |

> ⚠️ 不同 section 字段名可能不同！如 `image-with-text-2` 用 `title/subtitle/text` 而非 `heading/subheading/description`。详见 [page-diy-gotchas.md](./page-diy-gotchas.md)。

---

## 样本模板

`samples/` 下有现成的 `description_json` 示例 JSON。可直接加载、替换文字/图片后使用，无需从头构建。

- B2C：`samples/new_default_theme/common/`（6 个）
- B2B：`samples/new_default_theme_b2b/common/`（6 个）+ `solar/`（13 个）

索引文件：`sample_page_data.json`（含名称、预览图 URL、适用场景）。
