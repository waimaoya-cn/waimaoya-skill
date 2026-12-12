# 图片翻译（translateimage）

> 分类：plugin ｜ 关键词：图片翻译、通过阿里云等翻译工具、进行商品图片的翻译、图片翻译配置、图片批量翻译

> 店铺类型：B2C / B2B ｜ 类型：AI-人工智能 ｜ addons_type=1

## 功能简介

通过阿里云等翻译工具，进行商品图片的翻译

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/translateimage/config` | 图片翻译配置 |
| `/addons/translateimage/task` | 图片批量翻译 |

## 操作步骤

### AI文字翻译引擎

多语言插件，目前支持多种翻译引擎api
- Google翻译
- DEEP翻译
- 阿里云翻译
- 云上曲率翻译
- 百度翻译
- 腾讯翻译

这些翻译api比较贵，有的还不支持html标签翻译，对于几万的商品的数据翻译，使用这些翻译api价格还是挺高的

AI翻译价格比较便宜，尤其使用chatgpt-4o-mini model,价格非常非常低。价格低翻译精准是AI翻译的优势，缺点就是AI翻译的等待时间比较长，几秒不等。

一：前提

在使用之前，您需要配置chatgpt插件，如果复用的是服务端的chatgpt配置，您需要先对该店铺进行充值，否则将无法使用chatgpt的api

1.店铺充值

2.商家端后台，进行chatgpt插件，进行配置

配置完成后，您在chatgpt插件里面使用对话框，进行检测是否配置完成

二：多语言配置AI翻译

进入多语言插件，进行翻译api的配置

保存即可

### AI图片翻译-配置

1.AI图片翻译，目前使用的是阿里云的图片翻译api，您需要先前往阿里云进行开通：[https://www.aliyun.com/product/ai/alimt/certifictetranslation](https://www.aliyun.com/product/ai/alimt/certifictetranslation)

2.支持的语种，详细参看：[阿里云图片翻译产品介绍](https://help.aliyun.com/zh/machine-translation/product-overview/introduction-to-image-translation)

3.阿里云图片翻译定价：[图片翻译定价](https://help.aliyun.com/zh/machine-translation/product-overview/pricing-of-image-translation)
- waimaoya对接使用的是:电商图片翻译(`e-commerce`)

4.开通后，您需要将阿里云的 `access_key_id` 和  `access_key_secret` 配置到后台
- reginId：您可以选择离你服务器最近的节点
- 源语言，商品图片上的语言（翻译前的语言）
- 目标语言，商品图片翻译后的语言

### AI图片翻译-操作

配置后，即可使用AI图片翻译

一：图片选择器

1.对于商品，专辑等页面的富文本编辑器，以及上传图片，都可以打开图片选择器，打开选择器之后，点击选中图片，即可进行AI图片翻译

如果您的商品图片都是中文的，想要翻译成英文的

点击后，出现下面的弹窗

2.AI图片翻译api，处理一张图片需要几秒的时间后即可看到效果

二：商品图片一键翻译

1.进行图片的选择

2.选择图片后，点击`批量翻译`按钮,进行批量图片翻译
- 翻译后，如果想要还原，可以点击右侧的`撤销`按钮，点击后将还原成原来的图片

三：批量商品图片翻译

商家端后台，进入插件，可以进行商品的选择，进行批量商品图片翻译
- 由于Api是花钱的，因此，还是需要谨慎操作。
- 批量翻译，默认是翻译的商品橱窗图，如果您商品描述里面的图片也进行翻译处理，你可以勾选选项（是否翻译商品描述图，勾选：`是`）

四：富文本编辑器，进行AI图片处理

1.点击AI图片按钮

2.进行图片处理

3.查看编辑器里面的图片，将替换为处理后的图片


## 常见问题

（暂无常见问题记录）
