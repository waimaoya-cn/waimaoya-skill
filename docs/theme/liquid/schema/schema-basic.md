# Schema 类型 2 — 基本类型

用户可编辑值的配置类型。

## text — 单行/多行文本
```json
{ "type": "text", "id": "heading", "label": {...}, "default": "" }
```
多行文本模式：
```json
{ "type": "text", "id": "custom_css", "input_type": "textarea", "rows": 4, "label": {...} }
```

## textarea / html / richtext — 多行文本
三者本质相同，兼容 Shopify 的不同命名。
```json
{ "type": "textarea", "id": "desc", "label": {...}, "placeholder": "提示文字" }
```

## number — 数字输入
```json
{ "type": "number", "id": "width", "label": {...}, "default": 300 }
```

## checkbox — 开关
```json
{ "type": "checkbox", "id": "autoplay", "label": {...}, "default": false }
```
UI 渲染为 Switch 开关。

## radio — 单选
```json
{
  "type": "radio", "id": "layout", "default": "grid",
  "options": [
    { "label": {"text":"列表"}, "value": "list" },
    { "label": {"text":"网格"}, "value": "grid" }
  ]
}
```

## select — 下拉条
```json
{
  "type": "select", "id": "container", "default": "w-full",
  "options": [
    { "value": "w-full", "label": {"text":"全宽"} },
    { "value": "container", "label": {"text":"容器框"} }
  ]
}
```

## range — 滑块
```json
{
  "type": "range", "id": "padding_top",
  "default": 50, "min": 0, "max": 100, "step": 2, "unit": "px"
}
```

## video_url — 视频链接
```json
{ "type": "video_url", "id": "video_link", "accept": ["youtube", "vimeo"] }
```
值解析为对象 `{id, type, url}`，在模版中：
```liquid
{{ section.settings.video_link.type }} → "youtube"
{{ section.settings.video_link.id }}   → "_9VUPq3SxOc"
```

## color_scheme_group — 配色方案配置组
用于全局配置 `settings_schema.json`，定义多种配色方案供卡片选择。包含背景/文本/按钮/价格/表单/边框等颜色定义。
```json
{
  "type": "color_scheme_group", "id": "color_schemes",
  "definition": [
    { "type": "color", "id": "background", "default": "#FFFFFF" },
    { "type": "color", "id": "text", "default": "#222222" },
    ...
  ],
  "role": { "text": "text", "background": {"solid":"background"} }
}
```

## language_input — 多语言输入框
```json
// 单行
{ "type": "language_input", "id": "heading", "default": {"text":"标题","lang_params":{}} }
// 多行
{ "type": "language_input", "id": "desc", "input_type": "textarea", "rows": 4 }
```
保存值格式：`{"text":"默认值","lang_params":{"en":"English","tw":"繁體"}}`。

在模版中用 `language` filter 取值：
```liquid
{{ section.settings.heading | language }}
```
