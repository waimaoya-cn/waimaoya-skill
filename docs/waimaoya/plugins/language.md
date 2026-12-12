# 多语言插件（language）

> 分类：plugin ｜ 关键词：多语言插件、多语言配置、商品列表、商品变体、商品类型、商品专辑、专辑翻译、博客文章、文章翻译、博客专辑

> 店铺类型：B2C / B2B ｜ 类型：功能增强 ｜ addons_type=1

## 功能简介

多语言插件

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/language` | 多语言配置 |
| `/addons/language/product` | 商品列表 |
| `/addons/language/product/translate` | 商品列表 |
| `/addons/language/variant` | 商品变体 |
| `/addons/language/product/type` | 商品类型 |
| `/addons/language/collection` | 商品专辑 |
| `/addons/language/collection/translate` | 专辑翻译 |
| `/addons/language/blog-article` | 博客文章 |
| `/addons/language/blog-article/translate` | 文章翻译 |
| `/addons/language/blog-collection` | 博客专辑 |
| `/addons/language/blog-collection/translate` | 专辑翻译 |
| `/addons/language/page` | 自定义页面 |
| `/addons/language/page/translate` | 自定义页翻译 |
| `/addons/language/menu-item` | 菜单列表 |
| `/addons/language/menu-item/info` | 菜单目录结构 |
| `/addons/language/menu-item/translate` | 菜单翻译 |
| `/addons/language/seo` | SEO翻译（首页） |
| `/addons/language/translate` | 翻译Api配置 |
| `/addons/language/batch` | 批量翻译 |

## 操作步骤

### 说明

> 商城的多语言插件，也就是将商品，商品专辑，博客文章，博客专辑，自定义页面，菜单，首页seo等数据进行翻译，翻译的结果保存到数据库

### 多语言翻译内容

1.将商品，商品专辑，博客文章，博客专辑，自定义页面，菜单，首页seo等数据进行翻译，翻译的结果保存到数据库

2.加入了自动翻译api，可以通过google api，deep翻译api，自动将数据翻译成相应的语言自动填写

3.您可以手动翻译，也可以使用自动翻译api单个翻译，也可以使用自动翻译api进行批量翻译

### 多语言配置

参数配置：
- 开启状态：是否开启多语言插件，开启多语言翻译
- 产品翻译二次搜索：开启之后，当在翻译语言下搜索产品返回个数为0，则会对产品 原始数据进行搜索，返回相应结果，关闭后，当在翻译语言下搜索产品返回个数为0，则直接返回空列表，不会对产品原始数据进行搜索
- 默认语言翻译：当您编辑商品使用的是中文填写的商品信息，您店铺默认语言设置为中文， 当您 想更改店铺默认语言为英语，而您的商品数据是中文，您希望使用多语言插件里面的 翻译，那么就可以开启该选项，开启后，商品数据加载英文翻译部分

### 翻译Api配置

目前，强烈推荐您使用：系统AI翻译
- 使用系统AI配置的自定义模型，使用前，您需要先配置自定义模型（商家端后台，点击左侧的菜单：AI，进入后，进行自定义模型的配置）
- 配置自定义模型后，您进入配置页面，打开多语言翻译，并配置响应的AI模型
- 在该位置，使用:`系统AI翻译`
- 然后进行翻译测试（您可以在模版装修，找一个输入框类型的部分，进行多语言翻译，进行测试）

- Api翻译功能：开启后在翻译语言时可以使用该功能一键翻译
- 默认语言翻译：默认语言是否进行自动翻译，譬如您设置网站语言是英文，而您的产品数据导入的是中文，那么您可以开启该选项，那么访问商城主页显示的英文数据。
- Api翻译引擎：自动翻译的引擎，有google翻译引擎，deep翻译引擎，阿里云翻译等
- Api key：Api Key，获取参看：[Rapidapi申请多语言翻译Api Key](../ops/rapidapi.md)

关于api翻译引擎，有的支持html标签，有的不支持html标签，我们推荐大家使用的翻译引擎
- 阿里云翻译（支持html标签）：[阿里云翻译-获取AccessKey Id和AccessKey Secret](../ops/translate.md)
- google翻译（支持html标签）：使用的是官方开通的翻译api，得到key直接填写即可
- 云上曲率翻译（国产翻译，支持html标签）
- RapidApi AI翻译(支持html标签翻译)，开通地址：https://rapidapi.com/haizibinbin-owyntKc0a48/api/ai-translate

### 批量翻译

1.您需要先配置好翻译Api，然后才能使用批量翻译

2.您可以设置各个数据的翻译设置

3.点击 `点击开始` 按钮, 就会加入task任务，您可以点击`task管理`按钮，前往task列表查看具体的执行.

### 商品，商品专辑，博客，自定义页面，编辑商品自动翻译

当您开启了多语言，并在翻译api配置中开启`Api翻译功能`（开启Api翻译功能，请务必填写Api Key）,  您可以在产品编辑页面看到：

- 强制翻译覆盖：保存商品后，将会强制翻译，即使您之前已经翻译了该产品数据，也会强制翻译覆盖。
- 只翻译为空的多语言：只对为空的部分进行翻译、
- 不翻译：不翻译产品数据

### 商品翻译

点击商品列表，然后在产品行中点击翻译按钮，对当前产品进行多语言翻译

您也可以点击右上角的 自定翻译按钮，使用Api自动翻译，不过前提是，在多语言插件翻译api配置，您开启了api翻译功能，并配置了翻译api引擎,否则调用将失败。

对于其他的一些数据，和商品翻译类似，这里不一一列举。

### 自定义翻译引擎

waimaoya多语言翻译引擎，以及支持了多种翻译api，如果您想扩展自己的翻译api，那么您可以按照waimaoya自定义翻译api的要求，开发一个api，然后进行配置即可

一：翻译api规范

您需要按照waimaoya要求的方式，进行翻译api的开发，规范要求：
- 验证key（秘钥）
- 请求的post参数格式
- 返回的参数格式

翻译api有2种模式：
- 单文本翻译模式：一次只能翻译一个字符串
- 多文本翻译模式：一次可以翻译多个字符串（数组格式），翻译效率更高。

时间要求：
- api请求响应时间，不要超过60秒。否则将断开

二：翻译api规范详细

**1.单文本翻译模式**

api：https://www.domaincom/api/xxx/xxx1?key=customlanguagetest2025
- key:验证key，通过get参数的方式进行传递

**Request Header 参数:**

| 参数名称        | 是否必须    |  类型       |  描述     |
| :----------------| :-----     | :----     |:----    |
| Content-Type    | 必须        |   String    | 值为：application/json |

**Get数据格式如下：**

| 参数名称        | 是否必须    |  类型       |  描述     |
| :----------------| :-----     | :----     |:----    |
| key    | 必须        |   string    | 验证key，通过get参数的方式进行传递（您需要在这里定义一个秘钥字符串，用来做安全验证，在waimaoya多语言翻译引擎配置部分，需要填写该key的值）  |

**post数据格式如下：**

| 参数名称        | 是否必须    |  类型       |  描述     |
| :----------------| :-----     | :----     |:----    |
| q    | 必须        |   string    | 需要进行翻译的文本，string格式  |
| target    | 必须        |   string    | 翻译的目标语言，详细的语言简码参看：[WaiMaoYa 自定义翻译api-语言简码对应表](../ops/custom.md) |

**post数据示例：**

```
{
    "q": "我的标题",
    "target":"en"
}
```

**返回数据如下：**

| 参数名称        | 是否必须    |  类型       |  描述     |
| :----------------| :-----     | :----     |:----    |
| code    | 必须        |   int    | 返回码，200代表成功，如果失败，请使用非200的错误码，譬如：300 |
| data    | 必须        |   array    | 返回的数据 |
| data > translates    | 必须        |   string    | 翻译后的文本，字符串格式 |

…（完整内容见源文档）


## 常见问题

- 问商城主页显示的英文数据。

## 相关功能

- [Rapidapi申请多语言翻译Api Key](../ops/rapidapi.md) — Rapidapi申请多语言翻译Api Key
- [阿里云翻译-获取AccessKey Id和AccessKey Secret](../ops/translate.md) — 阿里云翻译-获取AccessKey Id和AccessKey Secret
- [WaiMaoYa 自定义翻译api-语言简码对应表](../ops/custom.md) — WaiMaoYa 自定义翻译api-语言简码对应表

