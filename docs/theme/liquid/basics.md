# Liquid 基础（语法 + WaiMaoYa 变量体系 + 常见错误）

Liquid 是 WaiMaoYa 使用的服务端模版语言，语法基本与 Shopify Liquid 一致。写模版前先掌握三要素与 WaiMaoYa 特有变量。

## 三要素

1. **对象 (Objects)** — `{{ product.title }}`
2. **标签 (Tags)** — `{% if %}...{% endif %}`
3. **过滤器 (Filters)** — `{{ product.title | upcase }}`（完整清单见 `filters.md`）

## 变量与对象

```liquid
{% assign title = section.settings.title %}          {# 赋值 #}
{{ title | escape }}                                 {# 输出 #}
{{ section.settings.xxx | language }}                {# 多语言字段取当前语言值 #}
{{ section.id }}                                     {# 系统生成的 section 唯一 ID #}
```

- 变量未定义 → 输出空字符串，不报错
- 对象属性链：`product.title`、`block.settings.image`

## WaiMaoYa 变量体系（开发必知）

| 变量 | 内容 | 取用 |
|------|------|------|
| `section` | 当前卡片的配置：`settings`（配置值）、`blocks`（子卡片）、`block_order`（子卡片排序）、`id` | `{{ section.settings.xxx }}`、`{{ section.blocks }}` |
| `settings` | 模版全局配置（settings_data.json，key:value） | `{{ settings.xxx }}` |
| `site_base_data` | 系统变量（网站基础 URL、logo、默认模版等）；`pageData` 是页面独有数据（商品页=商品、专辑页=专辑+商品列表） | `{{ site_base_data.pageData }}` |
| `block` | 子卡片的配置值 | `{{ block.settings.xxx }}` |

> 开发时不确定变量结构：开启"开发者模式"后在浏览器 console 打印（见 `advance.md`）。

## 多语言约定

- 装修保存的文字是 `{ "text": "...", "lang_params": { "cn": "...", "en": "...", ... } }` 结构
- 输出用 `{{ xxx | language }}` 自动按当前语言取值（缺语言回退 text）
- 固定文案翻译用 `{{ 'key' | t }}`（读取 locales/json/site_lang_{code}.json）

## 条件

```liquid
{% if product.compare_at_price > product.price %}特价!{% elsif product.available %}有货{% else %}缺货{% endif %}
{% unless section.settings.hidden %}显示{% endunless %}
```
> `elsif` ✅，`elseif` ❌。

## 循环

```liquid
{% for block_key in section.block_order %}
  {% assign block = section.blocks[block_key] %}
  {{ block.settings.title | language }}
{% endfor %}
```
- 🚨 **新架构 blocks 是对象，必须用 `section.block_order` 遍历 + `section.blocks[block_key]` 取值**，不能用 Shopify 的 `for block in section.blocks`（取不到）
- `forloop.index`（1 起）/ `forloop.index0`（0 起）/ `forloop.first` / `forloop.last`

## 过滤器（部分常用，完整见 filters.md）

```liquid
{{ 'vendor.js' | asset_url }}                 {# 资源 URL #}
{{ 'base.css' | asset_url | stylesheet_tag }} {# CSS 引入 #}
{{ 'script.js' | asset_url | script_tag }}    {# JS 引入 #}
{{ price | money }}                           {# 货币格式化 #}
{{ text | truncate: 30 }}                     {# 截断 #}
```

## 空白控制与注释

```liquid
{%- if x -%}...{%- endif -%}   {# - 去除标签产生的空白 #}
{% comment %}注释{% endcomment %}
```

## 主题专用标签

```liquid
{% sections 'header-group' %}   {# 引入头部/尾部配置（对应 sections/*-group.json） #}
{% render 'page-transition' %}  {# 引入 snippets/xxx.liquid #}
{{ content_for_layout }}        {# 页面内容区（由 templates/*.json 决定） #}
```

## ❌ 常见错误

1. **标签不配对**：`{% if %}` 少了 `{% endif %}`、`{% for %}` 少了 `{% endfor %}`（保存前用 `validate-file.js` 检查）
2. **拼写**：`elseif`（应为 `elsif`）；过滤器名写错（`asset_url` 不是 `assetUrl`）
3. **字符串引号未闭合**：`{% assign x = "abc %}`（缺少 `"`）
4. **`{% schema %}` 内不是合法 JSON**：settings 数组缺逗号/引号
5. **对象属性写错**：`section.settings.xxx` 的 xxx 必须与 schema 中 `settings[].id` 一致（查 `block-settings-schema.js`）
6. **误用 HTML 转义**：用户输入含 `<`/`>` 时用 `| escape`，不要直接输出
7. **`{% sections %}` 名称不匹配**：名字必须与 `sections/*-group.json` 文件名一致
8. **blocks 遍历方式错误**：`for block in section.blocks` 取不到值（见上文循环）
9. **钩子被 comment 注释**：被 `{% comment %}` 包裹的 render/script 不执行（见 tags.md）

## ✅ 最佳实践

- 修改 section 前先读该 `.liquid` 的 `{% schema %}`，字段以 schema 为准
- 输出多语言文本用 `| language`；图片路径用 `| image_url`；资源用 `| asset_url`
- 保留已有 HTML 结构：替换文字用 `set-text.js` 的 `st()`（结构保留）/ `dt()`（整体替换）
- 新增样式优先用 `{% style %}` 块或 `assets/*.css`，不内联散落
- 保存前本地校验（`validate-file.js`），保存后回读验证
