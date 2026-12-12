# payment

> 分类：misc ｜ 关键词：payment、支付配置、支付宝、waimaoya、asiabill、Checkout、货到付款、komoju、lianlianpay、WaiMaoYa支付配置

## 系统支持的支付方式

WaiMaoYa 系统支持以下支付方式：

- 货到付款
- PayPal
- Stripe
- Checkout
- AsiaBill
- OneRway
- Wintopay
- 支付宝（Alipay）
- Payssion
- 好易联（Easylink）
- Oceanpayment（钱海）
- Airwallex（空中云汇）
- USEEPAY
- KOMOJU
- 连连支付
- 线下支付
- NetNewPower（新动力支付）
- 博雅支付
- 锦鲤支付
- PayZL

## 支付配置-airwallex空中云汇

### 说明

> 对接空中云汇支付方式，需要的配置

### 空中云汇，获取client id 和 app key

进入空中云汇后台，生成api key

生成即可，然后填写到waimaoya后台


## 支付配置-支付宝

### 说明

> 支付宝（中国）网络技术有限公司成立于2004年，是国内的第三方支付平台，致力于为企业和个人提供“简单、安全、快速、便捷”的支付解决方案。支付宝公司从2004年建立开始，始终以“信任”作为产品和服务的核心。旗下有“支付宝”与“支付宝钱包”两个独立品牌。自2014年第二季度开始成为当前全球最大的移动支付厂商。

### 支付宝官网

官网：[https://www.alipay.com/](https://www.alipay.com/)


## waimaoya 支付配置-asiabill

### 说明

> Asiabill成立于2015年，总部位于香港科学园。业务包含：国际信用卡收单、海外本地收款。2018年上线Shopify收款业务，正式成为Shopify全球官方合作支付服务商。
> 作为一家专业的跨境收款服务商，Asiabill为客户提供安全、专业、便捷的收款解决方案。自成立以来，与Visa、MasterCard、American Express、JCB、Discover卡组织保持战略关系，与Fiserv、中国银行、工商银行等国内外金融机构保持密切合作。
> 平台支持140多个交易币种和240多种海外本地支付方式，拥有香港MSO牌照， 具有Visa PF、MasterCard PF、American Express PA以及JCB、Discover签约收单机构等资质。
> 详细参看：h

…（完整内容见源文档）

### Asiabill官网

官网地址：[https://www.asiabill.com/about/](https://www.asiabill.com/about/)


## 支付配置-Checkout

### 说明

> Checkout 成立于2012年，总部位于英国伦敦，专注于提供跨境支付解决方案。 Checkout可支持150多种货币，并通过其一体化平台支持所有主流国际卡种以及各国本土市场常用的支付方式。Checkout.com在全球13个办事处拥有超过750名员工。

### 官网

官网：[https://checkout.com/](https://checkout.com/)


## waimaoya 支付配置-货到付款

### 说明

> 货到付款，指的是商城用户，在商城直接下单,不进行在线支付，只留下订单信息，商家和用户联系确认订单后，进行发货，由物流渠道送货的时候收钱，
> 类似于国内的顺丰到付的方式

### 功能介绍

对于一些物流不发达的地区，可以使用货到付款，譬如东南亚，中东等地区，有物流快递运输商进行收款的方式，流程如下：
- 商家在waimaoya后台开启货到付款支付方式
- 客户在商城下单，填写订单信息，提交订单，该过程不需要在线支付
- 商家在后台看到用户的订单后，联系客户,确认订单后，通知物流商发货
- 物流商送货的时候，进行收款，订单完成
- 物流商和商家结算


## 支付配置-komoju

### 关于KOMOJU

KOMOJU，日本支付解决方案，开始主要为便利店提供支付，目前已经拓展为全渠道支付平台，并开始全球布局。

KOMOJU 于 2016 年推出，是日本和韩国首批开通 Steam 的支付平台之一。它也是最早在日本为 Shopify、TikTok 和 BTS 以及全球数千家其他公司启用付款的公司之一。

KOMOJU付款方式

KOMOJU支持日本，韩国，中国，亚太地区和欧洲国家流行的所有主要付款方式。

官网：[https://www.komoju.com/](https://www.komoju.com/)

### WaiMaoYa 配置KOMOJU

一：支付支持

waimaoya对接komoju支付，支持站内信用卡，以及国家本地电子钱包支付

1.站内信用卡

komoju的站内信用卡，只支持JPY货币，其他的货币不支持。因此当订单货币是JPY的时候，waimaoya前台商城订单结账页，支付方式列表部分，将显示
站内信用卡支付，如果订单货币不是JPY，则不显示站内信用卡

2.国家本地电子钱包

目前支持：
- Konbini
- Bank Transfer
- PayPay
- au PAY
- LINE Pay
- Merpay
- Paidy
- Rakuten Pay
- Alipay
- Wechatpay

二：配置

1.得到komoju的 `public key` 和 `secret key`

2.添加webhook

创建webhook

…（完整内容见源文档）


## 支付配置-lianlianpay

### lianlianpay支付

1.进入支付列表页面，找到lianlianpay，点击管理按钮

2.进入lianlianpay配置页面

该页面需要您填写lianlianpay的key信息，您需要先进行开通

3.lianlianpay开户后，您需要登录lianlianpay的管理后台，获取公钥和私钥信息，详细参看：
https://doc.lianlianpay.com/pay-guide/flow-step/lianlian-key-config

最终得到`RSA加密私钥`和`lianlianpay公钥`，需要注意的是这里是 `lianlianpay公钥`

4.回到waimaoya系统，lianlianpay配置页面

配置：
- 开启状态：开启
- 自动同步运单号：开启
- 支付环境：正式环境
- 站内信用卡-商户ID：这个是lianlianpay给予的

…（完整内容见源文档）


## WaiMaoYa支付配置-netnewpower

### 关于Netnewpower（新动力）收款收单系统

Netnewpower（新动力）收款收单系统是一套在线支付收款收单管理系统，可以同时管理100+收款支付方式与通道，覆盖PAYPAL、Stripe、Square、VNPay、Airwallex、Authorize.NET等几乎所有主流收款渠道。不管你的客户身在世界哪个角落，都能顺利支付到位。
- 多账户灵活切换，规避风险封控
- 系统介绍:[Netnewpower（新动力）收款收单系统](https://www.netnewpower.info/NoticeView.aspx?PKID=d52d3933b5b84c0fa241516866e84607)

跨境电商卖家常遇到PAYPAL、Stripe等账户收款上限、关联风险或者突然封控的麻烦。Netnewpower支持多账户智能管理：
- 可以设置多个收款账户，支持随机、顺序、轮询等切换模式；

…（完整内容见源文档）

### WaiMaoYa配置Netnewpower

进行配置之前，您需要先到netnewpower那边进行网站的添加，将您的网站的域名添加到netnewpower，否则将无法进行支付
- 另外，netnewpower可以设置支付拦截，您需要保证您的测试订单不要被拦截，否则将无法发起支付（或者您测试的时候，先关闭风控拦截）

1.进入商家端后台，点击插件

2.进入插件，开启配置

3.进入支付配置

您可以点击多次按钮`添加收款方式`，添加多种收款方式

4.收款方式配置

示例图：站内信用卡

说明：
- 状态：开启代表该配置生效
- 支付名称：在前台商城，订单结账页面，支付方式部分，显示的支付名称，该字段支持多语言，您可以点击多语言翻译按钮，添加其他语言的值
- 支付简码：该收款方式的唯一编码，字段内容为字母数字下划线组成，您自行填写值即可（必须保证多个收款方式的支付简码不要相同）

…（完整内容见源文档）


## waimaoya 支付配置-OnerWay

### 说明

> OnerWay (Pacypay是以前的名称) 是一家致力为全球商户提供跨境支付综合解决方案的创新型金融科技企业。总部位于上海，同时在伦敦、香港、新加坡、洛杉矶成立分子公司。作为行业领先的跨境支付企业，ONERWAY 始终坚持以技术产品为核心，建立与全球各地信用卡及本地支付网络联通的现代化支付架构，赋能全球商户业务增长。未来，ONERWAY 将继续深耕跨境支付领域，旨在为全球商户提供更具创新、高效、个性的一站式支付解决方案。
> 详细参看：https://www.onerway.com/about/introduce

### OnerWay官网

官网：[https://www.onerway.com](https://www.onerway.com)


## 支付配置-PayDollar

### 说明

> 传款易(英文: PayDollar)是一领先、综合的网络支付及交易管理系统，隶属于联款通有限公司。拥有10余年的电子支付运营和风控经验，旨在为全球银行、支付服务公司、企业、慈善团体及公共机构等提供多元化的网上支付及移动支付服务。支持多国货币和语言、多种卡种、多种付款模式(如电话交易, 传真交易及邮购订购) 及多渠道的支付方式。自2006年起已达到国际信用卡组织支付产业数据安全标准(PCIDSS)，作为Visa、万事达、美国运通及JCB的国际3D-Secure保安产品供货商，为商户提供更佳、更完整的安全支付系统。风控体系中设有免费的3-D安全验证，先进的防欺诈工具(PayAlert) 及相应的内部管理，为网络交易带来更多安全保障，从而降低交易风险。

### PayDollar官网

官网：[https://www.paydollar.com/](https://www.paydollar.com/)


## Paypal 如何获取Client Id，Client Secret

### 说明

> 如何在paypal中，获取Client Id，Client Secret

### paypal开发者中心，获取Client Id，Client Secret

1.登录到 paypal开发者中心

网址：[https://developer.paypal.com/developer/](https://developer.paypal.com/developer/)
,点击右上角登录按钮登录

2.create app

3.创建app

5.点击刚创建的应用进入应用详情页, 获取client id和 client secret

将创建好的 client id和 client secret ，填写到waimaoya paypal设置中即可。


## waimaoya 支付配置-paypal

### 说明

> PayPal 于1998年12月由Peter Thiel及Max Levchin建立，
> 是一个总部在美国加利福尼亚州圣荷塞市的在线支付服务商。秉持着“普惠金融服务大众”的企业理念，
> 致力于提供普惠金融服务、通过技术创新与战略合作相结合，资金管理和移动创造更好的方式，
> 转账、付款或收款提供灵活选择，帮助个人及企业参与全球经济并获得成功。

### PayPal 官网

官网地址：[https://www.paypal.com/](https://www.paypal.com/)


## 支付配置-payssion

### 说明

> payssion支付配置

### 获取payssion api key 和secret key

1.登录payssion的官网后台管理

填写信息

- App Url：`https://your-store.example`
- Notify Url：`https://your-store.example/api/notify/payssion`
- Return URL：`https://your-store.example/checkout/payssion`

将`https://your-store.example`替换成您自己的域名

保存后，即可看到
- Api Key
- Secret Key


## waimaoya 支付配置-PingPong

### 说明

> PingPong是中国跨境行业的创新推动者，PingPong的出现，改变了跨境收款的格局和运行方式。
> 自成立以来，PingPong发展迅速，已获得多家全球顶尖机构融资。
> 跨境支付行业的法律和监管环境比较复杂，需要做大量专业严谨的风控以及合规工作。
> PingPong是中国跨境电商综合试验区（杭州）、上海跨境电商公共服务平台的战略合作伙伴，
> 也是率先在欧美主流国家获得监管准入的机构。
> 基于双边合规和广发证券的顶尖全球金融优势，PingPong正在开创行业的新篇章。详细参看：https://www.pingpongx.com/zh/about

### PingPong官网

官网：[https://www.pingpongx.com/](https://www.pingpongx.com/)


## waimaoya 如何配置stripe

### 说明

> Stripe是由20多岁的两兄弟Patrick Collison和John Collison创办的Stripe为公司提供网上支付的解决方案。Stripe向服务的公司收取每笔交易的2.9%加上30美分的手续费。

stripe的站内支付（非跳转）是最强的，在站内支付模式下，支持信用卡`站内支付`，以及很多国家的本地支付`站内支付`，无缝对接，譬如：国内的支付宝，微信都可以的，

### stripe配置

1.登录stripe官网 获取public key 和secret key

注意，线上环境，请使用线上环境的key，上面的截图是开发环境的key

!!!!**注意：** 您的站点必须是`https`，否则下面的保存将失败

2.进入商家端后台

2.1进入商家端后台，设置--> 支付设置 ，进入`支付设置`

点击 stripe 右侧的`管理`按钮, 进入配置

这里填写stripe的 public key 和secret key

2.2填写内容说明
- Stripe状态：是否开启stripe，开启后，在订单结账页面，将会显示stripe支付方式
- 自动退款状态：已支付订单（用户已支付的订单），在商家端后台，进行订单取消操作，或者售后退款等流程操作，是否自动退款？ 开启后，将会自动退款。

…（完整内容见源文档）


## 支付配置-useepay

### 配置

1.登录您的账户，进入useepay的控制台

2.点击添加按钮，进行添加

3.添加完成后需要useepay那边进行审核，审核通过后继续操作

需要注意，域名必须是您的独立站的域名，必须一致才行

4.点击详情

5.查看商户号和MD5私钥

**!!!!注意：您需要将您服务器的IP，加入useepay的IP白名单，否则无法支付，如果您使用代理，那么需要给与代理的IP（因此你的代理IP必须稳定才行，不要变来变去，否则会出问题，如果不使用代理则忽略）
，如果您的服务器支持多IP，那么您店铺绑定的多个IP，需要都添加到useepay的IP白名单（您可以将服务器支持的所有IP都给useepay，全部加入白名单）**

**!!!!注意：您需要将您服务器的IP，加入useepay的IP白名单，否则无法支付，如果您使用代理，那么需要给与代理的IP（因此你的代理IP必须稳定才行，不要变来变去，否则会出问题，如果不使用代理则忽略）

…（完整内容见源文档）

### 常见问题

1.配置完成后，无法支付

答：useepay，需要将您的服务器IP加入白名单，您可以将您的服务器IP发给useepay，让其加入白名单

2.服务器迁移后无法支付

答：服务器迁移后，IP发送了改变，您需要将新的服务器的IP，发送给给useepay

3.服务器还是无法支付

答：因为useepay有白名单机制
- 如果您使用了代理，您需要将代理的IP发送给useepay（代理IP必须稳定，否则一直变动肯定有问题），或者直接关掉代理
- 如果您服务器支持多IP，那么您将您的服务器的所有IP，都到useepay加入白名单


## waimaoya 支付配置-wintopay

### 说明

> Wintopay位于成立于2013年的上海浦东金桥自由贸易区，在香港设有分公司。它是一家支付技术服务提供商，拥有香港MSO许可证，许可证号为19-08-02880，专门从事国际信用卡支付网关服务，
> 并提供全球一站式跨境支付/收款解决方案。详细参看：https://www.wintopay.com/about_us

### WinToPay官网

官网：[https://www.wintopay.com](https://www.wintopay.com)


## WaiMaoYa 支付

### 说明

> waimaoya的各个支付方式的配置

### 支付列表

支持的支付方式：
- 支付配置-货到付款
- 支付配置-PayPal
- 支付配置-Stripe
- 支付配置-Asiabill
- 支付配置-PingPong
- 支付配置-OnerWay
- 支付配置-WinToPay
- 支付配置-PayDollar

…（完整内容见源文档）


## New Paypal开通高级功能

### New Paypal开通高级功能

对于paypal标准支付和快捷支付，paypal企业账号是默认就可以用的

而对于信用卡，google pay，apple pay，需要申请开通

第1步：

第2步：

第3步：

第4步：

申请通过后才可以使用paypal站内信用卡，google pay，apple pay。


## Google pay快捷支付-最丝滑的支付方式

### Google pay快捷支付-最丝滑的支付方式

apple pay和google pay使用起来差不多，区别在于设备，下面通过截图的方式演示一下使用google pay，展示最为丝滑的支付方式

在chrome pc和 手机下，都可以使用google pay。

1.在商品详情页，点击google pay按钮

2.点击后，弹窗，在弹窗里面，顾客选择支付卡，选择收货地址（顾客在google pay里面保存过的收货地址）
- 第1个部分是选择支付卡
- 第2个部分，是选择顾客的收货方式（如果顾客以前使用过google pay购买商品，那么可以直接使用之前的收货地址）

3.选择收获地址后，会自动更新货运方式，顾客选择货运方式后，点击付款按钮，即可完成订单的支付
- 收货地址填写后，会通过api获取独立站的货运方式，在弹窗中显示，顾客可以点击进入，切换不同的货运方式

…（完整内容见源文档）


## Google pay和Apple pay收货地址问题

### Google pay和Apple pay收货地址问题

一：货运方式-国家支持问题

waimaoya跨境独立站，您设置了shipping method（货运方式），只支持部分国家，譬如：只支持美国和加拿大，
对于顾客的google pay默认地址是澳大利亚，就会无法匹配shipping method，进而导致返回的收货地址为空，针对这种情况，我们进行了特殊处理，返回文字进行提示（支持多语言）

系统会返回：无运费选项，在google pay的弹窗中进行如下的提示：

在apple pay下进行如下提示

在这种情况下，google pay和apple pay仍然会显示支付，一般而言，用户看到提示应该不会继续进行支付操作
- 如果用户仍然点击支付按钮，提交后，等待几秒后，会支付失败，出现报错信息进行提示
- 因此，通过该逻辑从提示信息，以及功能逻辑上，是没有问题的

…（完整内容见源文档）


## WaiMaoYa New Paypal新模式支付

### 说明

> 基于paypal v2 api开发的paypal

### WaiMaoYa New Paypal支付

1.vue模版目前对接的是paypal v1 api，liquid对接的是paypal v2 api

！！！！因此只有liquid模版，才可以使用New paypal支付（paypal v2 api）

！！！！因此只有liquid模版，才可以使用New paypal支付（paypal v2 api）

！！！！因此只有liquid模版，才可以使用New paypal支付（paypal v2 api）

2.paypal支付新特性：
- paypal标准支付
- paypal快捷支付
- 站内信用卡支付
- apple pay标准支付
- apple pay快捷支付
- google pay标准支付
- apple pay快捷支付

3.结账类型：
- 标准支付：指的是标准的订单结账流程，商品先生成订单，然后填写收货地址，选择配送方式，选择支付方式，然后发起支付的流程

…（完整内容见源文档）

