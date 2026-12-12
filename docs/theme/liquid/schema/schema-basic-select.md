# Schema 类型 3 — 基本选择器

## image / image_picker — 图片选择器
```json
{ "type": "image_picker", "id": "image", "label": {...} }
```
`image` 和 `image_picker` 等价（兼容 Shopify）。

取值：
```liquid
{{ section.settings.image.src | image_url }}
{{ section.settings.image.src | image_tag: width: 600, height: 400, alt: section.settings.image.alt }}
```

## video — 视频选择器
```json
{ "type": "video", "id": "__THEME_NATIVE_VIDEO_FIELD__", "label": {...} }
```

## url — 链接选择器
```json
{ "type": "url", "id": "link", "label": {...} }
```
支持选择首页/商品专辑/商品详情/自定义页面/博客等，也可自定义 URL。
保存值为对象：`{"url_type":"product","url_value":"/products/xxx","object_id":"123"}`。

## color — 颜色选择器
```json
{ "type": "color", "id": "bg_color", "label": {...}, "default": "#FFFFFF" }
```

## color_scheme — 配色方案选择器
```json
{ "type": "color_scheme", "id": "color_scheme", "label": {...} }
```
下拉条列出全局配置中 `color_scheme_group` 定义的配色方案。`default` 可指定默认方案名。

## font_picker — 字体选择器
```json
{ "type": "font_picker", "id": "type_header_font", "label": {...} }
```
用于全局配置中选字体。取值：
```liquid
{{ settings.type_header_font.family }} → "Roboto,sans-serif"
```

## time_picker — 时间选择器
```json
{ "type": "time_picker", "id": "countdown_time", "label": {...} }
```

## language — 多语言选择器
```json
{ "type": "language", "id": "lang_selector", "label": {...} }
```
前端不显示该配置项，模版中可以直接用多语言数据渲染下拉条。

## currency — 多货币选择器
```json
{ "type": "currency", "id": "currency_selector", "label": {...} }
```
同上，用于模版中渲染货币选择下拉条。
