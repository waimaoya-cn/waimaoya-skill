# Facebook（facebook）

> 分类：plugin ｜ 关键词：Facebook、Facebook像素、Facebook、Feed、 Feed、Feed详情

> 店铺类型：B2C ｜ 类型：营销推广 ｜ addons_type=1

## 功能简介

Facebook像素，Facebook Feed

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/facebook/setting` | Facebook |
| `/addons/facebook/feed` |  Feed |
| `/addons/facebook/feed/info` | Feed详情 |

## 操作步骤

### 说明

> facebook feed

### facebook feed

历史生成的feed列表

在这里查看已经生成的facebook feed

### 创建feed

点击添加feed按钮

- 标题：feed的名称，只是一个名字，在feed列表页面可以看到，该名称只是在这里做标记，并不会出现在feed文件里面
- xml标题：在feed xml文件里面的title，
- xml描述：在feed xml文件里面的 description
- 语言：通过语言字段，获取商品的名称，描述等都是多语言里面编辑的相应的语言title，描述等
- 货币：xml里面商品价格货币
- 默认品牌：默认的品牌，会出现在 `<g:brand>default_brand_name</g:brand>`
- 商品类型：feed中商品的选择，您可以执行所有商品，或者指定的商品专辑，将这些商品的数据加入当前feed里面
- 选择专辑：当商品类型为指定商品专辑的时候有效，您可以选择多个商品专辑
- 保持更新：每天更新一次feed文件。（任务脚本执行）

### 生成feed xml文件

点击生成feed图标按钮，提交后，会生成一个task，等待脚本执行，您可以点击`task页面`链接查看具体的执行。

三：提交Feed

将feed xml的url路径，提交到facebook即可。

### 说明

> facebook像素获取，以及`Facebook Conversion Api` token配置。

### facebook像素

waimaoya对接的facebook像素事件
- ViewContent 对于商品的查看（商品详情页访问）
- AddToCart 将商品加入购物车
- InitiateCheckout 开始订单结账
- AddPaymentInfo 订单结账，填写收货地址，货运方式，支付方式完成，订单创建完成，待支付
- Purchase 订单支付完成

按照下面的步骤，申请到pixel，转化api-AccessToken，转化api-测试事件code
- [facebook 申请pixel](../ops/facebook.md)
- [facebook 设置转化api](../ops/facebook.md)

添加保存即可。

### 说明

> Facebook部分，包含 fecbook像素，以及facebook feed

### facebook像素

facebook像素参看：WaiMaoYa facebook像素

### facebook feed

facebook feed参看：WaiMaoYa facebook feed

### waimaoya Facebook 收集数据

参看：[waimaoya Facebook 收集数据](../misc/other.md)


## 常见问题

- 问）

## 相关功能

- [facebook 申请pixel](../ops/facebook.md) — facebook login获取app id
- [waimaoya Facebook 收集数据](../misc/other.md) — WaiMaoYa URL重定向

