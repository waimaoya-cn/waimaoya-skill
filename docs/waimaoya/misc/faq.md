# faq

> 分类：misc ｜ 关键词：faq、以及背景图、并设置域名以及独立IP、waimaoya、如何设置csv文件编码、如何删除订单、邮件无法发送、如何自定义google、feed的标题和描述、WaiMaoYa

## waimaoya如何设置logo，以及背景图

### 说明

> 如何设置前台，商家端后台的logo和背景图

### 服务端后台

服务端后台是总后台，更改的是系统的默认logo，您可以登录服务端总后台，访问菜单：`系统管理` --> `基础设置`,在该页面你可以设置
- 商家端后台的logo，以及商家端后台登录账号页面的背景图，该logo将作为商家端后台的默认logo，如果不设置，默认将显示waimaoya的logo
- 商家端后台，B2C店铺的主题色，B2B店铺的主题色
- 服务端后台的logo，以及服务端后台登录账号页面的背景图


## waimaoya如何添加一个店铺，并设置域名以及独立IP

### 说明

> 在waimaoya中创建一个店铺，绑定插件，设置独立域名，开启ssl（https），设置独立IP

### 创建店铺

进入服务端后台，店铺管理，点击创建店铺按钮，进行创建店铺

创建店铺完成后，在店铺列表，找到刚创建的店铺，点击右侧的`详情`, 然后点击应用授权tab，即可在这里对店铺绑定应用（点击右边的`授权应用`按钮, 为店铺添加应用）


## waimaoya 如何设置csv文件编码

### 说明

> 对于csv表格，有时候填写中文字符，或者其他的语言字符，会改变csv表格的编码，如果表格的编码不是UTF-8，将会导致无法导入的问题

### 更改csv表格的编码

1.首先，我们需要下载安装一个pc软件， Notepad++

下载地址：https://notepad-plus-plus.org/downloads/

2.使用notepad,打开csv表格（鼠标右键，打开方式，找到notepad，打开）

csv文件和excel最大的不同之处在于，csv表格本质是文本存储，因此可以用文本编辑器打开，但是excel是二进制文件。

csv打开后，不要用notepad做任何编辑，编辑还是用wps，office等办公软件打开编辑，这里只做文件编码更改

3.查看文件编码，更改编码

右下角查看文件编码。

通过上面截图可以看到文件编码是GB2312,因此我们需要更改为UTF-8

通过点击菜单  编码  -> 转为 UTF-8编码，更改文件编码

更改后，

…（完整内容见源文档）


## waimaoya 如何使用openoffice编辑csv

### 为什么要用openoffice编辑csv文件

对于office，wps等办公软件, 会将UTF-8格式的csv文件，转换成GB2312，因此，建议您使用openoffice，该软件可以使用UTF-8格式编辑csv

### 如何使用openoffice

1.openoffice：[openOffice下载地址](https://www.openoffice.org/download/index.html)

2.下载后进行安装，打开openOffice
- 先打开openOffice，在打开文件
- 也可以在csv文件上面，右键，打开方式，找到openOffice

3.按照下面的方式，设置选项，然后打开文件

4.进行编辑csv内容

5.保存


## waimaoya 如何删除订单

### waimaoya 如何删除订单

对于订单部分，按照常规，是不可以删除的，但是某些特殊的情况下，会有订单删除这个需求，因此，加入了这个功能

1.使用条件：
- 1.必须使用超级账户，进入商家端后台，注意，必须是超级账户（waimaoya系统安装后，进入服务端总后台的账号，就是超级账户）
- 2.需要在url上面，加上url参数：`?order_delete=true`

2.url说明

譬如：url
- 待处理订单url为：https://your-store.example/manager/order/dealing/list
- 未完成订单url为：https://your-store.example/manager/order/undealt/list

加上url参数后的格式为：
- 待处理订单url为：https://your-store.example/manager/order/dealing/list?order_delete=true

…（完整内容见源文档）


## waimaoya 邮件无法发送

### 说明

> 配置好了SMTP，但是无法发送邮件的问题排查

### 邮件无法发送问题排查

1.进入服务端后台，检查队列是否正常运营

2.检查您的smtp信息是否填写正确

3.检查您的收件邮箱，是否邮件进了垃圾箱


## waimaoya 如何自定义google feed的标题和描述

### 说明

> 商品生成feed文件，对于某些数据，希望只显示在feed的title和描述中，但是不显示在前台商城，商品详情页

### 自定义google feed详细步骤

1.商品编辑，填写自定义feed

点击按钮后，右侧弹出抽屉中，进行商品自定义feed的编辑

编辑完成后保存

2.多语言编辑（进入多语言插件）

如果您开启了多语言，那么需要将商品进行重新翻译。您可以通过批量任务翻译，也可以进入多语言插件，单独翻译

3.生成Google feed（进入google插件）

生成新feed即可。


## WaiMaoYa 系统图片无法上传的问题

### WaiMaoYa 系统图片无法上传的问题

一：问题描述

在商家端后台，进行如下操作：
- 1.商品编辑，无法上传图片
- 2.商品csv表格导入，商品数据导入了，但是图片无法导入

二：问题检查：

1.检查存储
- 您可以在商家端后台，商品管理，商品图片部分，进行图片的上传，找一个png或者jpg图片进行上传，如果无法上传，则基本是您的存储配置有问题

2.商品图片大小受限制，图片格式不支持

前往服务端后台
- 进行附件大小的设置（1024Kb = 1Mb）
- 进行图片格式的勾选

因此：
- 如果您上传的图片大小，比这里设置的值还要大，那么将无法上传
- 如果您上传的图片的格式不支持，那么也将无法上传

3.图片格式问题

虽然有的图片文件的后缀是png，jpg，但是图片文件本质是avif等其他的图片格式（因为文件后缀是可以改动的）这种情况下也就导致无法上传

…（完整内容见源文档）


## waimaoya 商品详情页variant参数

### 说明

> 在前台商城，商品详情页，进入后会自动加上variant参数，对该部分的说明

### 商品详情页variant参数

variant参数，指的是，访问商品详情页url，页面加载后，将会给url加上一个url get 参数:`?variant=17`

譬如：访问url：`https://your-store.example/products/long-sleeve-maxi-dress`，页面加载后，url将变为：`https://your-store.example/products/long-sleeve-maxi-dress?variant=17`

很多客户对这个迷惑，总认为对seo有影响，这里先说结论：没有任何影响

**详细分析**

一：商品列表

1.在商品专辑页面，商品列表，鼠标放到商品图片，或者商品标题，上面，可以看到商品的url，是没有variant参数的
- 对于首页的商品列表，搜索页面的商品列表，商品的url都是没有variant参数的

…（完整内容见源文档）


## 关于waimaoya产品

### 说明

> waimaoya的收费模式详细

### 收费模式

一：关于系统和插件

waimaoya系统和插件，购买后都是终身授权的，没有月费，年费这些收费，也就是相当于一锤子买卖

二：技术服务费

技术服务费，包含系统宕机处理，waimaoya系统的功能升级等，首年免费，次年需要续费1200

不续服务费，不影响您的系统的运行，只是系统将无法进行升级，无技术支持


## 如何防止店铺被关联？

### 说明

> 什么是店铺关联，以及如何防止店铺被关联

### 什么是店铺关联？

当您将多个站点，部署在一个服务器上面，无论是使用magento，opencart，还是waimaoya，虽然每个站点一个域名，但是他们的IP是相同的，
这表明您的多个站点是同一个人创建的，当您的网站A的paypal违规，将对应的paypal A账户冻结，由于网站B和网站A的IP相同，可能在paypal A账户冻结的同时
paypal B账户也会被冻结，这就是俗称的：店铺关联。


## waimaoya 订单统计数据不准确

### 说明

> waimaoya 数据统计部分，数据不正常的问题排查

### 订单数据统计不准确

1.商家端后台数据统计

2.如果数据不正常，一般是时区设置造成的，也就是网站的时区和服务器的时区不一致

2.1进入商家端后台查看时区

2.2打开宝塔，查看服务器设置的时间

首先查看，您的宝塔面板是否安装了linux工具箱

如果没有请安装，安装完成后点击设置

在这里设置您的服务器的时区

宝塔面板里面设置的时区，需要和waimaoya商家端后台设置的时区保持一致。


## waimaoya GA 收集数据&&收集方式

### 说明

> 对于google analysis和waimaoya对接，收集的那些数据，以及收集的方式保证数据的健全

### google analysis收集数据的范围

收集的数据内容如下：

一.衡量商品获得的展示情况

详细参看GA文档：https://developers.google.com/analytics/devguides/collection/gtagjs/enhanced-ecommerce#measure_product_impressions

1.页面：
- 首页商品列表(首页的装修卡片，如果存在商品列表的情况)
- 分类页商品列表
- 搜索页商品页面
- 商品详情页的推荐商品列表

2.触发方式： 页面加载自动触发

3.事件:view_item_list （商品的展示数据）

二.衡量商品获得的点击情况

详细参看GA文档：https://developers.google.com/analytics/devguides/collection/gtagjs/enhanced-ecommerce#measure_product_clicks

…（完整内容见源文档）


## waimaoya安装问题

