# Schema 值类型参考

> 核心规则：**Schema 的 `id` → 配置值的 key，`type` + `default`/`options` → 值的格式和可选范围。**
> 
> 示例：schema `{"type":"select","id":"container","default":"w-full","options":[...]}` → 配置值 `"container": "w-full"`

## 如何通过 Schema + 已有 JSON 对照学习

读取任意 section 文件的 `{% schema %}`，再对照 `templates/home.json` 中该 type 的 section 配置值，即可知道每种 schema type 对应的值格式。

示例对照：
- `sections/slider.liquid` 的 schema 定义 `"type": "select", "id": "container", "default": "w-full"`
- `templates/home.json` 中 `"slider-xxx": { "settings": { "container": "w-full" } }`
- 结论：select 类型的值 = options 中的一个 value 字符串

---

## 各 Schema 类型的值格式

### 文本显示（不给值，仅 UI 展示）

| type | 值格式 | 示例 |
|------|--------|------|
| `header` | 不在 settings 中出现 | — |
| `paragraph` | 不在 settings 中出现 | — |

### 基本类型

| type | 值格式 | 示例 |
|------|--------|------|
| `text` | string | `"custom_class": "f-custom-slideshow"` |
| `text` (多行, `input_type: "textarea"`) | string | `"custom_css": ""` |
| `number` | number | `"autorotate_speed": 5` |
| `checkbox` | boolean | `"show_overlay": false` |
| `radio` | string（options 中一个 value） | `"content_alignment": "left"` |
| `select` | string（options 中一个 value） | `"container": "w-full"` |
| `range` | number | `"padding_top": 100` |
| `textarea` / `html` / `richtext` | string | — |
| `language_input` | object `{text, lang_params}` | `"heading": {"text":"标题","lang_params":{"en":"Title"}}` |
| `language_input` (多行) | object `{text, lang_params}` | — |
| `video_url` | object `{id, type, url}` | — |
| `color_scheme_group` | 仅用于全局配置 `settings_schema.json` | — |

### 基本选择器

| type | 值格式 | 示例 |
|------|--------|------|
| `image_picker` / `image` | object `{src, alt: {text, lang_params}, width, height, ratio, type}` | `"image":{"src":"https://...","alt":{"text":"","lang_params":[]},"width":720,"height":726,"ratio":"0.99","type":""}` |
| `video` | — | — |
| `url` | object `{url_type, url_value, object_id, object_title}` | `"button_link":{"url_type":"product","url_value":"/products/xxx","object_id":"123","object_title":""}` |
| `color` | string (hex) | `"#FFFFFF"` |
| `color_scheme` | string (方案名) | `"color_scheme": "dark"` |
| `font_picker` | object `{id, name, family}` | `{"id":"d-22","name":"Regular","family":"regular"}` |
| `time_picker` | — | — |
| `language` | —（不生成配置值） | — |
| `currency` | —（不生成配置值） | — |

### 业务选择器

| schema type | section_item_type 值 | section_item_param 字段 |
|-------------|---------------------|------------------------|
| `link_list` | menu | `{id, editId, title, handle}` |
| `section_item_type:product_collection` | product_collection | `{id, title, handle}` |
| `collection`（Shopify 兼容） | product_collection_products | `{id, title, handle}` |
| `section_item_type:product` | product | `{id}` |
| `section_item_type:blog_collection_articles` | blog_collection_articles | `{id, title}` |
| `section_item_type:custom_review` | custom_review | `{review_type, review_ids[], review_names[]}` |
| `section_item_type:custom_page` / `page` | custom_page | — |

> ⚠️ **`section_item_type:blog_collection` 这个 schema type 不存在**，之前文档有误。

通用结构（所有业务选择器共享）:
```json
{
  "section_item_type": "具体类型的值",
  "section_item_param": { ... },
  "section_item_data": ""
}
```
- `section_item_data` 始终为空字符串 `""`
- 未选择任何对象时 `id` 为空字符串 `""`

#### 1. 菜单 (link_list)

```json
"main_menu": {
  "section_item_type": "menu",
  "section_item_param": { "id": 1, "editId": "", "title": "Header menu", "handle": "" },
  "section_item_data": ""
}
```

#### 2. 专辑选择器 (section_item_type:product_collection)

```json
"collection_1": {
  "section_item_type": "product_collection",
  "section_item_param": { "id": 372, "title": "53535243", "handle": "53535243" },
  "section_item_data": ""
}
```

#### 3. 产品列表选择器 (collection)

```json
"collection": {
  "section_item_type": "product_collection_products",
  "section_item_param": { "id": 373, "title": "321432", "handle": "321432" },
  "section_item_data": ""
}
```

#### 4. 单个产品选择器 (section_item_type:product)

```json
"product_1": {
  "section_item_type": "product",
  "section_item_param": { "id": "" },
  "section_item_data": ""
}
```

#### 5. 博客文章选择器 (section_item_type:blog_collection_articles)

```json
"blog": {
  "section_item_type": "blog_collection_articles",
  "section_item_param": { "id": 125, "title": "waimaoya new2" },
  "section_item_data": ""
}
```

#### 6. 商品评论汇总 (section_item_type:custom_review)

最新评论 (`review_type: "2"`):
```json
"review_data": {
  "section_item_type": "custom_review",
  "section_item_param": { "review_type": "2", "review_ids": [], "review_names": [] },
  "section_item_data": ""
}
```

自定义评论 (`review_type: "1"`):
```json
"review_data": {
  "section_item_type": "custom_review",
  "section_item_param": {
    "review_type": "1",
    "review_ids": [420, 398],
    "review_names": ["This product exceeded...", "..."]
  },
  "section_item_data": ""
}
```

---

## 公共配置项（多数卡片都会有的）

| id | type | 值格式 | 说明 |
|----|------|--------|------|
| `cardID` | 系统注入 | string | section 唯一 ID，如 `"slider-DSzWjtHH6H"`。**不需要填，系统自动生成** |
| `visibility` | checkbox | boolean | 是否显示该卡片 |
| `container` | select | string | 容器类型：`"container-fluid"` / `"w-full"` / `"container"` |
| `color_scheme` | color_scheme | string | 配色方案名称 |
| `heading` | language_input | object `{text, lang_params}` | 标题 |
| `subheading` | language_input | object `{text, lang_params}` | 副标题 |
| `description` | language_input | object `{text, lang_params}` | 描述文字 |
| `padding_top` | range | number | 上内边距 |
| `padding_bottom` | range | number | 下内边距 |
| `custom_class` | text | string | 自定义 CSS class |
| `custom_css` | text (多行) | string | 自定义 CSS |
| `animations` | select | string | 动画效果：`"inherit"` / `"none"` 等 |

## 多语言文本格式

凡是 `language_input` 类型或名称/标题类字段，值格式统一为：

```json
{
  "text": "默认文本",
  "lang_params": {
    "en": "English text",
    "tw": "繁體中文"
  }
}
```

- `text`: 默认语言文本（必填）
- `lang_params`: 其他语言的翻译（可为空对象 `{}` 或空数组 `[]`）
- 如果只填默认语言，`lang_params` 写 `{}` 或 `[]`

## 图片值格式

```json
{
  "src": "https://cdn.example.com/image.jpg",
  "alt": { "text": "alt文字", "lang_params": {} },
  "width": 1800,
  "height": 628,
  "ratio": "2.87",
  "type": ""
}
```

- `src`: 图片 URL（**必须先上传获取 CDN URL**）
- `alt`: 多语言 alt 文字
- `width` / `height`: 图片原始尺寸
- `ratio`: 宽高比（字符串格式如 `"2.87"`）
- `type`: 通常为空字符串 `""`

## 链接值格式

```json
{
  "url_type": "product|collection|page|blog|home|...",
  "url_value": "/products/xxx",
  "object_id": "123",
  "object_title": ""
}
```

- `url_type`: 链接类型枚举。可选值从业务选择器菜单获取（product / collection / page / blog_collection / home / search / cart / 自定义 URL 等）
- `url_value`: 链接路径
- `object_id`: 关联对象的 ID
- `object_title`: 对象名称（可选）
- 空链接（不设链接）写 `{"url_type":"","url_value":"","object_id":"","object_title":""}`

## 业务选择器值格式（通用模式）

所有 `section_item_type:xxx` 类型的值遵循统一格式：

```json
{
  "section_item_type": "product_collection",
  "section_item_param": { "id": "" },
  "section_item_data": ""
}
```

- `section_item_type`: 选择器类型（对应 schema type）
- `section_item_param`: 选中对象的参数，通常含 `id`，某些类型还含 `title` / `handle`
- `section_item_data`: 通常为空字符串 `""`
- 未选择任何对象时：`section_item_param.id` 为 `""`

## Presets（预设值）值格式

当从后台"添加卡片"菜单选择 section 时，系统根据 `{% schema %}` 中 `presets` 的定义创建初始配置值。

### 添加到 templates/*.json 时的结构

```json
"section-id-abc123": {
  "type": "slider",
  "name": { "text": "幻灯片", "lang_params": { "en": "Slideshow" } },
  "settings": { ... },
  "blocks": {
    "slider_item_1": { "type": "slider_item", "name": {...}, "settings": {...} },
    "slider_item_2": { "type": "slider_item", "name": {...}, "settings": {...} }
  },
  "block_order": ["slider_item_1", "slider_item_2"]
}
```

### 与 presets 的对应关系

| presets 字段 | 对应写入 templates/*.json 的 |
|-------------|---------------------------|
| `name` | `"name"` |
| `settings` | `"settings"`（覆盖 schema 中 settings 的 `default`） |
| `blocks[].type` | 创建对应数量的子卡片，每个 `"type": "xxx"`，使用 blocks 定义的 `limit` 和 `default` 值 |
| `category` | 仅用于后台 UI 分类显示，不写入 JSON |
| `card_type` | 固定 `"static"`，不写入 JSON |

### 构造 presets 的方法

1. 确定预设的 `name` 和 `category`
2. 如需覆盖默认值，在 `settings` 中写 `{ "配置项id": "预设值" }`
3. 在 `blocks` 中列出想要预创建的子卡片类型：`[{ "type": "子卡片type" }, ...]`
4. 多个预设以不同 `settings` 值区分

---

## 构造 section 配置值的方法

1. 读 `sections/{type}.liquid` 的 `{% schema %}` → 获取所有 settings 的 id / type / default、presets
2. 按本文档的类型对照表，用 default 值填充每个 setting
3. 多语言字段用 `{"text":"...", "lang_params": {"en":"...", "tw":"..."}}` 格式
4. 图片字段先通过上传 API 获取 CDN URL
5. `cardID` 留空由系统生成（或用随机 hex 串）
6. blocks 数组同样按 block 的 schema 类型填值
7. 同类型 section 在 home.json 中的实际值可作为模板参考
8. 如需预设初始子卡片，参照 presets 中 `blocks` 的 type 和数量创建

---

## 全部 Section Type 的完整值模式

以下按 section type 列出在所有 templates/*.json 中发现的全部设置值模式，基于 `baby` sample_data。每一项的 key=value 皆从实际配置值中提取，可直接作为构造新卡片时的模板。

### 通用页面卡片

#### breadcrumb（面包屑导航）
来源：`product.json`
```json
{ "container": "container", "text_alignment": "center", "hide_current": false, "hide_on_mb": false }
```

#### empty-space（空白间距）
来源：`page.find-a-store.json`
```json
{ "container": "container-fluid", "color_scheme": null, "show_divider_line": true, "divider_style": null, "divider_height": 1, "padding_top": 50, "padding_bottom": 50 }
```

#### custom-code（自定义CSS）
来源：`home.json`, `page.find-a-store.json`
```json
{ "custom_css": ".my-class { color: red; }" }
```

### 首页卡片（已在 home.json 中）

#### slider（幻灯片）
```json
{ "container": "w-full", "slideshow_height": "adapt", "show_overlay": false, "dots_position": "bottom", "dots_color": "dark", "show_dots": true, "show_arrows": false, "autorotate": true, "autorotate_speed": 5, "use_content_above": false }
```
block type: `slider_item` — `background`, `mb_background`, `content_in_container`, `content_position`, `text_alignment`, `text_size`, `text_color`, `subheading`, `title`, `description`, `image_link`, `button_text`, `button_link`, `button_style`, `button_size`, `second_button_text`, `second_button_link`, `second_button_style`, `second_button_size`, `show_footer`, `footer_alignment`, `footer_text`, `footer_button`, `footer_link`, `enable_preload_image`

#### collection-list（专辑列表）
```json
{ "container": "container", "heading_size": "h3", "header_alignment": "center", "layout": "grid", "items_per_row": 3, "item_gap": 30, "card_style": "standard", "text_alignment": "left", "hover_effect": "scaling-down", "article_image_aspect_ratio": "1/1", "image_cropping": true, "image_rounded": false, "expanded": true, "enable_slider": false, "show_pagination": false, "show_navigation": false, "autorotate": false, "autorotate_speed": 5, "mobile_disable_slider": false, "use_scroll_mobile": true, "mobile_gap": 16, "hidden_slide_control_mobile": false, "color_scheme": "default", "padding_top": 100, "padding_bottom": 100 }
```
block type: `collection_block` — `collection`（业务选择器 product_collection）, `title`, `item_image`

#### featured-collection（精选商品）
```json
{ "container": "container", "heading_size": "h3", "header_alignment": "center", "color_scheme": "scheme-xxx", "collection": {...}, "product_to_show": 8, "items_per_row": 4, "item_gap": 30, "pcard_layout": " ", "pcard_image_ratio": " ", "hide_title": false, "enable_slider": false, "show_pagination": false, "show_navigation": false, "show_countdown": false, "countdown_end_date": null, "show_button_on_header": null, "show_button_on_bottom": null, "button_style": "f-button--primary", "button_size": " ", "mobile_disable_slider": false, "use_scroll_mobile": true, "item_gap_mobile": 16, "padding_top": 100, "padding_bottom": 100 }
```

#### image-with-text（图文模块）
```json
{ "container": "container", "heading_size": "h3", "color_scheme": "default", "layout": "left", "image_column_size": "7", "item_gap": 100, "item_gap_mobile": 20, "image_overlap": null, "show_image_reverse": null, "hover_effect": false, "image_animation": "none", "image": {...}, "image_2": {...empty}, "link": {...empty}, "link_2": {...empty}, "second_image_offset_top": 10, "title": {...}, "sub_title": {...}, "text": {...}, "text_size": "medium", "content_alignment": "left", "button_label": {...}, "button_link": {...}, "button_style": "f-button--link", "button_size": " ", "padding_top": 50, "padding_bottom": 0 }
```

#### image-with-text-2（图文叠加 / Hero）
```json
{ "container": "container", "hero_size": "adapt", "show_overlay": false, "color_scheme": "default", "image": {...}, "mb_image": {...empty}, "image_link": {...}, "parallax": false, "parallax_direction": "vertical", "content_in_container": false, "content_position": "left middle", "text_alignment": "left", "text_alignment_mobile": "center", "text_size": "medium", "text_color": "black", "title": {...}, "subtitle": {...}, "text": {...}, "button_label": {...}, "button_link": {...}, "button_style": "f-button--primary", "button_size": " ", "enable_bg_zoom_effect": true, "use_content_above": false, "padding_top": 0, "padding_bottom": 0 }
```

#### testimonials（客户评价）
```json
{ "container": "w-full", "heading_size": "h3", "header_alignment": "center", "color_scheme": "scheme-xxx", "item_color_scheme": "default", "design": "testimonials-1", "show_stars": true, "star_color": "rgba(225, 146, 127, 1)", "show_pagination": true, "show_navigation": false, "autorotate": false, "padding_top": 100, "padding_bottom": 100 }
```
block type: `testimonial` — `title`, `description`, `footer`, `image`, `image_text`, `image_link`, `product`（业务选择器 product）

#### brand-list（品牌列表）
```json
{ "container": "container", "heading_size": "h3", "header_alignment": "center", "color_scheme": "default", "item_per_row": 5, "column_gap": 30, "row_gap": 30, "column_gap_mobile": 10, "row_gap_mobile": 10, "enable_slider": false, "show_pagination": false, "show_nav": false, "autorotate": true, "autorotate_speed": 3, "padding_top": 100, "padding_bottom": 100 }
```
block type: `image` — `image`, `image_by_url`(null), `image_link`, `max_width`

#### gallery（图库）
```json
{ "container": "container-full", "heading_size": "h3", "header_alignment": "center", "color_scheme": "default", "color_scheme_content": "default", "icon": "instagram", "layout": "grid", "grid_columns": 5, "column_gap": 0, "row_gap": 0, "columns_mobile": "2", "mobile_gap": 10, "use_scroll_mobile": true, "button_style": "f-button--primary", "padding_top": 94, "padding_bottom": 0 }
```
block type: `image` — `image`, `link`

#### blog-posts（博客文章）
```json
{ "container": "container", "heading_size": "h3", "header_alignment": "center", "color_scheme": "default", "blog": { "section_item_type": "blog_collection_articles", "section_item_param": { "id": "", "title": "" }, "section_item_data": "" }, "limit": 3, "column": 3, "column_gap": 30, "article_image_aspect_ratio": "16/9", "image_cropping": true, "article_show_date": true, "article_show_button": true, "padding_top": 100, "padding_bottom": 100 }
```

#### newsletter（邮件订阅）
```json
{ "container": "w-full", "color_scheme": "dark", "heading_size": "h2", "subheading_size": "h3", "form_layout": "vertical", "form_design": "2", "text_size": "h2", "email_placeholder": {...}, "submit_button": {...}, "show_icon": false, "show_agreement": false, "padding_top": 100, "padding_bottom": 100 }
```

### 商品详情页卡片

#### main-product（商品信息主模块）
来源：`product.json`
```json
{ "container": "container", "layout": "layout-6", "left_layout_width": "7/12", "show_atwl": true, "enable_history_state": true, "enable_variant_group_images": false, "disable_selected_variant_default": false, "show_featured_media": true, "show_zoom_button": true, "enable_video_autoplay": true, "show_nav_media_mobile": false, "show_pagination_mobile": true, "use_sticky_atc": true, "use_sticky_atc_on_mobile": true, "enable_dynamic_checkout": false, "sticky_atc_wishtlist": false, "sticky_atc_compare": false }
```
block types: `title`(settings:[]), `price`(show_saving, sale_badge_type), `variant_picker`(size_title), `buy_buttons`(show_quantity_selector, show_atc_button, show_dynamic_checkout, show_gift_card_recipient), `addons`(show_atcp, show_ask_a_question, show_social, show_size), `shipping`(show_delivery_times, deliver_text, deliver_days, date_format, show_shipping_text, shipping_text), `product_list_attr`(settings:[]), `rating`(settings:[])

#### main-product-details-tabs（商品详情标签页）
来源：`product.json`
```json
{ "container": "container", "color_scheme": "default", "default_open": true, "tag_position": "center", "padding_top": 50, "padding_bottom": 0, "animations": "fade-in" }
```
block types: `description`(header), `reviews`(header), `tab`(header, content, content_page 业务选择器 custom_page)

#### product-recommendations（商品推荐）
来源：`product.json`
```json
{ "container": "container", "heading_size": "h3", "text_align": "center", "limit": 8, "columns": 5, "column_gap": 30, "enable_slider": true, "show_pagination": null, "show_navigation": true, "use_scroll_mobile": true, "pcard_image_ratio": "1/1", "padding_top": 50, "padding_bottom": 100 }
```

### 专辑页卡片

#### main-collection-page-header（专辑页头部 Banner）
来源：`collection.json`
```json
{ "container": "container", "color_scheme": "default", "layout": "inside", "image_position": "top", "enable_parallax": true, "parallax_direction": "vertical", "text_alignment": "center", "text_color": "inherit", "upper_title": true, "show_desc": false, "collection_all_desc": {...empty}, "enable_bg_zoom_effect": true, "bg_image": {...empty}, "padding_top": 50, "padding_bottom": 50 }
```

#### main-collection-product-grid（专辑商品列表）
来源：`collection.json`
```json
{ "container": "container", "grid_layout": "grid", "grid_columns": "4", "show_columns_switcher": true, "pagination_limit": 16, "paginate_type": "paginate", "show_sorting": true, "show_filter": true, "filters_type": "storefront_filters", "sidebar": "fixed", "sidebar_title": {...}, "limit_height_widget": true, "limit_height": 300, "change_product_variant_on_fitlering": true, "show_product_count": true, "collapsed_groups": "Product type, Brand, Vendor, Size", "color_swatches": "color,colour,couleur,farbe", "color_swatches_design": "list" }
```

### 自定义页卡片

#### page-about-us（关于我们页）
来源：`page.about-us.json`
```json
{ "container": "container-fluid" }
```
极简卡片，页面入口 section。无 blocks。

#### page-faqs（FAQ 页）
来源：`page.faqs.json`
```json
{}
```
无额外 settings，内容全在 blocks 中。
block types: `content`(content 富文本), `accordion`(title, content, open)

#### page-find-a-store（找门店页）
来源：`page.find-a-store.json`
```json
{}
```
无额外 settings。
block types: `content`(heading, content), `image`(image, link)

#### rich-text（富文本）
来源：`page.about-us.json`
```json
{ "container": "container-fluid", "color_scheme": "default", "content_alignment": "center", "image_1": {...empty}, "image_2": {...empty}, "image_3": {...empty}, "padding_top": 40, "padding_bottom": 104 }
```
block types: `heading`(heading, heading_size), `text`(text), `button`(button_label, button_link, button_style, button_size)

#### multiple-image-with-text（多图文模块）
来源：`page.about-us.json`
```json
{ "container": "container-fluid", "heading_size": "h3", "header_alignment": "center", "column_gap": 30, "columns_mobile": 2, "padding_top": 80, "padding_bottom": 80 }
```
block type: `image_with_text` — `color_scheme`, `image`, `title`, `sub_title`, `text`, `text_size`, `text_alignment`, `button_label`, `button_link`, `button_style`, `button_size`

### 其他主题中的 Section Type（非 baby 主题）

以下 section type 出现在 baby 以外的 sample_data 主题中。

#### banner-with-slider（头部滑块+Banner）
```json
{ "container": "w-full", "heading_size": "h3", "header_alignment": "center", "layout": "layout-1", "slide_autoplay": false, "pagination_position": null, "color_scheme": null, "padding_top": 0, "padding_bottom": 0 }
```

#### collapsible-tabs（折叠标签）
```json
{ "container": "container", "color_scheme": "default", "image": {...empty}, "image_position": null, "column_gap": 100, "heading": {...}, "heading_size": "h3", "padding_top": 50, "padding_bottom": 50 }
```

#### collection-tabs（专辑Tab切换）
```json
{ "container": "container-fluid", "color_scheme": "default", "header_alignment": "left", "heading_size": "h2", "padding_top": 30, "padding_bottom": 30 }
```

#### countdown-timer（倒计时）
```json
{ "container": "container-fluid", "color_scheme": "badge-sale", "align": "center", "background_image": {...}, "end_date": "...", "padding_top": 50, "padding_bottom": 50 }
```

#### custom-content（自定义内容）
```json
{ "container": "container-fluid", "color_scheme": "default", "content_color_scheme": "default", "heading_size": "h3", "header_alignment": "center", "heading": {...}, "subheading": {...}, "description": {...}, "content": {...}, "padding_top": 30, "padding_bottom": 30 }
```

#### icon-box（图标盒子）
```json
{ "container": "container", "color_scheme": "default", "heading_size": "h3", "header_alignment": "left", "item_per_row": 4, "column_gap": 30, "padding_top": 50, "padding_bottom": 50 }
```

#### image-comparison（图片对比）
```json
{ "container": "container-fluid", "color_scheme": "default", "heading_size": "h3", "heading": {...}, "subheading": {...}, "description": {...}, "image_before": {...}, "image_after": {...}, "padding_top": 50, "padding_bottom": 50 }
```

#### lookbook（穿搭画册）
```json
{ "container": "container-fluid", "heading_size": "h3", "header_alignment": "center", "image_aspect_ratio": "...", "item_per_row": 3, "color_scheme": null, "padding_top": 0, "padding_bottom": 0 }
```

#### press（媒体报道）
```json
{ "container": "container-fluid", "color_scheme": "default", "heading_size": "h3", "header_alignment": "center", "show_divider": null, "autoplay": false, "padding_top": 50, "padding_bottom": 50 }
```

#### product-tabs（商品Tab切换）
```json
{ "container": "container", "color_scheme": "default", "heading_size": "h3", "header_alignment": "center", "tab_header": "...", "padding_top": 50, "padding_bottom": 50 }
```

#### promotion-banner（促销Banner）
```json
{ "container": "container-fluid", "color_scheme": "default", "background": {...}, "heading": {...}, "button_label": {...}, "button_link": {...}, "text_alignment": "center", "padding_top": 50, "padding_bottom": 50 }
```

#### promotion-countdown-timer（促销倒计时）
```json
{ "container": "container-fluid", "color_scheme": "badge-sale", "background_in_container": false, "padding_top": 50, "padding_bottom": 60 }
```

#### scrolling-promotion（滚动促销条）
```json
{ "container": "w-full", "direction": "left", "speed": 30, "item_gap": 20, "item_gap_mobile": 10, "color_scheme": "badge-hot", "padding_top": 12, "padding_bottom": 12 }
```

#### video（视频模块）
```json
{ "container": "container-fluid", "color_scheme": "dark", "video_type": "external", "__THEME_NATIVE_VIDEO_FIELD__": {...empty}, "video_link": {"id":"_9VUPq3SxOc","type":"youtube","url":"https://..."}, "ratio": "21:9", "padding_top": 30, "padding_bottom": 30 }
```

#### collection-image-showcase（专辑图片展示）
```json
{ "container": "container-fluid", "color_scheme": "dark", "heading_size": "h5", "heading": {...}, "padding_top": 0, "padding_bottom": 0 }
```

#### favorite-product-slider（喜欢商品滑动）
```json
{ "container": "container-fluid", "color_scheme": null, "featured_product": {"section_item_type":"product","section_item_param":{"id":""},"section_item_data":""}, "heading": {...}, "subheading": {...}, "padding_top": 50, "padding_bottom": 50 }
```

#### featured-product-slider（精选商品滑动）
```json
{ "container": "container", "heading_size": "h2", "header_alignment": "center", "enable_slider": true, "items_per_row": 4, "column_gap": 30, "color_scheme": "default", "padding_top": 50, "padding_bottom": 50 }
```
