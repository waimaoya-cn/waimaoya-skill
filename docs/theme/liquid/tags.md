# WaiMaoYa Liquid Tags

Tags 控制逻辑与结构，**不直接输出数据**（除非是 theme 文件引用类）。

## 一、条件判断（Conditional）

### if / elsif / else
```liquid
{% if product.compare_at_price > product.price %}特价!{% elsif product.available %}有货{% else %}缺货{% endif %}
```
> `elsif` ✅，`elseif` ❌（Liquid 常见拼写错误）。

### unless
条件为 `false` 时执行（与 if 相反）。
```liquid
{% unless product.has_only_default_variant %}显示变体选择{% endunless %}
```

### case / when
```liquid
{% case product.type %}
  {% when 'Health' %}健康
  {% when 'Love' or 'Luck' %}爱情或幸运
  {% when 'Strength', 'Health' %}力量或健康
  {% else %}其他
{% endcase %}
```

## 二、迭代（Iteration）

### for
```liquid
{% for product in collection.products %}
  {{ product.title }}
{% endfor %}
```
参数：
- `limit: N` — 限制迭代次数
- `offset: N` — 从 1-based 索引位置开始
- `(1..5)` 或 `(lower..upper)` — 数字范围迭代

**forloop 内置对象**：

| 变量 | 含义 |
|------|------|
| `index` / `index0` | 当前索引从 1 / 0 开始 |
| `rindex` / `rindex0` | 从末尾算起 1 / 0 |
| `first` / `last` | 是否第一 / 最后 |
| `length` | 总长度 |

### break / continue
```liquid
{% for i in (1..5) %}
  {% if i == 4 %}{% break %}{% endif %}     → 1 2 3
  {% if i == 4 %}{% continue %}{% endif %}  → 1 2 3 5
{% endfor %}
```

### cycle
循环内轮流输出（**必须在 for 内**）：
```liquid
{% for i in (1..4) %}{% cycle 'one', 'two', 'three' %}{% endfor %} → one two three one
```
多个相同参数的 cycle 会共享同一组游标；用组名隔离：`{% cycle 'group_1': 'a', 'b', 'c' %}`

### tablerow
`<table>` 内生成行（WaiMaoYa 已支持但极少用）：
```liquid
<table>{% tablerow product in collection.products %}{{ product.title }}{% endtablerow %}</table>
```

## 三、句法（Syntax）

### comment / raw
```liquid
{% comment %}不会输出的注释{% endcomment %}
{% raw %}{{ 不被解析，原文输出 }}{% endraw %}
```

- 🚨 **被 `{% comment %}...{% endcomment %}` 包裹的内容不执行**（含 `{% render %}`、`{% sections %}`、`<script>` 等）；
- theme.liquid 里被注释的引入 = **备注备份/停用状态**（实测 `### 先注释掉` + `{% render 'custom-code-body' %}`），不代表启用；
- **检查钩子是否启用：先找目标行前后最近的 comment/endcomment 边界**，不能只看"文件里出现过该标签"。

## 四、变量（Variable）

### assign
```liquid
{%- assign name = product.title | upcase -%}
```

### capture
把一段输出捕获为字符串变量：
```liquid
{%- capture title -%}
  {% if show %}{{ up_title }}{% else %}{{ down_title }}{% endif %}
{%- endcapture %}
```

### increment / decrement
```liquid
{% increment counter %}  → 0, 1, 2, 3...（初始 0，每次 +1）
{% decrement counter %}  → -1, -2, -3...（初始 -1，每次 -1）
```

## 五、主题（Theme，文件引用）

### render（snippet 引用，常用）
```liquid
{% render 'product-card' %}                          → 加载 snippets/product-card.liquid
{% render 'product-card', product: my_product, show_price: true %}   → 传变量
```
- **snippet 内无法直接访问外部 `assign` 的变量**，只能访问全局对象（product/section/shop 等）与显式传入的参数
- `{% render 'foo' for collection.products %}`：对数组每项执行一次 render，并把当前项赋给变量 `foo`（foo.liquid 里用 `{{ foo.title }}`）
- `{% render 'foo' with bar %}`：把 `bar` 传给 `foo`（foo.liquid 里用 `{{ foo.title }}`）
- snippets 文件之间可以互相 render

### include
同 render，历史兼容写法。

### section（仅 layout）
```liquid
{% section 'js-group' %}   → 加载 sections/js-group.liquid
```
> ⚠️ 只能在 `layout/theme.liquid` 中使用。

### sections（section group）
```liquid
{% sections 'header-group' %}   → 加载 sections/header-group.liquid（JSON 组合多个 section）
```
Group 文件由后台模版装修自动管理（header/footer 用）。

### style（卡片内嵌样式，WaiMaoYa 特有）
```liquid
{%- style section.id -%}
  #card-{{ section.id }} { --padding: 10px; }
  {{ section.settings.custom_css | card_custom_css: section.id }}
{%- endstyle -%}
```
渲染后 `<style id="section_style_xxx">...</style>`，自动带 section.id 隔离 + 压缩。**新增卡片样式必须用它**。

### javascript（JS 片段，WaiMaoYa 特有）
```liquid
{% javascript %}
  console.log('Hello');
{% endjavascript %}
```
与 `<script>` 的区别：JS 自动移到页面末尾执行 + 压缩。**写内联 JS 优先用它**。

## 六、空白控制与注释

```liquid
{%- if x -%}...{%- endif -%}   {# - 去除标签产生的空白 #}
{% comment %}注释{% endcomment %}
```
