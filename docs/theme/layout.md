# Layout — 模版入口文件

`layout/theme.liquid` 是整个店铺前台的唯一入口文件，定义 HTML 骨架。

## 结构概览

```html
<!doctype html>
<html lang="{{ shop.language.browser_lang_code }}">
  <head>
    <meta charset="utf-8">
    <title>{{ shop.meta_info.meta_title }}</title>
    <!-- meta, CSS 引入, JS 引入等 -->
  </head>
  <body>
    <!-- 头部 -->
    {% sections 'header-group' %}

    <!-- 页面内容（关键变量，永远不要删除） -->
    {{ content_for_layout }}

    <!-- 尾部 -->
    {% sections 'footer-group' %}

    <!-- 底部 JS 引入 -->
    {% section 'js-group' %}
  </body>
</html>
```

## 关键变量和 Tag

| 变量/Tag | 说明 |
|----------|------|
| `{{ content_for_layout }}` | **核心变量**，输出页面内容。由系统注入，不可删除 |
| `{% sections 'header-group' %}` | 引入头部 group（`sections/header-group.liquid`） |
| `{% sections 'footer-group' %}` | 引入尾部 group（`sections/footer-group.liquid`） |
| `{% section 'js-group' %}` | 引入底部 JS（`sections/js-group.liquid`） |
| `{{ shop.meta_info.meta_title }}` | 页面 title |
| `{{ shop.language.browser_lang_code }}` | 当前语言码 |

## CSS/JS 引入

通过 filter 链式调用：
```liquid
{{ 'base.css' | asset_url | stylesheet_tag }}
{{ 'main.js' | asset_url | script_tag: defer: 'defer' }}
```

引入 snippet 小部件：
```liquid
{% render 'social-meta-tags' %}
{% render 'custom-code-body' %}
```

## 开发模式变量打印

```liquid
{% if base_data_json %}
  <script>
    console.log('base data:', {{ base_data_json }});
  </script>
{% endif %}
```
仅在开启开发模式时输出。
