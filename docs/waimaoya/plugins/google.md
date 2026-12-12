# Google（google）

> 分类：plugin ｜ 关键词：Google、Analysis、Merchant、Center等对接、 Advertise、 Feed、Feed详情

> 店铺类型：B2C / B2B ｜ 类型：营销推广 ｜ addons_type=1

## 功能简介

Google Analysis，Google Advertise,Google Merchant Center等对接

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/google/analysis` | Analysis |
| `/addons/google/advertise` |  Advertise |
| `/addons/google/feed` |  Feed |
| `/addons/google/feed/info` | Feed详情 |

## 操作步骤

### 说明

> 对于跨境B2B，打google广告，对应的转化为客户询盘，也就是说，当客户询盘，发送contacts，点击联系人等都视为转化目标，因此B2B的转化目标的设置和B2C的是不同的

### 转化目标

B2B以下面方式，进行转化追踪。

1.联系人（`person`）
- 侧栏的whatapp等点击
- footer部分的邮件点击
- footer部分的电话点击

2.提交潜在客户表单（`inquiry`）
- contacts
- 单商品询价
- 多商品询价

### Google Advertise 转化衡量

1.您需要登录您的google ads账号，进入

点击工具和设置，然后点击  转化，如上图

2.页面刷新后，点击新建转化操作

3.点击网站

4.输入网址并扫描

5.扫描后，拖到页面底部，点击  手动添加转化操作

6.填写信息

完成所有设置如下：
- 目标和行动优化：选择转化。例如，购买。
- 转换名称。
- 价值：每次转化使用不同的价值。
- 计数：此选项允许记录重复该操作两次的转化。
- 点击转化窗口：选择允许 Google 在访客点击广告后记录转化的最长时间，例如某些人点击广告，20 天后将转化。
- 参与观看转化时间范围：选择允许 Google 在访客观看至少 10 秒的可跳过插播广告或观看整个可跳过插播广告（如果短于 10 秒）后记录转化的最长时间秒。
- 浏览型转化窗口：选择允许 Google 识别观众与广告互动的最长时间。
- 归因模型：为您的广告选择搜索和购物网络转化的归因类型。

对于跨境B2B，需要添加2种转化即可
- 提交潜在客户表单
- 联系人

6.1创建转化目标：提交潜在客户表单

点击完成按钮

6.2创建转化目标：联系人

点击完成按钮

7.创建完了转化目标：`联系人`和 `提交潜在客户表单`

你可以点击保存并继续按钮

8.点击查看事件代码段

您需要将每个目标逐次点击，将配置值复制出来，并对应好目标（可以找个文本保存起来）

譬如：

```
1.提交潜在客户表单
AW-1019036495 / Yjp2CMGtlYEYEM-G9eUD

2.联系人
AW-1019036495/zSIOCKWvlYEYEM-G9eUD

```

点击完成按钮即可

9.waimaoya后台配置

依次对应好，填写

譬如，第8步骤得到的key：
- `AW-1019036495` 就是 `Conversion ID`
- `Yjp2CMGtlYEYEM-G9eUD` 就是`Conversion label`

将其对应填写上去即可

注意：
- 1.一定要对应好值
- 2.每个目标新建一个即可，不需要新建多个。(一共2个，`联系人`和 `提交潜在客户表单`各创建一个即可)

### google转化，联系人细分

1.waimaoya-4.14.0版本后，对联系人进行了细分，加入了:
- 1.联系人-手机号
- 2.联系人-email
- 3.联系人-whatsapp

2.您可以在google advertise设置多个转化，

3.B2B店铺，google插件，advertise部分，创建多个联系人转化目标

4.逻辑场景例举：

4.1场景一：当您同时设置了`联系人`和`联系人-email`， 那么：
- 顾客点击前台商城的email，那么将走`联系人-email`的逻辑
- 用户点击skype将走`联系人`的逻辑。

4.2场景二：当您同时只设置`联系人`，没有设置`联系人-email`
- 那么顾客点击商城的email，将走`联系人`的逻辑

### 说明

> google ads广告，在订单支付成功页面，需要加入一些订单信息，譬如用户的email，phone，名字，地址等信息，google通过收集更多的信息，可以更有利于优化广告

### 关于：Google Ads网页增强型转化

参看网址：https://support.google.com/google-ads/answer/12785474

WaiMaoYa已经进行了集成，您如果做google ads广告，只需要按照下面的步骤，到google ads管理界面部分进行配置即可

### 配置：Google Ads网页增强型转化

1.打开Google Ads账户，点击“工具与设置” – “转化” –已创建的购买转化跟踪（转化来源是网站）

2.找到以及创建的购买转化

3.点击“增强型转化”，在展开的对话框中，勾选“启用增强型转化”

然后选择`Google代码`,点击代码详情

4.等待几秒后，在弹框中进行如下的勾选操作

5.填写信息

5.1将左侧的下拉条，全部选择：`全局Javascript变量`

5.2右侧的输入框填写值

电子邮件(Email): `enhanced_conversion_data.email`

电话号码(Phone)： `enhanced_conversion_data.phone_number`

名字(First name)： `enhanced_conversion_data.first_name`

姓氏(Last name)： `enhanced_conversion_data.last_name`

街道地址(Street address)：`enhanced_conversion_data.home_address.street`

城市(City)：`enhanced_conversion_data.home_address.city`

省级行政区或区域(State)：`enhanced_conversion_data.home_address.region`

国家/地区(Country)：`enhanced_conversion_data.home_address.country`

邮政编码(Postal code)：`enhanced_conversion_data.home_address.postal_code`

填写后如图：

点击保存按钮即可

6.信息保存后，可能需要2-4天后，google ads才能看到效果。请耐心等待几天。

### 说明

> google advertise的配置

### 中文文档

详细步骤，！！！！！----> 强烈建议参看中文文档，地址：[Google Advertise 转化衡量](../ops/google.md)

下面是英文文档，!!!!!不建议看这个，此处进行了保留，建议产生看上面的中文文档。

### 英文文档

When using Google Ads, you may want to see detailed analysis of your ads to see if visitors from the ad took any certain action or purchased anything. With ShopBase, you can track your customers' buying behavior using **Conversion ID** and **Conversion Label**. The setup instructions below will work best with Purchase tracking.

### A. Create conversion ID and conversion label from Google Ads

You need a Google Ads account to use this tracking feature. If you don't already have one, please visit
[this link to sign up with Google Ads.](https://ads.google.com/home/)

1.From Google Ads admin site, click Tools and Settings on the task bar. Then, click Measurement > Conversions.

2.Click + Conversion to add a new conversion.

3.Choose the Website conversion.

4.Finish all the settings as below:

- **Goal and action optimization**: Choose the conversion. For example, Purchase.
- **Conversion name**.
- **Value**: Use different values for each conversion.
- **Count**: This option allows to record conversions that repeat the action twice.
- **Click-through conversion window**: Choose the maximum period of time that allows Google to record a conversion after a guest clicks on the ads, for example some people click on the ad, 20 days later it will be converted.
- **Engaged-view conversion window**: Choose the maximum period of time that allows Google to record a conversion after a guest watches at least 10 seconds of a skippable in-stream ad, or watches the entire skippable in-stream ad if it is shorter than 10 seconds.
- **View-through conversion window**: Choose the maximum period of time that allows Google to recognize viewers' interactions with the ad.
- **Attribution model**: Choose the attribution type for Search and Shopping Network conversions for your ad.

Click **Create and continue.**

5.Choose **Tag setup: Install the tag yourself.**

Choose **Global site tag: The global site tag isn't installed on all your HTML pages**

…（完整内容见源文档）

### B.在waimaoya添加配置

waimaoya提供了3种目标：
- purchase
- checkout
- cart

将上面步骤获取的`Conversion ID`和 `Conversion Label`填写进去，然后选择goal目标即可。

### 说明

> Google Analysis衡量id的配置

### 功能介绍

waimaoya对接了GA，还对接了高级电商商务部分，可以追踪产品浏览，加入购物车，下单等数据
，商城数据追踪更为丰富。

### Google Analysis衡量id

您需要先注册一个google analysis账号：[https://analytics.google.com/](https://analytics.google.com/)

有了账号后，登录，然后参看下面的文档，进行操作设置即可

如何获取Google Analysis衡量id？ 参看文档：[Google Analysis](../ops/google.md)

### google feed

您可以根据需要,添加相应的feed。每一个feed，有相应的地址。

### Google Merchant Center 备注：

一：GMC开通

1.在google merchant center开通账号

二：生成Feed

1.在点击菜单`google feed` 页面，点击 `添加feed` 按钮

- 标题：feed的名称，只是一个名字，在google feed列表页面可以看到，该名称只是在这里做标记，并不会出现在feed文件里面
- xml标题：在feed xml文件里面的title，譬如下面的 `<title>feed_title</title>`
- xml描述：在feed xml文件里面的 description，譬如下面的 `<description>feed_description</description>`
- 国家: xml里面shipping里面的国家，譬如下面的 `<g:country>US</g:country>`
- 语言：通过语言字段，获取商品的名称，描述等都是多语言里面编辑的相应的语言title，描述等
- 货币：xml里面商品价格货币
- 默认品牌：默认的品牌，会出现在 `<g:brand>default_brand_name</g:brand>`
- 商品类型：feed中商品的选择，您可以执行所有商品，或者指定的商品专辑，将这些商品的数据加入当前feed里面
- 选择专辑：当商品类型为指定商品专辑的时候有效，您可以选择多个商品专辑
- 保持更新：每天更新一次feed文件。（任务脚本执行）

2.下面是一个feed的例子

```xml
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
    <channel>
        <title>feed_title</title>
        <link>https://your-store.example</link>
        <description>feed_description</description>
        <item>
            <g:id>425</g:id>
            <g:title>创建一个单规格商品</g:title>
            <g:link>https://your-store.example/cn/c8auudqh1f?currency_code=USD</g:link>
            <g:image_link>https://your-store.example/media/product/15/image/2022/07/13/e0baaa95d9fcda26d08b24735e0838f0.png</g:image_link>
            <g:condition>new</g:condition>
            <g:availability>in stock</g:availability>
            <g:price>200.00 EUR</g:price>
            <g:sale_price>100.00 EUR</g:sale_price>
            <g:brand>default_brand_name</g:brand>
            <g:gtin>条形码</g:gtin>
            <g:item_group_id>34</g:item_group_id>
            <g:description><p>这是富文本</p></g:description>

…（完整内容见源文档）

### 说明

> google 插件,包括google analysis，google advertise，google merchant center（GMC Feed）等

### google analysis

waimaoya对接了GA，还对接了高级电商商务部分，可以追踪产品浏览，加入购物车，下单等数据

具体配置参看：Google Analysis配置

**！！！！注意：GA是必配的，否则下面的google ads将无法使用！！！！！**

### google 收集数据&&收集方式

waimaoya对GA的高级电子商务功能进行了js打点，您只需要将GA的衡量id填写到waimaoya系统即可（上面的Google Analysis配置文档），
js打点由waimaoya完成，您不需要做额外的事情，

waimaoya传递给GA的js打点数据，详细参看： [waimaoya GA 收集数据&&收集方式](../misc/faq.md)

### google advertise

对于google ads， B2B和B2C店铺，对于的配置是不一样的，因为他们的广告转化目标是不一样的
- 对于B2C店铺，具体配置参看：[Google Advertise 转化衡量](../ops/google.md)
- 对于B2B店铺，具体参看：B2B Google Advertise配置

**！！！！注意：配置Google ads之前，必须配置GA(google analysis)，否则 google advertise将无法使用！！！！！**

**！！！！注意：配置Google ads之前，必须配置GA(google analysis)，否则 google advertise将无法使用！！！！！**

**！！！！注意：配置Google ads之前，必须配置GA(google analysis)，否则 google advertise将无法使用！！！！！**

### Google Ads增强型转化

详细参看：Google Ads增强型转化

### google feed

GMC feed文件，详细参看： Google Merchant Center Feed

[waimaoya 如何自定义google feed的标题和描述](../misc/faq.md)


## 常见问题

- 注意：
- 注意：GA是必配的，否则下面的google ads将无法使用！！！！！**
- 注意：配置Google ads之前，必须配置GA(google analysis)，否则 google advertise将无法使用！！！！！**

## 相关功能

- [Google Advertise 转化衡量](../ops/google.md) — Google Advertise 转化衡量
- [waimaoya GA 收集数据&&收集方式](../misc/faq.md) — waimaoya如何设置logo，以及背景图

