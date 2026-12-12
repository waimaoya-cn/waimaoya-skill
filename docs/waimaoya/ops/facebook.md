# facebook

> 分类：ops ｜ 关键词：facebook、login获取app、id、设置转化api

## facebook login获取app id

### 说明

> 前台独立站商城，通过facebook 账号自动登录独立站商城

### facebook 获取

1.访问：[https://developers.facebook.com/apps](https://developers.facebook.com/apps)

2.点击`创建应用`按钮

3.勾选facebook login部分（如下图勾选），点击继续按钮

4.填写您的应用命名，点击创建应用按钮

5.进入刚才创建好的应用，点击Facebook登录部分的`设置`按钮

6.点击`WWW`(网络)。

7.填写域名，点击save按钮，然后点击继续按钮

8.点击继续

后面都是点击继续，直至完成.

9.点击左侧的`Facebook登录-设置`菜单，然后进行设置，`JavaScript SDK允许使用的网域`，这里填写您的前台商城的域名，这里可以填写多个

保存更改即可

10.获取应用 appId（应用编号），点击左侧的菜单：`设置-基本`

…（完整内容见源文档）


## facebook 设置转化api

### 说明

> 由于ios14+苹果手机，对js手机用户数据可以屏蔽，因此，可以通过转化api，由服务器端发送数据到facebook

### 设置facebook 转化api

1.您需要先参看：facebook 申请pixel 申请pixel，操作完成

2.如下图，点击管理集成，在转化api行点击完成设置，在弹出的菜单里面点击 `开始从服务器发送事件`

3.点击开始按钮

4.点击生成访问口令

5.将生成的访问口令复制出来，并进行保存

6.进入waimaoya商家端后台，进入facebook应用，将token复制，并保存

设置完成。


## facebook申请pixel

### 创建Meta Pixel 像素代码

官网资料：https://www.facebook.com/business/help/952192354843755?id=1205376682832142

1.前往您的facebook：[https://business.facebook.com/events_manager2](https://business.facebook.com/events_manager2)

如果您已经创建了子账户，请在右上角，切换成您的商务关平平台账号（子账号也可以创建，只不过只能创建一个网站）

2.点击+，勾选网站，点击`关联`按钮

3.输入您的像素代码命名（随便写），点击创建 pixel像素代码

4.输入您的waimaoya网址，点击检查（需要您先安装好waimaoya，并可以访问）

5.选择 第一个，转化API 和 meta pixel 像素代码，点击继续按钮

…（完整内容见源文档）

