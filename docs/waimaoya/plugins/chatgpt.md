# OpenAi ChatGPT（chatgpt）

> 分类：plugin ｜ 关键词：OpenAi、ChatGPT、OpenAI工具、基础配置、模块、生成图片、店铺余额、消费日志、消费明细

> 店铺类型：B2C / B2B ｜ 类型：AI-人工智能 ｜ addons_type=1

## 功能简介

ChatGPT

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/openAI/templates` | OpenAI工具 |
| `/addons/openAI/config` | 基础配置 |
| `/addons/openAI/module` | 模块 |
| `/addons/ChatGPT` | ChatGPT |
| `/addons/openAI/module/picture` | 生成图片 |
| `/addons/chatgpt-store` | 店铺余额 |
| `/addons/chatgpt-log` | 消费日志 |
| `/addons/chatgpt/consumption-info` | 消费明细 |

## 操作步骤

### 说明

> 通过OpenAI的api，实现的chatgpt的功能

### 关于chatgpt

OpenAI API 是 OpenAl 公司提供的一项云服务，可以让开发者在他们的应用程序中访问和使用 OpenAl的语言处理模型，而不需要自行构建和训练模型

ChatGPT 是 OpenAI 公司训练的一种语言生成模型，可以通过 OpenAI API 访问和使用。因此，OpenAl API 包含了 ChatGPT 模型的功能，并且可以提供一些其他语言处理模型的功能，如语音识别和情感分析

OpenAl 是一家人工智能研究公司，主要从事自然语言处理和机器学习方面的研究。而 ChatGPT 是 OpenAI 公司开发的一种语言生成模型，它是基于 Transformer 架构训练的。

总的来说，OpenAI API 是一种云服务，提供了访问和使用 OpenAl 模型的方法，而ChatGPT 是 OpenAlAPI 中的一种语言生成模型。可以说 OpenAI 是一家公司，而ChatGPT 是 OpenAI 公司的一项产品

### API URL源

** !!!! oneapi.gptnb.me网址已经更换为：oneapi.gptnb.ai,详细参看：[AI chatgpt配置](./chatgpthelper.md)!!!! **

** !!!! oneapi.gptnb.me网址已经更换为：oneapi.gptnb.ai,详细参看：[AI chatgpt配置](./chatgpthelper.md)!!!! **

** !!!! oneapi.gptnb.me网址已经更换为：oneapi.gptnb.ai,详细参看：[AI chatgpt配置](./chatgpthelper.md)!!!! **

默认使用openai的url地址，但是费用比较高，充值也比较麻烦，而且现在`新注册账户`的5美金api费用也取消了，因此您也可以使用第三方的api源

一：oneapi.gptnb.ai

oneapi.gptnb.ai的价格比较低，`1RMB`充值`1美金`，基本充值60元（最低充值60）可以用很久.本人测试效果还行。
- 由于这是第三方的源，目前我们也无法保证是否将来会有问题，因此，充值就酌情充值，不要充值太多，够用即可。

访问网址：`https://oneapi.gptnb.ai/token` (原来的网址是：`https://oneapi.gptnb.me`，现在更新了网址`)

1.注册账户，登录后，新账户默认有0.5美金（右上角的个人中心查看）

2.获取令牌

点击顶部的`令牌`,可以看到默认有一条创建好的令牌，点击右侧的复制图标，即可复制出来您的令牌，也就是一段字符串

```
YOUR_API_KEY
```

### chatgpt服务商模式

waimaoya-4.0.0版本后，升级为服务商模式，您可以在服务商后台进行配置chatgpt，各个商家端后台复用服务商后台的配置，
商家端后台的每次chatgpt的调用，都会产品第一个扣费.

一：服务端后台配置

1.服务端后台配置chatgpt源，token等

如果您选择的是`强制`使用服务端配置`,那么商家端后台将强制复用服务端后台的配置，
如果您选择的是`商家可自定义`,那么商家端后台，可以服用服务端的配置，也可以填写自己的key

2.如果使用`服务端后台`的配置，各个店铺需要先进行充值（如果是商家端后台自己进行配置的tokne，则不需要充值）

3.查看充值历史
- 进行充值，这里将产生一条充值记录

4.商家端后台，每一次调用，都将产生一个计费，可以在这里查看
- 扣费历史记录，可以点击查看详情信息

二：商家端后台配置

1.基础配置
- 如果服务端后台允许商家端自定义，那么将看到下面的界面，您可以选择托管配置（复用服务端后台的配置），也可以自己配置
- 如果服务端后台配置的是强制使用服务端后台的配置，那么将不可以选择配置方式。

2.工具栏
- 常用的文字处理，您可以进行文字处理
- 以及图片生成。目前图片model使用的是dall-e-3，支持尺寸：`1024x1024`，`1024x1792`，`1792x1024`

3.chatgpt对话框

4.店铺余额
- 查看余额，充值历史，消费总金额，充值总金额

5.消费日志
- chatgpt api的每一次调用，都会产生一个计费，在这里可以查看详细的日志。

6.您可以使用AI编辑助手：[AI编辑助手](./chatgpthelper.md) ， 对商品信息进行优化处理，
每次的调用，都会在消费日志这里查看到详细的日志信息。

### 其他

1.通过Openai Api，waimaoya全面对接api，实现了如下功能
- AI聊天对话：描述：与AI进行聊天对话。
- 问答：知识对话问答
- 博客文章主题创意：根据给予的博客标题，生成多个相关的子标题
- 文字翻译器：将原始文字翻译成多种其他的语言
- 内容改进器：将语法错误，描述不流畅的语言文字，转换成流畅的标准语言文字
- 生成博客文章：通过标题，以及子标题生成博客文章
- 文本摘要器：从一段文字中获取关键字。
- 生成商品描述：根据给予的商品标题，关键字，语言风格，生成商品描述
- SEO商品页面-title and meta descriptions：编写 SEO 优化的标题标签和元描述，这些标签和元描述将在 Google 的产品页面上排名靠前。
- 内容总结器：通过给予一段描述内容，AI通过精炼的文字总结全文。
- 提取联系方式：从文本块中提取联系信息。
- google广告标题（Headlines）：为您的 Google Ads 的“Headlines”部分制作高转化率的广告标题。
- google广告描述（Description）：为您的 Google Ads 的“Description”部分制作高转化率的描述。
- 文字梳理：将一段零散的文字，生成一个流畅的文字性描述
- 论文大纲：为研究主题生成大纲
- 向孩子解释：改进文本更易于阅读和理解

2.支持的model
- gpt-3.5-turbo: 功能最强大的 GPT-3.5 模型，并针对聊天进行了优化，成本仅为text-davinci-003. 将使用我们最新的模型迭代进行更新。
- gpt-3.5-turbo-0301:2023 年 3 月 1 日的快照gpt-3.5-turbo。与 不同的是gpt-3.5-turbo，此模型不会收到更新，并且只会在 2023 年 6 月 1 日结束的三个月内提供支持。
- text-davinci-003:功能最强大的 GPT-3 模型。可以完成其他模型可以完成的任何任务，通常具有更高的质量、更长的输出和更好的指令遵循。还支持在文本中插入补全。
- text-curie-001:非常有能力，但比davinci更快，成本更低。
- text-babbage-001:能够执行简单的任务，速度非常快，成本更低。
- text-ada-001:能够执行非常简单的任务，通常是 GPT-3 系列中最快的型号，而且成本最低。

更多详细参看：[WaiMaoYa Openai ChatGPT 功能](https://mp.weixin.qq.com/s/TOuqGPiMxFljpnUMBCbAWA)


## 常见问题

- 问和使用 OpenAl的语言处理模型，而不需要自行构建和训练模型
- 问和使用。因此，OpenAl API 包含了 ChatGPT 模型的功能，并且可以提供一些其他语言处理模型的功能，如语音识别和情感分析
- 问和使用 OpenAl 模型的方法，而ChatGPT 是 OpenAlAPI 中的一种语言生成模型。可以说 OpenAI 是一家公司，而ChatGPT 是 OpenAI 公司的一项产品
- 问题，因此，充值就酌情充值，不要充值太多，够用即可。
- 问网址：`https://oneapi.gptnb.ai/token` (原来的网址是：`https://oneapi.gptnb.me`，现在更新了网址`)
- 问答：知识对话问答

## 相关功能

- [AI chatgpt配置](./chatgpthelper.md) — AI编辑助手
