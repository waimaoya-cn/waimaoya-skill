# other

> 分类：misc ｜ 关键词：other、WaiMaoYa、URL重定向、商家端后台操作、B2B、最佳实践二、waimaoya、如何设置Contacts、facebook、收集数据

## WaiMaoYa URL重定向

### 说明

> 当您更改商品的handle链接，专辑，自定义页面，博客专辑，博客文章的链接，系统就会自动生成一条url重定向，
> 您也可以在这里，手动创建URL重定向，将某个URL跳转到新的URL

### URL重定向

譬如：上面的列表，当访问 `http://www.xxx.com/3443`   的时候，将会跳转到 `http://www.xxx.com/3443666`

1.您可以点击 `创建URL重定向`按钮， 创建新的URL重定向，需要注意的是，url必须反斜杠开头。

2.当商品，商品专辑，自定义页面，博客专辑，博客文章 更改seo链接，系统会自动生成一条 url重定向，当用户访问之前的链接，会跳转到新链接，防止死链。

3.系统生成的自定义链接，只可删除，不可以编辑更改。


## WaiMaoYa 商家端后台操作

### 说明

> waimaoya商家端后台的功能操作

### WaiMaoYa商家后台

店铺独立站的商家后台，在这里对店铺进行业务数据管理

- 订单管理：未完成订单列表，订单召回，待处理订单列表，订单发货，订单收货，订单售后，订单取消等操作
- 商品管理：商品的添加，编辑，商品专辑，以及商品回收站
- 顾客管理：顾客列表，新增顾客，删除顾客等
- 店铺管理：店铺装修，菜单导航，自定义页面，URL重定向
- 折扣管理：优惠券列表，创建，编辑等
- 应用中心：商城的授权应用列表，以及各个应用的管理
- 系统设置：商城信息设置，多语言设置，task管理，支付设置，物流设置，系统权限角色，操作员账号管理等


## WaiMaoYa B2B 最佳实践二

### 说明

> 使用waimaoya b2b的最佳实践步骤二

### 高级进阶

一：云图片存储

使用阿里云，七牛云 oss存储图片（推荐阿里云，支持的海外节点比较多），使用云图片可以节省您的服务器带宽，
加速网站的加载等，详细参看：[WaiMaoYa 云图片存储](../plugins/cloudstorage.md)

二：同步商品数据，您可以将shopify店铺的商品同步到waimaoya中，详细参看: [WaiMaoYa Shopify数据同步](../plugins/shopify.md)

三：设置多语言

1.设置系统的网站语言，详细参看：[WaiMaoYa 多语言设置](../system/setting.md)

设置后，对于产品，专辑，自定义页面，博客等业务数据的多语言，默认使用的google js翻译，您可以看到，页面刷新后是默认的产品数据，等几秒后

…（完整内容见源文档）


## WaiMaoYa B2B默认模板如何设置菜单

### 说明

> 本文章，针对的是B2B的默认模板，对应的演示地址是：https://your-store.example/

### WaiMaoYa B2B默认模板

一：关于菜单

1.打开演示地址（ https://your-store.example/ ），您可以看到，如下：

2.而对于其他的菜单，则是普通的菜单

WaiMaoYa这样设计，是为了展示企业官网高大上的效果，为了实现这个效果，使用了2个菜单导航树，也就是说：
- 对于1部分的菜单（第一个菜单弹出的）是一个菜单导航树
- 对于2部分的菜单（第二个以及后面的所有菜单），是一个单独的菜单导航树

明白了原理以及对应关系，下面看一下实际操作

二：菜单设置

您可以参看演示站点，编辑菜单，如下图：

1.顶部导航菜单（对应的前台商城，第二个以及后面的所有菜单）

2.品牌站竖排菜单（对应的前台商城，第一个菜单）

在菜单编辑的过程中，如何操作菜单导航树的子菜单（如何在菜单导航树中创建菜单，以及子菜单），可以参看文档：[WaiMaoYa 菜单导航](../system/shop.md)

…（完整内容见源文档）


## waimaoya 如何设置Contacts

### 说明

> 设置客户留言信息

### WaiMaoYa 联系我们contacts

1.在菜单里面添加contacts

注意：菜单里面添加链接前，您需要确定前台商城对应的菜单树是那个，进入到对应的菜单树里面添加contacts

2.添加完成后，在前台商城中，点击contacts，即可进入contacts页面

3.为contacts添加文字

3.1您需要先在自定义页面中创建一个自定义页面（商家端后台，菜单：店铺-->自定义页面）

3.2顾客留言部分，设置自定义页面


## waimaoya facebook 收集数据

### 说明

> facebook像素信息的收集，通过js收集，以及通过转化api收集

### Facebook js收集数据

facebook完整事件：https://developers.facebook.com/docs/meta-pixel/reference#standard-events

一：商品详情页面

1.页面：
- 商品详情页面

2.加载方式：页面初始化自动加载

3.事件名称：`ViewContent`

二：加入购物车

1.页面：
- 商品列表页面加入购物车
- 商品详情页面加入购物车
- 商品详情页，在购物车抽屉里面点击 `+`操作
- 在购物车页面，点击 `+`操作

2.加载方式：点击触发

3.事件名称：`AddToCart`

加载方式：点击触发

三：用户开始下单

1.页面：
- 结账页面（从购物车，或者paypal支付进入的结账页面）

2.加载方式：页面初始化自动加载

…（完整内容见源文档）


## WaiMaoYa 前端商城


## 帮助中心

### waimaoya帮助中心

- [如何安装php扩展-ioncube](../ops/ioncube.md)
- [HTTPS SSL配置](../ops/https.md)
- [Paypal 如何获取Client Id，Client Secret](./payment.md)
- [AfterShip Apikey申请](../ops/after.md)
- [阿里云 Access Key申请](../ops/aliyun.md)
- [七牛云 Access Key申请](../ops/qiniu.md)

…（完整内容见源文档）


## waimaoya 问答中心-QA


## 知识点导读

### 说明

- [跨境独立站神器 cloudflare](./note.md)
- [跨境saas独立站SEO站内优化](./note.md)


## waimaoya 关于

### 说明

> WaiMaoYa是一套saas商城系统，安装该系统后，您可以使用一套系统搭建N个独立商城。


## WaiMaoYa-5.0新架构

### WaiMaoYa-5.0

waimaoya-5.0版本，进入一个全新的产品，主要体现在如下几个方面

### 全新模版架构

全新架构的模版
- 前台商城全部重写，采用liquid模版（和shopify同样的模版语法）
- 模版支持二次开发（开发过shopify模版的开发者，基本0上手开发waimaoya模版），可以自己开发模版卡片，更改页面内容
- 更快的加载速度，相较于vue模版，由服务端进行渲染模版内容，然后进行html全页缓存，开启全页缓存后，可百毫秒级别响应
- 商品等图片上传的时候记录图片尺寸，懒加载图片（使用图片尺寸将页面内容撑起来），更少的页面加载偏移，进而避免页面加载过程中页面偏移，提升顾客访问体验
- 更多的页面布局，譬如：商品详情页，商品A和商品B可以使用不同的页面布局，进而显示不同的布局内容
- 更多的装修卡片，支持42+装修卡片，让您的网站可以更丰富的展示内容

详细参看：

…（完整内容见源文档）

## 相关功能

- [WaiMaoYa 云图片存储](../plugins/cloudstorage.md) — 阿里云，七牛云等OSS存储图片
- [WaiMaoYa Shopify数据同步](../plugins/shopify.md) — 同步shopify数据到waimaoya，包括订单，产品，用户等数据
- [WaiMaoYa 多语言设置](../system/setting.md) — 设置：基础/支付/税费/物流/权限/缓存等系统配置。
- [WaiMaoYa 菜单导航](../system/shop.md) — 店铺管理：主题装修、菜单导航等。
- [如何安装php扩展-ioncube](../ops/ioncube.md) — 如何安装php扩展安装 - ioncube
- [HTTPS SSL配置](../ops/https.md) — HTTPS SSL配置
- [Paypal 如何获取Client Id，Client Secret](./payment.md) — 系统支持的支付方式：货到付款、PayPal、Stripe、Checkout、AsiaBill、OneRway、Wintopay、支付宝（Alipay）、Payssion、好易联（Easylink）、Oceanpayment（钱海）、Airwallex（空中云汇）、USEEPAY、KOMOJU、连连支付、线下支付、NetNewPower（新动力支付）、博雅支付、锦鲤支付、PayZL
- [AfterShip Apikey申请](../ops/after.md) — aftership Apikey申请
- [阿里云 Access Key申请](../ops/aliyun.md) — 阿里云短信配置
- [七牛云 Access Key申请](../ops/qiniu.md) — 七牛云 Access Key申请
- [跨境独立站神器 cloudflare](./note.md) — 跨境独立站神器 cloudflare

