# 自定义文件（customfile）

> 分类：plugin ｜ 关键词：自定义文件

> 店铺类型：B2C / B2B ｜ 类型：基础应用 ｜ addons_type=1

## 功能简介

创建可以直接url访问的文件

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/custom-file` | 自定义文件 |
| `/addons/custom-file-edit` | 自定义文件 |

## 操作步骤

### 说明

> 在waimaoya后台，创建可以直接访问的文本文件，您不需要通过ftp上传

### 自定义文件

1.文本文件创建

在waimaoya系统的使用过程中，我们需要定义写文本文件，譬如：`robots.txt`文件。在第三方系统接入的时候也有让用户上传一个文本文件进行验证的方式，

2.带有目录的文件

如果您需要创建的文件是包含目录的，譬如stripe支付的验证文件：`.well-known/apple-developer-merchantid-domain-association.txt`

创建自定义文件
- 文件名：`.well-known/apple-developer-merchantid-domain-association.txt`
- 文件类型：`文件内容`
- 文件内容：将验证文件的内容复制过来即可

3.html文件

如果您想做一个纯静态的单页，在里面加入html代码，访问这个页面可以渲染内容，您可以将文件的后缀设置为 `.html`,  `.htm`
- 在某些情况下，为了配合广告营销，邮件等，需要做一个海报类型的静态单页，您可以使用该功能实现
- 如果文件后缀是`.html`， `.htm` 系统会识别，然后按照html格式进行处理，浏览器会按照html的内容进行渲染UI样式
- 譬如：文件命名为：`/diy/myweb.html`, 里面加入html标签代码以及内容， 那么访问 `http://www.domain.com/diy/myweb.html`, 将渲染UI
- 如果文件后缀是其他，将按照txt文本内容处理

### 跳转

除了自定义文件，在该插件，还实现了跳转的功能，支持301（永久跳转）和302跳转（临时跳转）

1.url做301跳转

譬如：将 `/myfile` 301指向 `/products/tronsmart-element-mega-soundpulse?variant=7386`

当访问 `http:://www.domain.com/myfile` 将301重定向到  `http:://www.domain.com/products/tronsmart-element-mega-soundpulse?variant=7386`

2.url做302跳转
- 和301跳转类型

**注意！！！**：创建自定义文件后，如果进行更改了内容，请刷新CF缓存（如果套了cloudflare，以及开启了cf缓存），否则前台访问就不生效。

**注意！！！**：创建自定义文件后，如果进行更改了内容，请刷新CF缓存（如果套了cloudflare，以及开启了cf缓存），否则前台访问就不生效。

**注意！！！**：创建自定义文件后，如果进行更改了内容，请刷新CF缓存（如果套了cloudflare，以及开启了cf缓存），否则前台访问就不生效。


## 常见问题

- 问的文本文件，您不需要通过ftp上传
- 问这个页面可以渲染内容，您可以将文件的后缀设置为 `.html`,  `.htm`
- 问 `http://www.domain.com/diy/myweb.html`, 将渲染UI
- 问 `http:://www.domain.com/myfile` 将301重定向到  `http:://www.domain.com/products/tronsmart-element-mega-soundpulse?variant=7386`
- 注意！！！**：创建自定义文件后，如果进行更改了内容，请刷新CF缓存（如果套了cloudflare，以及开启了cf缓存），否则前台访问就不生效。
