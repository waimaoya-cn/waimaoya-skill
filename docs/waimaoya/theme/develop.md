# Liquid 模板：develop

> 分类：theme ｜ 关键词：Liquid、模板、develop、config、全局配置、schema类型3、基本数据选择器、schema类型2、基本类型、schema类型4

## config-全局配置

### 说明

> 模版装修页面，全局配置部分

{% raw %}

### 关于全局配置

模版开发，需要有一些全局配置值，每个页面都需要用到，譬如：字体，logo，背景色等，那么就需要模版装修有一个全局配置，配置后，在模版文件里面直接使用配置值

1.全局配置模板，分为2个部分：
- 结构配置：配置schema部分，进行渲染配置的页面UI结构
- 配置值：将全局配置填写的值，进行保存存储

2.使用：结构定义好后，就可以在section模版卡片文件里面通过变量的方式调用

```
{{ setting.xxxx }}
```

模版装修，全局配置，配置值后，模版发布，该变量的值就是全局配置的值。


## schema类型3：基本数据选择器

### 说明

> 基本数据选择器的schema，进行详细的说明

{% raw %}

### schema类型:基本数据选择器

基本选择器
- `image`: 图片选择器(也可以使用`image_picker`，本质都是一样，为了兼容shopify的定义方式)
- `video`: 视频选择器
- `url`: 链接选择器（https开头的url）
- `color_scheme`: 配色方案选择器（全局配置对color_scheme_group进行了定义后，这里可以选择color_scheme）
- `font_picker`: 字体选择器（全局配置里面进行字体进行配置）
- `color`: 颜色选择器
- `time_picker`: 时间选择器
- `language`: 多语言选择器 （在schema增加后，因为没有具体的配置内容，因此，模版装修将看不到该配置项，前台模版部分可以直接使用具体的多语言数据，进行渲染多语言下拉条）

…（完整内容见源文档）


## schema类型2：基本类型

### 说明

> 基本类型的schema，进行详细的说明

{% raw %}

### schema类型:基本类型

基本类型
- `radio`: 单选
- `select`: 下拉条
- `checkbox`: 复选框 样式是一个switch开关（打开和关闭）
- `number`: 数字输入框(只可以输入数字，不可以输入字母)
- `text`: 文字输入框
- `textarea`: 多行文本输入框（textarea，html，richtext都是多行输入框，本质都是一样的，为了兼容shopify的格式）
- `html`: 多行文本输入框（textarea，html，richtext都是多行输入框，本质都是一样的，为了兼容shopify的格式）
- `richtext`: 多行文本输入框（textarea，html，richtext都是多行输入框，本质都是一样的，为了兼容shopify的格式）
- `range`:  左右拖动滑块（左右拖动的方式，进行值的选择）

…（完整内容见源文档）


## schema类型4：业务数据选择器

### 说明

> 业务数据选择器的schema，进行详细的说明

{% raw %}

### schema类型:业务数据选择器

业务数据选择器
- `section_item_type:menu`: 菜单选择器(也可以使用简写类型：link_list(为了兼容shopify的定义方式))
- `section_item_type:product`: 商品选择器
- `section_item_type:product_collection`: 商品专辑选择器
- `section_item_type:product_collection_products`: 商品专辑选择器-产品列表 (也可以使用简写类型：collection(为了兼容shopify的定义方式))
- `section_item_type:custom_page`: 自定义页选择器(也可以使用简写类型：page(为了兼容shopify的定义方式))
- `section_item_type:blog_collection`: 博客专辑选择器

…（完整内容见源文档）


## schema类型1：文本显示

### 说明

{% raw %}

### schema类型:文本显示

该类型的配置项，只是用来显示文字内容，不需要用户进行值的编辑
- paragraph：描述文字
- header: 标题提示文字


## schema配置子项

### 说明

{% raw %}

### schema type

本文主要介绍schema配置子项，如果您对schema不了解，可以参看:schema

waimaoya支持很多的配置类型，进而满足结构的渲染, 为了方便管理，进行了归类分组

1.类型：文本显示(只做文字显示)
- `paragraph`:描述文字
- `header`: 标题提示文字

详细参看：schema类型：文本显示

2.类型：基本类型
- `radio`: 单选
- `select`: 下拉条
- `checkbox`: 复选框 样式是一个switch开关（打开和关闭）

…（完整内容见源文档）


## schema

### 说明

> schema是一个json配置结构，商家端后台模版装修，全局配置和卡片配置项，都是根据schema的配置来进行渲染的，也就是说，schema主要的作用是：商家端后台的模版装修

对于模版开发，除了前台商城的页面内容需要html，css，js等代码的编写，还需要后台进行模版装修，
后台模版装修就需要有各种配置项：全局配置项，卡片配置项等，配置项的实现是通过schema来实现的

{% raw %}

### schema

schema，是为了后台模版装修，对配置项结构进行定义，目前在2个地方存在schema：
- `全局配置`：config/settings_schema.json
- `卡片配置`：sections文件夹，装修卡片文件


## 模版语法

### 说明

{% raw %}

{% endraw %}


## Liquid模版文件结构

### 说明

{% raw %}

### 文件结构树

1.点击模版代码，进入模版文件管理
- 注意：只有liquid模版才有这个按钮，以前的vue模版没有这个按钮

2.进入后，可以看到左边的文件结构树

3.查看文件

您可以点击文件夹，看到相应的文件列表，点击后，在右侧看到文件代码内容

4.操作文件

4.1搜索文件代码字符串
- 搜索文件代码内容
- 替换文件代码内容

4.2修改保存文件
- 修改文件的内容，点击保存按钮，即可修改文件内容

4.3查看历史文件内容


## layout-模版入口文件

### 说明

> 前台商城，模版入口部分

{% raw %}

### 前台商城UI

1.对于前台商城的显示，本质是一个html标签嵌套而来的代码结构，譬如：

```html
<!doctype html>
<html lang="{{ shop.language.browser_lang_code }}">
    <head>
        <meta charset="utf-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no">
        <title>{{ shop.meta_info.meta_title }}</title>

…（完整内容见源文档）


## JS & HTML自定义标签

### 说明

{% raw %}

### HTML自定义标签

在section文件里面，可以看到很多的自定义标签， 譬如：sections/product-tabs.liquid,可以看到：

```html
<f-product-tabs
    id="{{ section.id }}"
    data-id="{{ section.id }}"
    data-section-type="product-tabs"
    data-enable-slider="{{ enable_slider }}"
    data-mobile-disable-slider="{{ section.settings.mobile_disable_slider }}"
    {% if enable_slider %}
      data-show-pagination="{{ section.settings.show_pagination }}"

…（完整内容见源文档）


## 开发者模式-系统变量打印

### 说明

{% raw %}

### 开发者模式-系统变量打印

每个卡片都有自己的配置值，在开发过程中，需要打印出来系统变量，方便开发

1.需要进行开启开发者模式

商家端后台：  `设置`  --> `高级设置`， 将liquid模版，开发者模式进行开启

2.前台商城，访问首页（使用chrome浏览器），F12打开Devtools，在console查看打印的系统变量的值，如下：
- Codex/Skill 检查开发效果时，新架构模版按 [渲染预览流程](../../theme/page-cache-gate.md) 生成短期凭证＋新 key 的完整页面地址，核对实际页面 active/key；无需关闭全店或 CF 缓存。CSS/JS 等静态资源单独核对版本，必要时按授权针对性刷新。这里的开发者设置只用于用户明确授权的开发，不自动开启。

3.以卡片：特色产品滑块为例子

打开对象，里面有三个部分：
- section
- settings
- site_base_data

3.1：section卡片配置值
- settings: 卡片的配置值（商家端后台，模版装修，卡片配置保存的值），可以通过 `{{ section.settings.xxxx }}` 得到值

…（完整内容见源文档）


## liquid模版二次开发-最佳实践

### 说明

{% raw %}

### liquid模版二次开发

一：开发者技术储备

进行liquid模版二次开发，您需要前端知识：
- html
- js
- css

另外，如果您之前开发过其他系统的模版开发，上手更快一些。如果您开发过shopify的模版，那么基本可以领上手开发

二：liquid基础语法

您需要了解一下liquid的基本语法，可以参看liquid的语法官网：`https://shopify.dev/docs/api/liquid`

下面的是waimaoya的liquid语法本分

1.liquid基础知识

2.liquid tag

3.Filter过滤器

…（完整内容见源文档）


## 装修-检查模式-输入框编辑联动

### 说明

{% raw %}

### 装修-检查模式-输入框编辑联动

1.输入框编辑联动

编辑联动：
1.当输入框进行编辑内容，将即时的进行联动，这个通信是通过iframe通信实现的
2.当输入框内容编辑完成，鼠标点击其他的地方，输入框失去焦点，这个时候，才会调用api进行内容的临时保存
3.这样实现的好吃：可以进行编辑内容的即时联动，响应几乎没有延迟。又可以节省api调用资源


## 模版开发-代码在线编辑器

### 模版开发-代码在线编辑器

1.如果您是非技术人员，不懂前端开发，那么这里面不要操作，否则操作出来问题，影响网站运行

2.模版列表，每个模版都可以进行代码编辑，下面以当前模版进行操作

3.进入代码编辑器

4.进行操作之前，您需要先了解waimaoya的文件结构：模版文件结构

### 文件详解

一：文件类型

1.代码类文件：
- js文件
- css文件
- liquid文件

2.配置文件：
- 配置json文件

3.数据保存类文件
- json文件

下面对这3中文件类型进行详细说明

二：代码类文件

代码类文件：指的是模版开发，涉及到的文件
- assets文件夹：js文件和css文件
- layout文件夹：theme.liquid
- sections文件夹：liquid文件（所有liquid文件）
- snippets文件夹：liquid文件（所有liquid文件）

这些文件，里面都是模版代码，`layout/theme.liquid`是入口文件，sections下是装修卡片文件，snippets下是小部件文件，assets是js和css等静态文件

三：配置文件

…（完整内容见源文档）


## 装修-检查模式-卡片选中

### 说明

{% raw %}

### 模版装修，检查模式，卡片选中

1.模版装修，检查模式，卡片选中，指的是：
- 检查模式，点击中间的卡片，左侧自动选中卡片，右侧自动出来卡片的配置信息

2.子卡片选中
- 检查模式，点击子卡片，左侧自动选中子卡片，右侧自动显示子卡片的配置


## Templates详解

### 说明

{% raw %}

### templates

templates存放的是每个页面内容部分的数据

1.每个页面的结构：
- header
- 内容部分
- footer

对于header和footer存放到sections里面，因为header和footer在每个页面下都是一样的，因此存放的值也是只有一份

而对于content，每个页面类型下的内容都是不一样的，因此内容部分，每个页面对应templates文件夹下的一个文件
- 譬如：首页对应：templates/home.json


## 模版zip压缩包下载&上传

### 模版zip压缩包下载&上传

如果您是一位前端开发人员，对模版进行了二次开发，修改了内容，然后想把自己修改的内容进行打包zip，导入到其他的店铺，您就可以使用本部分的功能

1.zip压缩包导入后，导入的另外店铺，模版名称必须对应，不可以跨模版进行导入

2.zip下载（导出），只导出您修改的模版文件，未修改的模版文件将不进行导出

3.zip上传（导入），会将该模版之前二次开发过的内容进行清空，然后再覆盖zip里面的文件，因此建议您添加一个模版，在这个新添加的模版里面进行上传导入

！！！！注意：这里下载的是二次开发的模版代码文件，而不是装修数据。模版进行装修的数据，目前是不支持导出zip压缩包的。

### 模版zip压缩包下载（导出）

1.确保您的模版文件进行过二次开发，否则将无法下载zip压缩包

2.点击按钮，即可下载zip压缩包

3.zip压缩包文件下载后，可以打开查看里面的内容


## Liquid进阶

### 说明

{% raw %}

### Liquid进阶

* Sections详解
* Templates详解
* JS & HTML自定义标签
* 装修-检查模式-卡片选中
* 装修-检查模式-输入框编辑联动

…（完整内容见源文档）


## 订单结账页面-二次开发

### 订单结账页面-二次开发

对于订单结账页面，逻辑非常多，而且出问题非常致命，另外我们也经常升级这个页面的内容（譬如：添加新的支付渠道）
，因此这个页面，我们是强烈不建议动这里的代码

对于目前的saas，譬如：**shopify，订单结账页面是不允许二次开发的。**

因此强调一遍，没有非常强烈的需求必须改动，没有比较很强的支持做支持，不要动这个页面！

### 订单结账页面二次开发

一.满足这些条件，再进行订单结账页面二次开发
- 非常强烈的需求，必须改动才能满足需要
- 公司技术能力很强
- waimaoya系统升级，自己有测试能力，进行检测下单流程

二.该部分，分为2块：
- 模版文件部分
- js，css等url静态文件

1.模版文件重写

对订单结账页面，每个模版都是一样的，因此我们放到了公用包里面
- 文件路径：waimaoya/lib/default_theme_new
- 进入这个文件夹后，可以看到公用包的文件夹，以及里面的文件列表
- 入口文件：layout/checkout.liquid

1.1重写文件
- 在文件路径：waimaoya/lib/default_theme_new，可以看到文件列表
- 在商家端后台，在线文件编辑器，进行文件的创建，文件的名称和这里一样（相同的文件夹名称，相同的文件名称，1对1创建好对应）

…（完整内容见源文档）


## 关于公用包js&css

### 模版公用包的js和css

1.对于模版二次开发，在模版的在线编辑器，assets下面可以看到js和css文件列表

2.这些文件都是模版包里面的js和css文件，对应文件夹为：`public/dist/front/static/{theme_identity}`
- {theme_identity}是模版的identity（模版标识符）
- 譬如：mirox模版，对应的文件路径是：`public/dist/front/static/new_default_theme`

3.每个模版都会用到的文件，也就是基础文件，那么会放到base文件夹里面，就是：`public/dist/front/static/base`
- base文件夹下面的文件包含js和css文件，是每个模版都会用到的js和css文件
- 对于订单结账页

…（完整内容见源文档）

### base下的js和css二次开发重写

1.模版编辑器下，显示的js和css是当前模版下的js文件和css文件

2.对于base公用js和css，在模版代码在线编辑器下面，是看不到这些js和css文件的

3.您可以在assets文件夹下面进行文件的新增，确保和`base`文件夹下的文件，一样的`文件名称`

譬如，你想要重写js文件：`public/dist/front/static/base/base.js`

那么创建一个文件：base.js, 然后将 `public/dist/front/static/base/base.js`文件的内容复制过来，保存
- 创建的base.js文件的存储路径：`public/media/theme_workdir/static/{shop_id}/{theme_id}/`

然后修改文件内容即可，保存后，base.js将走您这边编辑后的文件

…（完整内容见源文档）


## Filter-Array（数组）

### 说明

{% raw %}

### Filter-Array

Array（数组）
- concat
- find
- find_index
- first
- second
- has
- join
- last
- map
- reject
- reverse
- size
- sort
- sort_natural
- sum
- uniq
- where
- array_append


## Filter-format（数据格式)

### 说明

{% raw %}

### Filter format

format（数据格式）**
- date
- json
- url_encode
- url_decode
- string
- px
- is_empty
- _default


## Filter-MATH（数字计算）

### 说明

{% raw %}

### Filter-MATH

MATH（数字计算）**
- ceil
- floor
- round
- plus
- minus
- times
- divided_by
- modulo
- at_most
- at_least


## Filter-String（字符串）

### 说明

{% raw %}

### Filter-String

String（字符串）
- append
- capitalize
- downcase
- escape
- escape_once
- escape_quotes
- lstrip
- rstrip
- strip
- newline_to_br
- prepend
- remove
- remove_first
- replace
- replace_first
- slice
- split
- strip_html
- strip_newlines
- truncate
- truncatewords
- upcase


## Filter-System（系统）

### 说明

{% raw %}

### Filter System

**system（系统）**
- t
- language
- price_format
- currency_symbol
- font_face
- placeholder_svg_tag
- card_custom_css
- image_aspect_ratio
- script_tag
- stylesheet_tag
- asset_url
- pagination
- pagination_ajax


## Filter-Url

### 说明

{% raw %}

### Filter Url

**url**
- image_tag
- image_url
- base_url_a_with_void
- base_url
- product_url
- collection_url
- review_url
- page_url
- blog_collection_url
- blog_article_url
- search_url
- coupon_url
- checkout_url
- customer_order_url
- account_url
- pay_success_url
- public_url


## Filter过滤器

### 说明

{% raw %}

### filter

filter是对数据的处理

1.语法：多filter

```
{{ 'blog-post.css' | asset_url | stylesheet_tag }}
```

说明：
- `'blog-post.css'`: 是一个字符串
- `asset_url`：作用是通过传递的参数`'blog-post.css'`，得到一个url：`https://www.xxxxx.cn/dist/front/static/new_default_theme/blog-post.css?v=4165`
- `stylesheet_tag`: 第一个filter`asset_url`的处理返回结果，将作为`stylesheet_tag`的参数，进而得到：`<link href="https://www.xxxxx.cn/dist/front/static/new_default_theme/blog-post.css?v=4165" rel="stylesheet" type="text/css" media="all" />`

…（完整内容见源文档）


## Section-文件结构

### 说明

{% raw %}

### 关于section

section是一个页面结构单位，譬如：首页的轮播图部分，就可以看做是一个section，对于模版装修，section对应的就是一个装修卡片，section作为一个独立的个体，包含：
- html
- 自己的js和css文件
- 可以在里面写js和css片段
- 可以使用liquid的变量，tag，以及if等控制语法
- schema（schema是用于商家端后台，模版装修，渲染配置项，关于schema更新信息参看：schema）

打开文件：`sections/header.liquid` 这个就是一个section文件


## Section-引入

### 说明

{% raw %}

### section 引用方式

在如下地方，可以引用section

一：layout文件引入

1.入口文件：`layout/theme.liquid`, 打开这个文件可以看到对section的调用
- 通过section直接调用`'js-group'`, 对应的文件为：`sections/js-group.liquid`

```
{% section 'js-group' %}
```

2.说明：
- 这里的section的值，保存到了`config/settings_data.json`, 您可以在  `current.sections`中看到值
- 如果这个section里面有schema，那么，在模版装修，左侧的卡片树，将可以看到这个section（如果section文件中没有schema，则模版装修左侧卡片树将看不到该卡片）

…（完整内容见源文档）


## Section-schema

### 说明

{% raw %}

### section schema

1.模版装修-装修卡片
- 卡片的配置结构（模版装修，点击卡片，右侧出现的卡片配置信息）
- 卡片配置值的保存（点击装修发布，需要将卡片配置信息，配置的值进行保存）

2.对于卡片的配置结构，是schema来实现的
- 关于schema的信息，参看：schema


## Section深度解析

### 说明

{% raw %}

### 什么是section

1.section是一个页面结构单位，譬如：首页的轮播图部分，就可以看做是一个section，对于模版装修，section对应的就是一个装修卡片，section作为一个独立的个体，

2.我们先看一下模版装修的卡片，就会看到他有一下的内容：
- 卡片的配置结构（模版装修，点击卡片，右侧出现的卡片配置信息）
- 卡片配置值的保存（点击装修发布，需要将卡片配置信息，配置的值进行保存）
- 卡片的模版渲染（前台商城，该卡片显示的html内容）

3.打开section文件，可以看到section的文件结构：
- html
- 自己的js和css文件
- 可以在里面写js和css片段
- 可以使用liquid的变量，tag，以及if等控制语法
- schema（schema是用于商家端后台，模版装修，渲染配置项，关于schema更新信息参看：schema）

…（完整内容见源文档）


## Section-值结构

### 说明

{% raw %}

### Section-值

在商家端后台，模版装修，点击卡片后，在右侧对卡片进行配置，配置完成后，点击发布，就会将section配置的值进行保存

这些值保存的位置

1.layout/theme.liquid中通过 `{% section 'xxx' %}` 引入的section

- 和全局配置的值保存一样，都保存到文件：config/settings_data.liquid
- 打开这个文件，保存到：current.sections

2.header和group部分（头部和尾部）

- 保存到了sections文件里面
- 譬如：头部保存到了文件：`sections/header-group.liquid`

3.content部分（每个页面都有一个内容部分）

- 保存到了templates里面
- 譬如：首

…（完整内容见源文档）


## Sections详解

### 说明

{% raw %}

### Sections

1.调用：只可以在layout/theme.liquid中调用
- 下面以`header-group`为例子

```liquid
{% sections 'header-group' %}
```

2.模版装修，可以给sections添加卡片

3.模版装修发布后，将保存到相应的文件：sections/header-group.liquid

4.打开这个文件，将看到相应的内容
- name: sections的名称
- type：sections的type
- order：section的排序
- sections：section的配置

```json
{
    "name": {
        "text": "页头",
        "lang_params": {
            "tw": "Header",

…（完整内容见源文档）


## Liquid Tag：HTML

### 说明

{% raw %}

HTML
- style

### style

用来生成HTML `<style>` 标签

1.语法：

```
{% style %}
  CSS_rules
{% endstyle %}
```

2.举例

```
// 1.数据
{
  "settings": {
    "colors_accent_1": "#121212"
  }
}

// 2.代码
{% style %}
  .h1 {
    color: {{ settings.colors_accent_1 }};
  }
{% endstyle %}

// 3.输出
<style>
  .h1 {
    color: #121212;
  }
</style>
```

3.为什么用`{% style %}`标签，而不是直接用 `<style>`?

原因如下：

…（完整内容见源文档）


## tag：迭代-Iteration

### 说明

{% raw %}

迭代-Iteration
- break
- continue
- cycle
- for
- tablerow

### break

停止for循环迭代(跳出循环)

语法：

```
{% break %}
```

代码：

```
{% for i in (1..5) -%}
  {%- if i == 4 -%}
    {% break %}
  {%- else -%}
    {{ i }}
  {%- endif -%}
{%- endfor %}
```

输出：

```
1
2
3
```


## tag：句法-Syntax

### 说明

{% raw %}

句法-Syntax
- comment
- raw

### comment

comment：
- 在liquid文件中，加入注释内容，可以使用该标签
- comment里面的内容将不会被解析

语法：

```
{% comment %}
  content
{% endcomment %}
```

标签里面的内容，将不会输出（相当于代码注释）


## tag：主题-Theme

### 说明

{% raw %}

主题-Theme
- include
- render
- javascript
- section
- sections

### include

包含某个snippets文件（小部件）

语法：

```
{% include 'filename' %}
```

include的用法和render是一样的，详细看下面的render


## tag：变量-Variable

### 说明

{% raw %}

变量-Variable
- assign
- capture
- decrement
- increment

### assign

创建一个新变量。

语法：
- variable_name: 正在创建的变量的名称。
- value: 您想要分配给变量的值。

```
{% assign variable_name = value %}
```

举例：

```
// 1.数据
{
  "product": {
    "title": "Health potion"
  }
}

// 2.代码
{%- assign product_title = product.title | upcase -%}
{{ product_title }}

// 3.输出
HEALTH POTION
```


## Liquid Tag：条件-Conditional

### 说明

{% raw %}

条件-Conditional
- if
- else
- case
- unless

### if

1.如果条件为`true`，则执行逻辑表达式

```
{% if condition %}
  expression
{% endif %}
```

说明：
- condition:要判断的条件。
- expression:如果满足条件则执行的表达式。

举例：

```
// 1.数据结构
{
  "product": {
    "compare_at_price": "10.00",
    "price": "0.00"
  }
}

// 2.代码执行
{% if product.compare_at_price > product.price %}
  This product is on sale!
{% endif %}

// 3.输出：
This product is on sale!

…（完整内容见源文档）


## liquid tag

### 说明

> Liquid 中，Tags（标签） 用来控制逻辑和页面结构, 和 Objects（对象）、**Filters（过滤器）**不同，Tags 本身不会输出数据，而是告诉 Liquid 引擎 如何处理或显示数据。

{% raw %}

### liquid tag

tag,是用来控制逻辑和页面结构，譬如：条件控制

```
{% if product.available %}
  有货
{% else %}
  缺货
{% endif %}
```

waimaoya和shopify的tags类型，但也不是完全相同，shopify tags文档：`https://shopify.dev/docs/api/liquid/tags/case`,下面是对waimaoya支持的tag的说明详解


## liquid基础知识

### 说明

{% raw %}

### 关于liquid

liquid是shopify开发的一种模版语言，用于服务端渲染页面html内容
- 渲染变量（比如商品名称、价格、图片）
- 逻辑控制（条件判断、循环）
- 调用内置对象（比如 product、collection、cart）

WaiMaoYa 新架构模版使用的是liquid模版语言，因此语法方面基本和shopify一致，关于shopify liquid模版语言的介绍，参看：`https://shopify.dev/docs/api/liquid/basics`

Liquid 本质上由 三部分组成：

1.对象（Objects） – 输出数据，例如：

```
{{ product.title }}
```

2.标签（Tags） – 控制逻辑和结构，例如：

```
{% if product.available %}

…（完整内容见源文档）


## locales-翻译文件

### 说明

{% raw %}

### locales

1.打开文件夹locales，可以看到里面有一个json子文件夹，打开 locales/json即可看到所有的翻译文件
- 另外的两个子文件夹：lastest，text 忽略即可（这2个文件夹，是进行翻译的中间文件）

2.翻译文件格式：`site_lang_{language_code}.json`
- 文件格式中的变量`{language_code}`,指的是语言简码，譬如中文：`site_lang_cn.json`，譬如英文：`site_lang_en.json`

3.打开翻译文件，譬如打开：`site_lang_cn.json`，可以看到里面是一个json结构

```json
{
  "general": {
    "common": {
        "key": "share",

…（完整内容见源文档）


## section-装修卡片

### 说明

{% raw %}

### section概念

1.section分为2个部分：
- section
- sections：section group，是section的组合，里面包含多个section的配置

2.section和sections都放到了sections文件夹下面：
- 譬如：section文件：sections/video.liquid
- 譬如：sections文件：sections/header-group.liquid

3.sections对应的文件，是一个json格式的配置文件，里面包含的是加载多个section的配置信息，通过这些配置信息进行加载，通过
文件`sections/header-group.liquid`可以看到里面的内容


## snippets-小部件

### 说明

{% raw %}

### snippets-小部件

1.什么是snippets-小部件

前端开发，对于一些粒度比较小的单位，譬如：一个按钮，svg图，一张图片的渲染，都会进行一下封装，譬如vue里面的组件，然后各个部分可以方便的引入

liquid的小部件（snippets）就是解决这个问题，当然，为了满足需要
- 有比较小的粒度：图片渲染，按钮
- 有比较大的粒度：购物车商品列表

一般而言，很多地方（section）需要用到的部分，就可以分离出来做一个snippets小部件，然后通过render引入
- 譬如：`{% render 'filename' %}`, 关于render的语法使用，参看：[tag：主题-Theme

…（完整内容见源文档）


## templates-页面内容部分

### 说明

{% raw %}

### templates-页面内容部分

Templates详解

{% endraw %}


## Liquid模版二次开发

### Liquid模版二次开发

1.如果您只想使用该模版，并不想进行二次开发，可以参看：[Liquid模版](./intro.md)

2.详细：

* 模版文件结构
  * config-全局配置
  * layout-模版入口文件
  * locales-翻译文件
  * section-装修卡片

…（完整内容见源文档）

## 相关功能

- [Liquid模版](./intro.md) — Liquid模版介绍
