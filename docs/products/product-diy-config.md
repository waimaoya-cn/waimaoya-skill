# 商品描述装修配置详解

> `description_json` 的结构、字段含义和构建规则。
> 
> 📌 本文件描述如何根据 Schema 定义构建 `description_json`。
> 📌 Schema 语法 → [../theme/liquid/schema/schema-basic.md](../theme/liquid/schema/schema-basic.md)
> 📌 值类型 → [../theme/liquid/schema/schema-values.md](../theme/liquid/schema/schema-values.md)
> 📌 预提取 Schemas → [../theme/schemas/new_default_theme/](../theme/schemas/new_default_theme/)

---

## 核心原理

**`description_json` 中的每个字段值，都来自对 Section Schema 的填充。**

```
Section .liquid 文件
  └─ {% schema %} {...} {% endschema %}
       ├─ settings[]  → section.settings 的字段定义
       ├─ blocks[]    → section.blocks 的子卡片类型定义
       └─ presets[]   → 默认初始值（参考）

          ↓ 根据 schema 定义的类型 → 填入对应格式的值

description_json
  └─ sections.{key}.settings  ← 按 settings[].id 填入值
  └─ sections.{key}.blocks    ← 按 blocks[].type 创建子卡片
```

---

## description_json 结构

> 🚨 **顶层必须同时有 `sections` 和 `order`**。缺少 `order` 数组会导致模板无法正确渲染，商品描述不会显示装修内容。

```json
{
  "sections": {
    "{type}-{8位随机ID}": {
      "type": "section_type",
      "name": { "text": "中文名", "lang_params": { "en": "English name", "tw": "繁體名稱" } },
      "settings": {
        "cardID": "{type}-{8位随机ID}",
        "visibility": true,
        "container": "container-fluid",
        "color_scheme": null,
        ...// 卡片特有字段，根据 schema 填充
      },
      "blocks": { ... },
      "block_order": [...]
    }
  },
  "order": ["{type}-xxx", ...]
}
```

---

## Schema type → description_json 值映射

| Schema `type` | description_json 中的值 | 示例 |
|--------------|------------------------|------|
| `text` | `{"text": "内容", "lang_params": {}}` | `{"text": "Hello", "lang_params": {}}` |
| `textarea` | 同上 | 同上 |
| `richtext` | 同上 | `{"text": "<p>HTML content</p>", "lang_params": {}}` |
| `image_picker` | `{"src": "", "alt": {"text":"","lang_params":{}}, "width": 0, "height": 0, "ratio": "", "type": ""}` | 图片值对象 |
| `select` | 从 schema options 选一个 value | `"container-fluid"` |
| `color` | `"#RRGGBB"` 或 `null` | `"#FFFFFF"` |
| `color_background` | `"#RRGGBB"` 或 `null` | `null` |
| `checkbox` | `true` / `false` | `true` |
| `range` | 数值 | `50` |
| `header` / `paragraph` | 不写入（仅 UI 用途） | — |

> 📌 每个 section 还有两个通用的高级配置字段（所有卡片都有）：
> - `custom_class` (string\|null) — CSS class 附加到 section 外层，默认 `null`
> - `custom_css` (string) — 直接注入的 CSS 代码，默认 `""`

### 文本字段（text / textarea / richtext）

```json
{ "text": "Default language content", "lang_params": {} }
```

> 🚨 **IR #4/#5**：`lang_params` 始终 `{}`，不做多语言翻译。

### 图片字段（image_picker）

```json
{
  "src": "/diy/{shop_id}/image/xxx.webp",
  "alt": { "text": "", "lang_params": {} },
  "width": 1920, "height": 900, "ratio": "2.13", "type": ""
}
```

> 🚨 `src` 只填 path（不含 CDN 域名）。`alt.lang_params` 用 `{}`。

### Select 字段

从 schema 的 `options[]` 中选值：

```json
// Schema：{"type":"select","id":"container","options":[
//   {"value":"container-fluid","label":"Full width"},
//   {"value":"container","label":"Fixed width"}
// ]}

// description_json value → "container-fluid"
```

---

## 构建规则

### 1. 从 Schema 获取所有字段

读取预提取 schema（`docs/theme/schemas/{identity}/{type}.json`）或实时读 `.liquid` 文件的 `{% schema %}`。

### 2. 逐字段填充 settings

遍历 schema 中的 `settings[]` 数组，为每个字段填入值：

| 字段类型 | 填充策略 |
|---------|---------|
| `text` 类 | 根据产品信息填入内容，`lang_params: {}` |
| `image_picker` | 先留 `src: ""`，Step 5 生图后回填 |
| `select` | 从 options 中选取合适的 value（通常用 default） |
| `color_background` | 商品描述通常用 `null` |
| `checkbox` | 按设计意图选 `true`/`false` |
| `range` | 使用 default 值或按设计调整 |
| `header`/`paragraph` | 跳过（不写入） |

### 3. 创建 blocks

1. 确定需要哪些 block type（从 schema 的 `blocks[]` 中选）
2. 每个 block 的 `type` 对应 schema 中 `blocks[].type`
3. block 的 `name` 从 schema 的 `blocks[].name` 复制 + 加 `lang_params` 翻译
4. block 的 `settings` 按同上的字段类型规则填充
5. `block_order` 列出所有 block key 的顺序

### 4. 生成 section key 和 cardID

```js
// 格式: {type}-{8位随机字母数字}
function generateCardID(type) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return `${type}-${id}`;
}
```

> 🚨 **IR #9**：`settings.cardID` 必须等于 section 在 `sections` 对象中的 key。

### 5. 维护 order 数组

- 添加 section → `order.push(key)`
- 删除 section → 从 `order` 移除对应 key
- 调整顺序 → 移动 `order` 中元素的位置

---

## body_html 生成

```bash
'{"page_type":"product","diy_config":DESC_JSON}' \
  | node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-liquid-html
```

```
body_html = data.content_for_layout + data.js_code
```

---

## 最终 payload

### product/create

```json
{
  "product": {
    "title": "...",
    "body_html": "content_for_layout + js_code",
    "description_json": { "sections": {...}, "order": [...] },
    "description_json_status": 1
  },
  "images": [...],
  "variants": [...]
}
```

### product/update

```json
{
  "id": 1234,
  "product": {
    "body_html": "...",
    "description_json": {...},
    "description_json_status": 1
  }
}
```

---

## 参考

- **[../theme/liquid/schema/schema-basic.md](../theme/liquid/schema/schema-basic.md)** — Schema 结构基础
- **[../theme/liquid/schema/schema-values.md](../theme/liquid/schema/schema-values.md)** — 所有值类型详解
- **[../theme/liquid/schema/schema-items.md](../theme/liquid/schema/schema-items.md)** — Block/item 类型
- **[../theme/schemas/new_default_theme/](../theme/schemas/new_default_theme/)** — B2C 预提取 schemas
- **[../theme/section-config-gotchas.md](../theme/section-config-gotchas.md)** — 卡片配置常见坑
- **[product-diy-cards.md](./product-diy-cards.md)** — 常用卡片速查
- **[product-diy-gotchas.md](./product-diy-gotchas.md)** — 本工作流独有坑
