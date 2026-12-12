# Pinterest（pinterest）

> 分类：plugin ｜ 关键词：Pinterest、feed、Rss Feed、Feed详情、目录 Feed、Pinterest 配置

> 店铺类型：B2C ｜ 类型：营销推广 ｜ addons_type=1

## 功能简介

Pinterest feed

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/pinterest/rss-feed` | Rss Feed |
| `/addons/pinterest/rss-feed/info` | Feed详情 |
| `/addons/pinterest/feed` | 目录 Feed |
| `/addons/pinterest/feed/info` | Feed详情 |
| `/addons/pinterest/config` | Pinterest 配置 |

## 操作步骤

### 说明

> pinterest ads的配置

### Pinterest广告目标

pinterest广告，目前只支持B2C类型的店铺，不支持B2B类型的店铺（很少有B2B的店铺去pinterest平台打广告）

针对B2C独立站的广告目标，进行了Js打点分别为：
- 产品详情页面（PageVisit）
- 加入购物车事件（AddToCart）
- 订单支付成功页面（Checkout）

### 获取 Pinterest Tag Id

1.访问登录地址：[https://www.pinterest.com/business/login](https://www.pinterest.com/business/login)

注册登录您的pinterest账号

2.登录进入后，点击菜单  `ads` --> `conversions`

3.页面刷新后，点击左侧的`tag manager`菜单，然后点击按钮 `Install the Pinterest tag`

4.填写您的网址，然后点击`check`按钮

5.通过后，点击右下角的`Skip`按钮

6.进入后，可以看到js代码，您需要将Tag Id（字符串编码）保存下来（如下图），feciy的商家端后台配置需要用到

点击continue按钮

7.继续点击continue按钮

8.点击 Done按钮即可

到这里就完成了，在第6步骤，拿到了 Pinterest Tag Id。

### 商家端后台配置

商家端后他， 应用管理，进入Bing应用，配置部分，将上面获取的 Pinterest Tag Id 填写保存即可

### 说明

> pinterest feed部分

类似于：[WaiMaoYa facebook feed](./facebook.md)


## 常见问题

- 问登录地址：[https://www.pinterest.com/business/login](https://www.pinterest.com/business/login)

## 相关功能

- [WaiMaoYa facebook feed](./facebook.md) — Facebook像素，Facebook Feed

