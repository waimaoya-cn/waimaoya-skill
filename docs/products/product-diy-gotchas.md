# 商品描述装修常见坑 & 注意事项

> 📌 本文件列出**商品描述独有的坑**。
> 📌 通用卡片配置坑 → [../theme/section-config-gotchas.md](../theme/section-config-gotchas.md)（content 不显示、字段名错误、缺少 blocks 等）
>
> 🚨 **IR #19** — 宽松模式约束：禁止 dynamic/form/addon、优先无图卡片、图文比 ≤ 1:2、总数 ≤ 8 |
> 🚨 **IR #20** — 商品隔离：每个商品描述从零生成，不受历史对话中其他商品影响。生成前自检：是否存在历史商品词汇？是→剔除重来 |

---

## 语言相关

### ❌ `lang_params: []`

所有文本字段的 `lang_params` 必须是 `{}`（空对象），不能是 `[]`（空数组）。

```json
// ❌ 错误
{ "text": "My Product", "lang_params": [] }

// ✅ 正确
{ "text": "My Product", "lang_params": {} }
```

> 🚨 **IR #4**：`lang_params` 永远 `{}`。

### ❌ 不需要多语言翻译

商品描述装修与 Page DIY 一致，只使用默认语言，不需要 `en`/`tw` 翻译。

但 **section/block 的 `name.lang_params` 必须包含 `en` 和 `tw`**（这些值从 API 定义中复制）。

---

## block type 陷阱

### ❌ block type 写成 section type

每个 section 的 `blocks` 中，子卡片的 `type` 值**不是** section type（如 `"collapsible-tab"`），而是 schema 中 `max_blocks[].type` 定义的值（如 `"item"`）。

| Section type | 错误的 block type | ✅ 正确的 block type |
|-------------|------------------|---------------------|
| `collapsible-tabs` | `"collapsible-tab"` ❌ | `"item"` |
| `icon-box` | `"icon-box"` ❌ | `"iconbox"` |
| `image-with-text-1` | `"image-with-text"` ❌ | `"item"` |
| `compare-highlight` | `"compare"` ❌ | `"item"` |
| `hotspots-image` | `"hotspots"` ❌ | `"hotspot"` |

> 🚨 **IR #29**：block type 值必须从预提取 schema 或 .liquid 文件的 `max_blocks[].type` 读取，**不能自己编造**。写错 → 卡片不渲染/内容不显示。

---

## 图片相关

### ❌ 图片缺少 width/height/ratio

```json
// ❌ 错误
{ "src": "/diy/{shop_id}/image/xxx.webp", "alt": { "text": "", "lang_params": {} } }

// ✅ 正确
{ "src": "/diy/{shop_id}/image/xxx.webp", "alt": { "text": "", "lang_params": {} }, "width": 1920, "height": 900, "ratio": "2.13", "type": "" }
```

> 🚨 **IR #11**：`width`、`height`、`ratio` 缺一不可。

### ❌ 图片 src 填完整 CDN URL

```json
// ❌ 错误
"src": "__SITE_ATTACHMENT_BASE__/diy/{shop_id}/image/xxx.webp"

// ✅ 正确
"src": "/diy/{shop_id}/image/xxx.webp"
```

> 🚨 **IR #8**：只填 path，系统自动拼接 CDN 域名。

### ❌ alt.lang_params 用 `[]`

```json
// ❌ 错误
"alt": { "text": "", "lang_params": [] }

// ✅ 正确
"alt": { "text": "", "lang_params": {} }
```

> 🚨 **IR #12**：`alt.lang_params` 始终 `{}`。

---

## Section 相关

### ❌ cardID 不等于 section key

```json
// ❌ 错误
"sections": {
  "slider-abc12345": {
    "type": "slider",
    "settings": { "cardID": "slider-xyz67890" }  // ← 不一致！
  }
}

// ✅ 正确
"sections": {
  "slider-abc12345": {
    "type": "slider",
    "settings": { "cardID": "slider-abc12345" }
  }
}
```

> 🚨 **IR #9**：`settings.cardID` 必须等于 `sections` 中的 key。

### ❌ order 数组缺失/不同步

添加/删除 section 时，必须同时维护 `sections` 对象和 `order` 数组。

```json
// 添加 section
// 1. sections["new-type-abcdefgh"] = {...}
// 2. order.push("new-type-abcdefgh")

// 删除 section
// 1. delete sections["old-type-xxxxxxxx"]
// 2. order = order.filter(k => k !== "old-type-xxxxxxxx")
```

### ❌ 使用了 dynamic/form/addon 卡片

商品描述只用 `static` 卡片。dynamic 类含数据选择器（需真实商品的专辑/产品数据），不适合纯展示。

```json
// ❌ 禁止在商品描述中使用
"collection-list"     // dynamic: 需要专辑数据选择器
"product-tabs"         // dynamic: 需要产品数据选择器
"blog-posts"           // dynamic: 需要博客数据
"contact-form"         // form: 表单
"newsletter"           // form: 订阅表单
```

---

## 通用坑

### ❌ section 配置项留空

section settings 和 block settings 的每个字段都要填值。**禁止留空字符串 `""` 给 select/range/checkbox 字段。**

```json
// ❌ 错误：color_scheme 留空
"settings": { "color_scheme": "" }

// ✅ 正确：null 或 "default"
"settings": { "color_scheme": null }
```

> 🚨 **IR #15**：按 schema type 填默认值：select 取第一个 option、range 取 default、color 填 null。

### ❌ 文本用了非默认语言

所有 `text` 内容必须使用 `system-setting/basic-get` 返回的默认语言。

```json
// 默认语言 en → ❌ 错误：用了中文
{ "text": "产品介绍", "lang_params": {} }

// 默认语言 en → ✅ 正确：英文
{ "text": "Product Introduction", "lang_params": {} }
```

> 🚨 **IR #16**：调用 `system-setting/basic-get`，取 `data.language` 确定默认语言。

### ❌ 忘记拼接 js_code

```js
// ❌ 错误
body_html = content_for_layout  // 丢失 js_code！

// ✅ 正确
body_html = content_for_layout + js_code
```

> 🚨 **IR #6**：即使 `js_code` 为空字符串，也要按规则拼接。丢失 js_code 会导致轮播、动画等功能失效。

### ❌ 更新时传了完整 product 对象

更新商品描述时只传需要修改的字段：

```json
// ❌ 错误：传了整个 product 对象
{
  "id": 1234,
  "product": { "title": "...", "body_html": "...", "type": 1, ... }
}

// ✅ 正确：只传描述相关字段
{
  "id": 1234,
  "product": {
    "body_html": "...",
    "description_json": {...},
    "description_json_status": 1
  }
}
```

### ❌ page_type 写成了 "page"

商品描述渲染 HTML 时必须用 `"product"`：

```bash
# ❌ 错误
'{"page_type":"page","diy_config":{...}}'

# ✅ 正确
'{"page_type":"product","diy_config":{...}}'
```

---

## custom_css / custom_class

### ❌ color_scheme 用了不存在的方案名

```json
// ❌ 错误：自己编造方案名
"color_scheme": "warm-brown"

// ✅ 正确：从 settings_data.json 的 color_schemes 中选
"color_scheme": "default"   // 或 null
```

> 🚨 必须先调用 `get-file-content(dir_name=config, file_name=settings_data.json)` 读取可用方案列表。

### ❌ custom_css 选择器太宽泛

```css
/* ❌ 错误：影响所有 section */
.f-section { padding: 80px; }

/* ✅ 正确：精确定位当前 section */
.f-richtext__content { font-size: 16px; }
```

### ❌ custom_class 填了模版中不存在的 class

```json
// ❌ 可能无效（模版CSS中没有 .my-layout）
"custom_class": "my-layout"

// ✅ 安全
"custom_class": null
```

### ❌ 忘记设置 description_json_status

必须同时设置：

```json
{
  "description_json_status": 1,
  "description_json": { "sections": {...}, "order": [...] },
  "body_html": "<content_for_layout + js_code>"
}
```

> 🚨 **IR #7**：三联缺一不可。

---

## 布局相关

### 卡片顺序不合理

商品描述的卡片排列应遵循自然阅读流：

```
1. 标题/概述 (rich-text)          ← 产品是什么
2. 卖点/亮点 (icon-box / hotspots-image)  ← 为什么选它
3. 详细描述 (image-with-text)     ← 展开说明
4. 对比/规格 (compare-highlight / specifications) ← 数据支撑
5. 场景展示 (usage scenario cards) ← 怎么使用
6. FAQ (collapsible-tabs)         ← 解答疑虑
```

### 图片过多

商品描述主要用于信息传递，不要一页塞满图片。建议：

- `rich-text` 段落间适当插入 `image-with-text` 做视觉分隔
- `image-with-text-1` 不超过 5 个 block
- `gallery` 不超过 6 张图
