# Snippets — 小部件

Snippet 是比 section 更小的可复用单元，存放在 `snippets/` 文件夹。多个 section 可通过 `render` 引入同一 snippet。

## 使用场景

- 按钮、SVG 图标、价格显示等细小粒度组件
- 购物车商品列表等较大粒度组件
- 任何多个地方需要复用的代码片段

## 调用方式

```liquid
{% render 'product-card' %}
{% render 'price', product: item, show_label: true %}
```

可在以下位置使用：
- `layout/theme.liquid` 入口文件
- Section 卡片文件
- 其他 Snippet 文件

## 变量作用域

- Snippet **无法直接访问**外部通过 `assign` 创建的变量
- **可以访问**全局对象（如 `product`、`collection`、`shop`、`section`）
- 可以通过参数显式传递：
  ```liquid
  {% render 'card', item: product, highlight: true %}
  ```
  snippet 内直接用 `{{ item.title }}`、`{{ highlight }}`

## Snippet 文件结构

- 可引入 JS/CSS（同 section）
- HTML + Liquid 代码
- 可通过 `render` 引入其他 snippet
