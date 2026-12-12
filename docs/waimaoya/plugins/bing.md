# Bing 必应（bing）

> 分类：plugin ｜ 关键词：Bing、必应、必应feed、Feed详情、Bing 配置、屏幕录制

> 店铺类型：B2C / B2B ｜ 类型：营销推广 ｜ addons_type=1

## 功能简介

必应feed

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/bing/feed` | Bing |
| `/addons/bing/feed/info` | Feed详情 |
| `/addons/bing/config` | Bing 配置 |
| `/addons/bing/clarity` | 屏幕录制 |

## 操作步骤

### 说明

> Bing 广告

### Bing广告目标

一：B2C店铺类型创建的广告目标

针对B2C独立站的广告目标，进行了Js打点分别为：
- 产品展示 （product）
- 加入购物车 （Add to cart）
- 开始支付 （Begin checkout）
- 结账成功 （Purchase）

二：B2B店铺类型创建的广告目标

针对B2B独立站的广告目标，进行了Js打点分别为：
- 提交潜在的客户表单（Submit lead form）
- 联系Contacts（Contact）

### 创建Bing UET TAG

1.访问 [Microsoft Advertising](https://ads.microsoft.com/) 登录您的广告账户（没有账号自行注册）

2.点击Tools > UET tag

3.点击Create开始创建：Universal Event Tracking (UET) tag

4.输入便于您记忆的名称和描述，点击`Save and next`

5.选择“Install the tag yourself”并点击Next

6.直接点击下一步即可。（系统已经内置好代码，无需您在手动填写）

7.点击完成

8.找到您刚刚创建好的像素，复制Tag ID，到商家端后台进行粘贴使用

9.在商家端后台 > 应用中心 > Bing应用中，填写上您的Tag ID即可

### 创建广告目标

1.在上面我们创建的UET TAG，点击，即可创建广告目标

2.点击create

3.选择website

4.选择目标类别

B2B和b2c是不同的店铺类型，他们的目标也不一样，您需要根据自己的店铺类型创建相应的广告目标

4.1对于B2C店铺类型创建的广告目标
- Purchase
- Add to cart
- Begin checkout

4.2对于B2B店铺类型创建的广告目标
- Submit lead form
- Contact

下面以B2C的Purchase为例子

继续：

到这里就完成了， 点击done按钮即可

5.继续添加其他的广告目标

5.1对于B2C店铺类型创建的广告目标（上面创建的是purchase，您需要将add to cart ， begin checkout也创建广告目标）
- Purchase
- Add to cart
- Begin checkout

5.2对于B2B店铺类型创建的广告目标
- Submit lead form
- Contact

添加完成后即可。

### 再营销

waimaoya已经将商品详情页的商品信息加入打点

### 关于Clarity

详细介绍：
- Microsoft Clarity是由微软在2020年10月推出的一款免费网站分析工具，旨在帮助网站管理员深入理解用户在其网站上的行为。
- 通过提供全面而详细的数据分析，Clarity使网站管理员能够准确了解用户的操作，进而优化用户体验并提高网站转化率。
- 用户会话重放：提供真实用户的会话录像，使管理员可以像观看视频一样了解用户的行为，识别问题和困难，以改善用户体验
- 热力图：通过可视化显示用户在网站上的点击和滚动行为，帮助理解用户的关注点和兴趣区域。
- 点击地图：展示用户在页面上的点击位置，有助于优化页面布局和设计。
- 页面加载速度检测：检测页面加载速度并提供优化建议，以改善用户体验。
- 自定义事件跟踪：允许自定义设置和追踪特定的用户行为，如按钮点击次数或特定页面的访问量。
- 免费且易于使用：Clarity不仅免费，而且安装和使用都非常简单，适用于各种电商商城。
- 与Google Analytics相比，Clarity提供了一种更直观的方式来观察和分析用户的实际操作，尤其是对于那些希望深入理解用户如何与网站互动的人来说，这一点非常宝贵

### 获取追踪js代码

1.访问网址： [https://clarity.microsoft.com](https://clarity.microsoft.com) , 注册账号并登录

2.登录账号后，进入配置页面

3.填写您的独立站网址，提交

点击右侧的 install manually（手动安装 ）

4.复制追踪js代码

5.进入商家端后台，bing必应插件，将js代码复制到 clarity 里面，保存，刷新缓存即可

6.保存后，您需要等待一段时间，才会有数据记录
- 如果您自己访问进行测试，一定要开梯子访问独立站，否则clarity的js无法执行，进而无法收集用户行为数据。
- 境外用户访问，是没问题的，肯定可以收集

### 使用clarity

1.进入clarity

2.历史录像

2.1

2.2

2.3

### 说明

> bing feed部分

类似于：[WaiMaoYa facebook feed](./facebook.md)

功能：
- Bing Advertise(Pixels)配置
- clarity录像回访热图配置


## 常见问题

- 问 [Microsoft Advertising](https://ads.microsoft.com/) 登录您的广告账户（没有账号自行注册）
- 问题和困难，以改善用户体验
- 问量。
- 问网址： [https://clarity.microsoft.com](https://clarity.microsoft.com) , 注册账号并登录
- 问进行测试，一定要开梯子访问独立站，否则clarity的js无法执行，进而无法收集用户行为数据。
- 问，是没问题的，肯定可以收集

## 相关功能

- [WaiMaoYa facebook feed](./facebook.md) — Facebook像素，Facebook Feed

