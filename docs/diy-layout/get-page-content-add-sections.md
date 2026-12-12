# 自定义页面 — 可添加的 Section 列表

`GET /api/skill/theme-liquid/get-page-content-diy-navigation-add-sections`

获取自定义页面（`page_type = "page"`）中可添加到内容区（`content_for_layout`）的装修模块列表。

> 🚨 **铁律：只有 `section_arr.static` 和 `section_arr.css` 中的卡片才能用于自定义页面内容装修。** 此 API 返回的 `section_arr` 是对象结构 `{ static: [...], css: [...], dynamic: [...], form: [...], addon: [...] }`，直接从对应子数组中取值即可，无需再按 card_type 过滤。
>
> static 数组 + css 数组去重后共 **34 个**唯一类型（`banner-with-slider` 在 static 中重复出现 2 次）。

## 请求参数

无请求参数（GET 请求，body 为空）。

> ⚠️ 注意：此 API 不需要 `theme_id` / `sections_type` / `page_type` 参数（不同于 `get-diy-navigation-add-sections`）。

## 请求示例

```bash
node scripts/proxy/api-call.js GET /api/skill/theme-liquid/get-page-content-diy-navigation-add-sections
```

## 响应

### 成功 (code=200)

```json
{
    "code": 200,
    "message": "success",
    "data": {
        "tab_title": {},
        "sections": {
            "section_arr": {
                "static": ["banner-with-slider", "slider", "rich-text", ...],
                "dynamic": ["collection-list", "product-tabs", ...],
                "form": ["contact-form", "newsletter"],
                "addon": ["aliylbb-recommend-common", ...],
                "css": ["custom-code"]
            },
            "groups": [...]
        }
    }
}
```

## 自定义页面可用的 Section 类型（34 个 ALLOWED — static + css）

> 🚨 直接从 `data.sections.section_arr.static` + `data.sections.section_arr.css` 取值，这是唯一正确的来源。

### 图片/视觉类

| type | 说明 |
|------|------|
| `banner-with-slider` | Banner 轮播 |
| `slider` | 幻灯片轮播 |
| `video-hero` | 视频 Hero |
| `video` | 视频模块 |
| `gallery` | 图片画廊 |
| `image-comparison` | 图片对比 |
| `image-with-text` | 图文模块（主） |
| `image-with-text-1` | 图文模块（变体1） |
| `image-with-text-2` | 图文模块（变体2） |
| `multiple-image-with-text` | 多图文模块 |
| `hotspots-image` | 热点图 |
| `icon-box` | 图标盒子 |
| `collage-tabs` | 拼贴标签页 |
| `maps` | 地图 |
| `brand-list` | 品牌列表 |

### 文本内容

| type | 说明 |
|------|------|
| `rich-text` | 富文本 |
| `collapsible-tabs` | 折叠标签页 |
| `press` | 媒体报道 |
| `testimonials` | 客户评价 |
| `countdown-timer` | 倒计时 |
| `scrolling-promotion` | 滚动促销 |
| `promotion-banner` | 促销 Banner |
| `promotion-countdown-timer` | 促销倒计时 |

### 代码/布局

| type | 说明 |
|------|------|
| `custom-code` | 自定义代码（css，唯一 css 类） |
| `empty-space` | 空白间距 |
| `custom-content` | 自定义内容 |

### 联盟营销专用

| type | 说明 |
|------|------|
| `affiliate-banner-card` | 联盟 Banner 卡片 |
| `affiliate-login-2-card` | 联盟登录卡片 v2 |
| `affiliate-login-card` | 联盟登录卡片 |
| `affiliate-questions-card` | 联盟问答卡片 |
| `affiliate-step-icon-card` | 联盟步骤图标 |
| `affiliate-text-content-card` | 联盟文本卡片 |
| `affiliate_banner_card` | 联盟 Banner |
| `affiliate_banner_page` | 联盟 Banner 页面 |

### 🚫 不可用于自定义页面内容装修

| 分类 | 类型 | 原因 |
|------|------|------|
| dynamic (14) | `cascading-collection`, `cascading-product`, `collection-image-showcase`, `collection-list`, `collection-showcase`, `collection-tabs`, `favorite-product-slider`, `blog-posts`, `featured-collection`, `featured-collection-banner`, `featured-product-slider`, `product-bundles`, `product-tabs`, `lookbook` | 动态数据绑定，需要真实数据 |
| form (2) | `contact-form`, `newsletter` | 表单类型 |
| addon (3) | `aliylbb-recommend-common`, `custom-review`, `short-video-list` | 第三方插件 |

## card_type 说明

| card_type | 含义 | 自定义页面可用? |
|-----------|------|:---:|
| `static` | 静态内容（文字、图片、按钮） | ✅ 可用 |
| `css` | CSS 代码模块 | ✅ 可用（仅 `custom-code`） |
| `dynamic` | 动态数据绑定 | 🚫 禁止 |
| `form` | 表单 | 🚫 禁止 |
| `addon` | 第三方插件 | 🚫 禁止 |

---

## 与 home / product 页面的差异

| type | 自定义页面 | 首页 | 商品详情页 |
|------|:---:|:---:|:---:|
| common static cards | ✅ | ✅ | ✅ |
| collection / product dynamic cards | ❌ | ✅ | ❌ |
| form cards | ❌ | ✅ (首页) | ❌ |
| custom-code | ✅ (css) | ❌ | ❌ |
| affiliate cards | ✅ | ❌ | ❌ |

---

## 编码示例

### 获取可用类型

直接调用 API：

```bash
node scripts/proxy/api-call.js POST /api/skill/theme-liquid/get-page-content-diy-navigation-add-sections --data temp/_q.json
# temp/_q.json: {"theme_id":"1056","page_type":"page"}
```

从返回的 `data.sections.section_arr.static` 和 `data.sections.section_arr.css` 取类型。

---

## 优先选不需要图的卡片

**优先选不需要图的卡片**：`rich-text`、`collapsible-tabs`。

**需要图片的卡片控制数量**：`slider`（1 block → 2 张图 PC+Mobile）、`image-with-text`（1 张图）、`gallery`（多图）。

> 选卡清单：先确定内容结构，再从允许列表中匹配最合适的卡片类型。不可用的卡片（dynamic/form/addon）不要出现在任何计划中。
