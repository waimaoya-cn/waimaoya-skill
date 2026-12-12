# 装修卡片值 → 渲染 HTML

> 路径：`POST /api/skill/theme-liquid/get-liquid-html`

## 用途

根据传入的装修卡片配置值（`diy_config`），渲染出对应的 HTML + JS。在**自定义页面装修工作流**中，这是将 `description_json` 转为 `body_html` 的关键步骤。

## 请求参数 (JSON Body)

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `page_type` | string | ✅ | `"page"`（自定义页面）/ `"product"`（商品页面） |
| `diy_config` | Object | ✅ | 装修卡片配置值，即 `{ sections, order }` 结构 |

### diy_config 结构

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `sections` | Object | ✅ | key = `{section_type}-{8位随机ID}`，value = section 完整配置 |
| `order` | Array | ✅ | section 渲染顺序数组，如 `["slider-xxx", "rich-text-xxx"]` |

### sections 子项

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | string | ✅ | section 类型（如 `slider`、`rich-text`、`image-with-text`） |
| `name` | Object | ✅ | 名称，从 `get-diy-navigation-add-sections` API 返回的定义中**直接复制**（text + lang_params.en/tw），严禁自己编造 |
| `settings` | Object | ✅ | 必含 `cardID`、`visibility`、`color_scheme` |
| `blocks` | Object | ✅ | 子块配置，key = `{block_type}_{序号}` |
| `block_order` | Array | ✅ | block 渲染顺序 |

### blocks 子项

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | string | ✅ | block 类型（如 `heading`、`slider_item`、`image`、`tab_content`） |
| `name` | Object | ✅ | 多语言名称，格式同 section name |
| `settings` | Object | ✅ | block 配置项（文字字段用多语言对象，图片字段用 image_picker 格式） |

### 多语言文本对象

```json
{
  "text": "中文文本",
  "lang_params": { "en": "English", "tw": "繁體中文" }
}
```

> 🚨 `lang_params` 是**对象**（`{}`），不是数组（`[]`）。空翻译也用 `{}`，不能用 `[]`。

### 图片值对象

```json
{
  "src": "/diy/15/image/2026/06/21/abc.webp",
  "alt": { "text": "", "lang_params": {} },
  "width": 1920, "height": 900, "ratio": "2.13", "type": ""
}
```

> ⚠️ `src` 只填 path，不填完整 CDN URL。`alt.lang_params` 用 `{}`。

## 请求示例

```bash
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-liquid-html --data body.json
```

body.json（自定义页面装修场景）：
```json
{
    "page_type": "page",
    "diy_config": {
        "sections": {
            "slider-6hxqAlVU": {
                "type": "slider",
                "name": { "text": "幻灯片", "lang_params": { "en": "Slider", "tw": "幻燈片" } },
                "settings": { "cardID": "slider-6hxqAlVU", "visibility": true, "color_scheme": "default" },
                "blocks": {
                    "slider_item_1": {
                        "type": "slider_item",
                        "name": { "text": "图片幻灯片", "lang_params": { "en": "Image Slide", "tw": "圖片幻燈片" } },
                        "settings": {
                            "title": { "text": "Summer Collection", "lang_params": {} },
                            "background": { "src": "", "alt": { "text": "", "lang_params": {} }, "width": 1920, "height": 900, "ratio": "2.13", "type": "" }
                        }
                    }
                },
                "block_order": ["slider_item_1"]
            }
        },
        "order": ["slider-6hxqAlVU"]
    }
}
```

## 响应

```json
{
    "code": 200,
    "data": {
        "content_for_layout": "<div class=\"section_id_slider-6hxqAlVU\">\n  <link href=\"...slideshow.css\" rel=\"stylesheet\">\n  <div class=\"f-slide__wrapper\">...</div>\n</div>",
        "js_code": "<script src=\"...swiper-bundle.min.js\"></script>\n<script>\n  document.addEventListener(...)\n</script>"
    },
    "message": "success"
}
```

| 字段 | 说明 |
|------|------|
| `data.content_for_layout` | 渲染后的 HTML |
| `data.js_code` | 装修卡片交互所需的 JS，含 `<script>` 标签 |

### 🔑 拼接 body_html

```
body_html = content_for_layout + js_code
```

> 🚨 `js_code` 包含 Swiper 轮播初始化、CSS 动画触发等 JavaScript。**丢弃 js_code 会导致所有动效缺失**。即使 `js_code` 返回 `""`（空字符串），也要按此规则拼接。


## 自定义页面装修中的使用

见 **[workflow-page-diy.md](../page/workflow-page-diy.md)** Step 6：

1. Step 4 生成完整的 `description_json` 值
2. Step 5 调用 `get-liquid-html`，`diy_config` 传入 `description_json`
3. 拼接 `body_html = content_for_layout + js_code`
4. Step 6 将 `body_html` + `description_json` + `description_json_status=1` 写入 `page/create` 或 `page/update`

## 注意事项

1. `diy_config` 结构与 DIY 编辑器内部格式完全一致，等价于 `description_json` 的值
2. `sections` 的 key = `{type}-{8位随机字母数字}`，同时等于 `settings.cardID`
3. `name.lang_params` 必须有 `en` 和 `tw` 且有值，name 值本身从 API 定义中复制，不得自己编制
4. 图片的 `src` 只填 path（如 `/diy/15/image/...`），不填完整 URL
5. `alt.lang_params` 用 `{}`（空对象），不用 `[]`
6. 此 API **不会**保存到数据库，仅用于渲染预览/生成 HTML
