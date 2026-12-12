# google

> 分类：ops ｜ 关键词：google、Google、Advertise、转化衡量、Analysis、id和、client、secret、Map、Javascript

## Google Advertise 转化衡量

### 说明

> 关于google advertise 转化目标衡量的设置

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

…（完整内容见源文档）


## Google Analysis

### 说明

> 关于google分析，获取衡量id

### 获取google analysis衡量id

1.登录您的google analysis账号，登录后，点击底部的管理按钮

2.页面刷新后，点击数据流

3.添加数据流，点击网站

4.填写网址，以及数据流名称，点击按钮创建数据流

5.创建成功，可以看到衡量id，点击复制即可

6.在waimaoya商家后台，将衡量id粘贴过来，保存即可。


## Google login获取client id和 client secret

### 说明

> 前台商城，通过google账号直接登录

### 获取client id和 client secret

1.访问地址：[https://console.developers.google.com/apis/credentials](https://console.developers.google.com/apis/credentials)

点击创建凭据，在弹出的菜单里面，点击 Oauth客户端ID

2.选择应用类型：web应用

3.填写名称，已获授权的 JavaScript 来源, 点击`创建`按钮

注意:您的网站必须支持https，否则无法填写

已获授权的 JavaScript 来源(将下面的`www.waimaoya.cn`替换成您自己的域名)
- `https://your-store.example`

已获授权的重定向 URI(将下面的`www.waimaoya.cn`替换成您自己的域名)

…（完整内容见源文档）


## Google Map Javascript ApiKey申请

### 说明

> 订单结账页面，地址自动填写（Google Maps Api）

### 地址自动填充

跨境独立站商城，在订单结账页面，在address里面填写地址，自动匹配省，城市，邮编等信息

选择下拉条的第二个，点击后，您会发现，省（州），城市，邮编会自动填写，如下图

自动补全是 Google Maps JavaScript API 中地点库的一项功能。借助自动补全，您可以让自己的应用具有 Google 地图搜索字段的“即输即找”功能。自动补全服务可以根据完整字词和子字符串进行匹配，从而解析地点名称、地址和Plus Codes。这样，应用就可以在用户输入内容时发送查询，从而即时进行地点预测。

