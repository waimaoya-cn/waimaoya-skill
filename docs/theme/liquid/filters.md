# WaiMaoYa Liquid Filters

Filter 是数据处理管道，语法：`{{ value | filter1: arg | filter2 }}`，支持链式调用。

> **本质**：WaiMaoYa 的每个 filter 对应 `StandardFilters.php` 里的一个 PHP 方法（共 95 个）。方法名与 filter 名基本一致（如 `language`、`asset_url`、`card_custom_css`），个别为 PHP 保留写法（`default` 对应方法 `_default`）。写 filter 时以本清单为准，参数与行为都是 WaiMaoYa 实际实现。

## 完整 filter 清单（95 个，按组）

- **String**：append / capitalize / downcase / escape / escape_once / escape_quotes / lstrip / rstrip / strip / newline_to_br / prepend / remove / remove_first / replace / replace_first / slice / split / strip_html / strip_newlines / truncate / truncatewords / upcase（22）
- **Array**：concat / find / find_index / first / second / last / has / join / map / reject / reverse / size / sort / sort_natural / sum / uniq / where / array_append（18）
- **Format**：date / json / url_encode / url_decode / string / px / is_empty / default（8）
- **Math**：ceil / floor / round / plus / minus / times / divided_by / modulo / at_most / at_least（10）
- **URL**：image_tag / image_url / base_url / base_url_a_with_void / product_url / collection_url / review_url / page_url / blog_collection_url / blog_article_url / search_url / coupon_url / checkout_url / customer_order_url / account_url / pay_success_url / public_url（17）
- **System**：t / language / price_format / currency_symbol / font_face / placeholder_svg_tag / card_custom_css / image_aspect_ratio / script_tag / stylesheet_tag / asset_url / pagination / pagination_ajax（13）

> 其余 PHP 方法（isObject / json_decode / rgb / public_image_url / string_size / is_empty 别名等）为内部实现辅助，模版中不直接使用。

---

## 一、String（字符串）

| Filter | 行为 | 示例 |
|--------|------|------|
| `append` | 追加到末尾 | `{{ request.origin \| append: path }}` |
| `prepend` | 添加到开头 | `{{ product.url \| prepend: origin }}` |
| `capitalize` | 首单词大写，其余小写 | `"hello world"` → `Hello world` |
| `downcase` / `upcase` | 全小写 / 全大写 | |
| `escape` | HTML 转义（`<` `>` `'` `&`） | `<p>` → `&lt;p&gt;` |
| `escape_once` | 只转义未转义部分 | 已转义的实体不动 |
| `escape_quotes` | 单引号→双引号 | `'potion'` → `"potion"` |
| `lstrip` / `rstrip` / `strip` | 去左 / 右 / 两侧空白 | |
| `newline_to_br` | `\n`→`<br />` | |
| `remove` / `remove_first` | 删除所有 / 第一个匹配 | `"I can't do it!" \| remove: "'t"` |
| `replace` / `replace_first` | 替换所有 / 第一个匹配 | `{{ handle \| replace: '-', ' ' }}` |
| `slice` | 截取子串/子数组，支持负索引 | `\| slice: 0, 5`；`\| slice: -5, 3` |
| `split` | 按分隔符拆数组 | `\| split: '-'` |
| `strip_html` | 去 HTML 标签 | truncatewords 前先 strip_html |
| `strip_newlines` | 去换行符 | |
| `truncate` | 截断到 N 字符（省略号计入） | `\| truncate: 15, '...'` |
| `truncatewords` | 截断到 N 单词，可自定义省略号 | `\| truncatewords: 15, '--'` |

## 二、Array（数组）

| Filter | 行为 | 示例 |
|--------|------|------|
| `concat` | 连接两数组（不去重；去重用 uniq） | |
| `find` | 返回第一个匹配属性的子项 | `\| find: 'vendor', 'xxx'` |
| `find_index` | 返回第一个匹配的索引（0-based） | |
| `first` / `second` / `last` | 第 1 / 2 / 最后项 | 也可用点号 `products.first.title` |
| `has` | 是否有子项匹配属性值，返回 true/false | |
| `join` | 合并字符串，可指定分隔符 | `\| join: ', '` |
| `map` | 提取每个元素指定属性成新数组 | `\| map: 'title'` |
| `reject` | 排除匹配的子项 | |
| `where` | 过滤出匹配的子项 | |
| `reverse` | 反转顺序 | |
| `size` | 数组长度 / 字符串字符数 | 也可用点号 `products.size` |
| `sort` | 区分大小写排序（大写在前），可按属性 `sort: 'price'` | |
| `sort_natural` | 不区分大小写排序 | |
| `sum` | 求和，可按属性 `sum: 'quantity'` | |
| `uniq` | 去重 | |
| `array_append` | 把子项作为**一个元素**加入数组（不同于 concat 合并数组） | |

## 三、Format（数据格式）

| Filter | 行为 | 示例 |
|--------|------|------|
| `date` | 时间戳格式化（Ruby strftime 格式） | `\| date: '%B %d, %Y'` |
| `json` | 转 JSON 字符串（自带引号与转义） | `{{ product \| json }}` |
| `url_encode` / `url_decode` | URL 百分号编码 / 解码 | `'customer@example.com'` → `test%40test.com` |
| `string` | 转字符串：true→`"1"`，false/null→`""` | |
| `px` | 末尾补 `px`（已有 px/PX 则归一） | `{{ 200 \| px }}` → `200px` |
| `is_empty` | 空值判断：`"0"`/`0.0`/`"0.00"` 均视为空 | |
| `default` | 空字符串/false/null 时返回默认值 | `{{ selected_variant.url \| default: product.url }}` |

## 四、Math（数字）

| Filter | 行为 | 示例 |
|--------|------|------|
| `ceil` / `floor` | 上取整 / 下取整 | |
| `round` | 四舍五入，可指定位数 `round: 2` | |
| `plus` / `minus` / `times` / `divided_by` | 加 / 减 / 乘 / 除 | |
| `modulo` | 取余 | `{{ 12 \| modulo: 5 }}` → 2 |
| `at_most: N` / `at_least: N` | 上限 / 下限 | |

## 五、URL（重点，WaiMaoYa 特有行为多）

> 所有 URL filter 通用规则：**HTTP 开头的完整 URL 直接返回**；handle/path 拼店铺域名；多语言店铺加语言后缀；支持 query 参数（`k1:'v1', k2:'v2'`）。

| Filter | 生成目标 URL | 输入 |
|--------|------------|------|
| `image_tag` | `<img>` 标签 | 图片对象或 src，支持 alt/width/height/class/loading/fetchpriority |
| `image_url` | 图片 CDN 完整 URL（相对路径 → `__SITE_ATTACHMENT_BASE__/...`） | 图片 src |
| `base_url` | 通用 URL；对象取 `url_value` 字段；空返回空串 | 字符串 / 对象 |
| `base_url_a_with_void` | 同 base_url，但空值返回 `javascript:void()`（用于 `<a href>`） | |
| `product_url` / `collection_url` / `page_url` | 商品 / 专辑 / 自定义页 URL | handle |
| `review_url` | 评论汇总页 | handle |
| `blog_collection_url` / `blog_article_url` | 博客专辑 / 文章 | handle |
| `search_url` | 搜索页（自动 url_encode 查询词） | 搜索文字 |
| `coupon_url` | 优惠券页 | discount_key |
| `checkout_url` | 结账页 | 订单编号 |
| `customer_order_url` | 账号中心订单详情 | 订单编号 |
| `account_url` | 账号中心子页（addresses/order/b2c-inquire） | 子页名 |
| `pay_success_url` | 支付成功页 | 订单编号 |
| `public_url` | 通用 URL，**不加语言后缀**（静态资源用） | 任意 path |

**示例（base_url 多语言）**：
```liquid
{{ "/collections/all" | base_url: k1:'v1' }}
→ https://your-store.example/collections/all?k1=v1
（当前语言 es 时）→ https://your-store.example/es/collections/all?k1=v1
```

## 六、System（系统，WaiMaoYa 特有，重点掌握）

| Filter | 行为 |
|--------|------|
| `t` | 翻译：按 key 从 `locales/json/site_lang_{code}.json` 取当前语言值 |
| `language` | 多语言对象取值（见下方详解） |
| `price_format` | 按当前货币格式化价格（无小数货币如 JPY/TWD/VND 特判） |
| `currency_symbol` | 加货币符号，可 `symbol: '€'` 自定义 |
| `font_face` | 由字体名生成 `@font-face` CSS |
| `placeholder_svg_tag` | 生成占位 SVG（未传图时撑框架） |
| `card_custom_css` | CSS 自动加 section.id 前缀防污染 |
| `image_aspect_ratio` | 图片宽高比：优先已有值 → 全局配置 → 默认 1 |
| `script_tag` | 生成 `<script>`，JS 自动移到页面末尾 |
| `stylesheet_tag` | 生成 `<link>`，支持 `onload: true` 预加载 |
| `asset_url` | 得到 assets 文件 CDN URL |
| `pagination` / `pagination_ajax` | 分页 HTML（ajax 版去 `<a>`，JS 触发） |

### language（多语言取值，装修/开发最高频）

输入对象结构（默认装修保存的格式）：
```json
{ "text": "summer lady dress", "lang_params": { "cn": "夏季淑女连衣裙", "es": "vestido...", "tw": "夏季淑女連身裙" } }
```
- `{{ product_title | language }}`：按当前语言取 `lang_params.{lang}`，**存在且非空**则返回，否则回退 `text`
- 💡 **未翻译语言回退 text（不会自动翻译）**：只填 `text`（如英文）、`lang_params` 留空时，其他语言一律显示 `text` 值；启用多语言后**是否翻译取决于用户指令**（显式执行 translate-text.js），AI 不得自动翻译
- 兼容结构：`text` 可用 `name`/`value` 替代；`lang_params` 可用 `language` 替代（text 为空依次找 name/value）
- 自定义 key：`{{ obj | language: text: 'message', lang_params: 'language_message' }}`

### t（翻译 key）
```liquid
{{ 'Shopping_cart' | t }}
```
翻译文件：`locales/json/site_lang_cn.json` / `site_lang_en.json` / `site_lang_es.json`...

### asset_url + script_tag / stylesheet_tag（资源引入）
```liquid
{{ 'bluetti-custom.js' | asset_url | script_tag: defer: 'defer' }}
{{ 'header.css' | asset_url | stylesheet_tag }}
{{ 'header.css' | asset_url | stylesheet_tag: onload: true }}   {# 预加载，谨慎使用 #}
```
- `asset_url` 输出：`https://<domain>/dist/front/static/{identity}/xxx.css?v=<version>`
- `script_tag` 会把 JS 放到页面末尾执行（加快首屏）
- assets 文件可通过 `file-content-save` 新建（见 api/file-content-save.md）

### card_custom_css（CSS 隔离）
```liquid
{%- style section.id -%}
  .my-card { --padding: 10px; }
  {{ section.settings.custom_css | card_custom_css: section.id }}
{%- endstyle -%}
```
`{{ ".title { color: red; }" | card_custom_css: "he4gr6" }}` → `.section_id_he4gr6 .title { color: red; }`

### placeholder_svg_tag（占位图）
可用名称：product-1~6 / collection-1~6 / lifestyle-1~2 / image / product-apparel-1~4 / collection-apparel-1~4 / hero-apparel-1~3 / blog-apparel-1~3 / detailed-apparel-1
```liquid
{{ 'collection-5' | placeholder_svg_tag: 'f-placeholder-svg m:w-full m:h-full' }}
```

### price_format + currency_symbol（价格）
```liquid
{{ product.price | price_format | currency_symbol }}
{{ product.price | price_format | currency_symbol: symbol: order_symbol }}
```
- 无小数货币（HUF/TWD/JPY/VND/IDR）：不显示小数；JPY/TWD/HUF 千分位逗号，VND/IDR 千分位点号
- 其他货币：两位小数、逗号千分位

### image_aspect_ratio（CLS 优化）
```liquid
{{ image_ratio | image_aspect_ratio: 'product' }}   {# product/article，找不到返回 1 #}
```

### pagination
```liquid
{{ paginate | pagination: next: '»', previous: '«' }}
```
返回带 `<a>` 的分页 HTML；`pagination_ajax` 用于 API 型页面（无 `<a>`，JS 触发）。
