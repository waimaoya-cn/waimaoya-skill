# cloudflare

> 分类：misc ｜ 关键词：cloudflare、cf、saas模式、添加域名报错、CNAME、record、with、that、host、already

## cf saas模式，添加域名报错：A CNAME record with that host already exists.

### cloudflare 报错：A CNAME record with that host already exists.

注意：该报错是在cloudflare saas模式下，也就是您在waimaoya服务端后台，进行了配置，如下图：

配置后，如果一个独立域名在店铺A进行了添加，然后删除了店铺，又到店铺B添加，就会出这个问题

1.进入cloudflare，进入您的pro站点（作为saas结点的site站点），如下图
- 注意，是pro对应的saas站点，不是您店铺域名对应的站点

找到对应的域名，将其删除掉

2.进入店铺域名对应的site站点，将cname解析删除

进行删除
- 注意：尽量将所有的cname和txt都删除掉，最稳妥的版办法是将所有的dns解析都删除。全部从头搞！！！
- 注意：尽量将所有的cname和txt都删除掉，最稳妥的版办法是将所有的dns解析都删除。全部从头搞！！！
- 注意：尽量将所有的cname和txt都删除掉，最稳妥的版办法是将所有的dns解析都删除。全部从头搞！！！

…（完整内容见源文档）


## 服务商配置CloudFlare-最佳实践

### 说明

> 服务商配置cloudflare的最佳实践详情，您可以根据本文档的步骤进行配置。

### 关于Cloudflare

cf几乎是必备，waimaoya对接了cf的api，全自动进行cf的配置，关于cf的介绍，详细参看：关于cloudflare

!!!**重点说明：下面的每一个子文档（带有链接的都是一个子文档），都仔仔细细的完整看完，不要想当然的自信，不看文档自己乱操作，弄出来问题让我们来来回回的排查，下面的文档仔细看遍，再操作！！磨刀不误砍柴工！！！重要的事情说三遍**!!

!!!**重点说明：下面的每一个子文档（带有链接的都是一个子文档），都仔仔细细的完整看完，不要想当然的自信，不看文档自己乱操作，弄出来问题让我们来来回回的排查，下面的文档仔细看遍，再操作！！磨刀不误砍柴工！！！重要的事情说三遍**!!

…（完整内容见源文档）


## 宝塔面板，站点添加域名

### 说明

> 当cloudflare代理DNS服务器，指向了您的服务器，您需要在网站中进行配置域名，然而，如果每个域名都单独配置比较麻烦，我们可以通过正则匹配的方式，
> 任意的域名都可以执行。（由于对开开放的是cf的ip，而服务器的ip被保护起来，因此，这样配置不会带来安全风险问题）

1.进入宝塔，找到waimaoya的站点，点击`设置`按钮

2.在弹框的，域名管理部分

在文本框里面填写如下的内容（正则格式的域名，可以匹配如下后缀格式的域名）

```
*.cn
*.com
*.net
*.org
*.top
*.xin
*.xyz
*.shop
*.cloud
*.ltd
*.vip
*.store
*.online
*.work
*.icu
*.group
*.art
*.tw
*.vn
*.wang

…（完整内容见源文档）


## 关于cloudflare

### 说明

> cloudflare可以为我们做那些事情？waimaoya系统套上cf可以帮助我们解决那些问题

### 视频教程

视频介绍：[WaiMaoYa CloudFlare集成](https://www.bilibili.com/video/BV1unYxewE2n)


## 服务端配置授权域名和引导页域名

### 说明

> 服务端后台域名，也就是授权域名，CF配置完成后，我们可以将服务端后台套上CF

### 服务端后台配置-授权域名

1.点击菜单：服务端域名

等待十几秒后，将会出现如下的画面

修改你的域名的DNS服务器，详细参看：如何更改域名的DNS服务器

2.更改域名DNS服务器后，需要等待几十分钟到几个小时不等，最多不超过24小时

3.刷新该页面，将会显示已通过（需要等待十几秒的执行）

为授权域名套上CF的工作，到这里就完成了


## 商家端后台配置店铺域名

### 说明

> 商家端，创建店铺，默认是引导端的域名的子域名，商家用户，可以将其改为自己的域名

### 域名设置-主域名

一：进入商家端后台

1.进入域名设置菜单，可以看到当前的域名，您可以点击右侧的`更改域名`按钮,

2.在弹框中填写您自己的域名，填写完成后，提交

3.提交成功后，可以看到如下的界面

复制出来dns服务器名称，在域名管理里面，更改域名的DNS服务器，详细参看：如何更改域名的DNS服务器

4.DNS更改后，需要等待几十分钟到几个小时不等，最多不超过24小时

从域名列表页面，点击继续，重新进入：(如果您停留在原来的步骤页面，重新刷新当前页面，效果是一样的)

当cloudflare的域名DNS域名服务器名称更新成功后，将会进行下面的步骤执行（您可以刷新当前页面检测）

5.当出现如下界面，则说明域名的DNS更改成功，cloudflare成功检测到，然后执行其他的api操作

…（完整内容见源文档）


## cloudflare获取ApiKey以及配置

### 说明

> cloudflare 获取api key， email， accountId等，在服务端后台进行参数配置，以及在宝塔的配置等

### 登录cloudflare账号

1.访问：[https://cloudflare.com/](https://cloudflare.com/), 注册登录账号

2.登录后，在url中，即可获取账号id（accountId）

譬如，我的accountId为：`77fd9076a9b2f12953640f54c3dea825`

2.右上角，点击我的个人资料（您可以先切换语言为中文）

3.获取邮箱：

4.获取api key

点击`Global API Key`行对应的`查看`按钮：

如下图，就得到了api key

5.到这里，我们得到了如下的信息
- accountId（账号id）
- email
- api key


## 服务商配置CloudFlare-货币刷新

### 说明

> 当商家端后台更改了默认货币，那么需要进行刷新提交到cloudflare，更新cf的缓存规则

### 详细逻辑

1.商家用户，在商家端后台进行了货币的更改

2.保存后，将会弹出提示框

2.1更新汇率：点击后，即可前往多货币插件设置页面，更新汇率（基础货币更改后，原来的汇率需要更新）

2.2更新CF货币：点击后，即可前往域名设置部分

出现红色的 `更新CF货币`，点击进行更新即可，更新成功后，按钮将自行消失。


## Cloudflare-授权域名，引导端域名，商家域名

### 域名说明

一：可以接入cf的域名：
- 授权域名：也就是访问服务端后台的域名
- 引导端域名：商家用户注册账户，创建店铺的引导端的域名
- 商家独立域名：商家用户的域名，用来访问商家端后台和前台商城。

二：详细说明

1.授权域名是安装时候就固定的，不可以更改的，用来访问服务端后台。

2.`引导端域名`可以设置和`授权域名`相同（可以是同一个根域名下的不同`子域名`，也可以是完全相同的`子域名`）,也可以不同，设置引导端域名后，商家用户可以通过
访问引导端，进行商家账号的注册，店铺的创建等，新创建的店铺的临时域名，是通过.`引导端域名`生成的随机域名（譬如：引导端域名是www.waimaoya.com，新创建的店铺的域名是
gaf23fde.waimaoya.com）

3.对于商家端设置域名：

`商家域名`会存在和`授权域名或引导页域名`是相同的根域名的情况，下面对这两种情况做了仔细的说明：

…（完整内容见源文档）


## 关于图片存储问题

### 说明

> waimaoya的店铺图片，譬如商品图片，装修图片，以及其他的文件等，存储问题

### WaiMaoYa支持的存储

1.WaiMaoYa系统目前支持的存储方式
- 本地存储：存储在服务器磁盘
- 阿里云存储
- 七牛云存储
- 腾讯云存储
- amazon s3存储

需要注意的是，amazon s3存储，s3是一个协议规范，任何支持s3规范的云存储，都可以使用s3，amazon云存储遵循s3，cloudflare R2也遵循s3，
wasabi也遵循s3，这些都可以使用s3.

对于目前支持的存储，强烈建议使用`cloudflare的R2存储`，该云存储非常牛x
- 10G的免费存储/月
- 图片，视频等文件的访问，只计算访问次数（访问一次+1），不计算访问流量，譬如访问1mb的图片和访问500mb的视频，都是一样的
- 100万的写入操作次数/月，免费
- 1000万的访问次数/月，免费
- 这已经很牛逼了，继续，还有。。

…（完整内容见源文档）


## 如果不使用CF，该如何为店铺配置独立域名

### WaiMaoYa店铺配置独立域名（不使用CF）

如果您不使用CF，那么在商家端后台，商家用户将无法自主更改域名，需要管理员在服务端后台，店铺管理部分，进行域名的更改

1.服务端后台，店铺管理部分，设置独立站的域名，详细参看：WaiMaoYa 店铺管理

2.宝塔添加域名,详细参看：[宝塔-添加商家独立站域名](../ops/bt.md)

3.另外，如果需要https，您还需要配置解决ssl证书的问题等等。

最后，还是强烈建议您使用CF的。


## Clouflare-刷新CF缓存

### 说明

> 商家的前台商城套上cf(Cloudflare)后，如果打开了缓存，将会缓存商城页面进行提速。当我们更改了商品数据，自定义页面，博客文章等就需要刷新CF缓存，
> waimaoya通过cf api进行了集成，您可以在waimaoya的后台进行刷新缓存的操作。

### 关于CF缓存

waimaoya系统本身存在缓存机制，通过redis来实现，不过waimaoya的缓存都是碎片化的数据缓存（碎片化指的是：很多的细粒度的数据缓存，把从数据库mysql中读取的数据改成redis中读取缓存
，极大减轻数据库mysql的读写压力），通过cloudflare的整页缓存，文件缓存，可以更大程度的降低服务器的压力。

1.CF的缓存的内容，包括：
- js，css，image等文件的缓存
- 页面html的缓存（如果您打开了cf缓存）

2.CF绕过的缓存
- 以/api开头的url都将绕过缓存。


## 配置套CF后，性能测速

### 说明

> 当网站域名套上CF后，我们需要对网站进行速度测试，由于服务器在国外， 国内网络访问国外网站无法准确感知，因此我们可以用专业的第三方测试工具测试

### 性能测速

一：关于性能

WaiMaoYa的前台商城，在3.1版本之后，进行了各个模板的加载进行了优化，优化了js加载的堵塞问题，极大的提高了首屏的加载速度（首屏指的是用户第一次访问网站的页面）

当然，网站的性能问题是一个多方面的因素，服务器的性能，带宽，访问者和服务器的地域距离，都是影响到用户的访问体验。

二：关于CF

WaiMaoYa在3.1版本之后，加入了自动配置CF的功能，强烈建议大家都用CF，不过关于CF的缺点也要说明一下 ，缺点：国内的大陆用户访问，
免费版CF的速度不稳定，时快时慢。对于付费版本CF（月20美金左右，每个域名站点单独计费）国内访问速度还是蛮快的，不过费用也是一笔开支。
因此，如果您的网站面对的是国内的用户（waimaoya是跨境出口电商，大多数都是面向海外，也有某些做进口到国内市场的商家），则不适合套CF

…（完整内容见源文档）


## cloudflare自动配置

### waimaoya配置cloudflare

- cloudflare获取ApiKey以及配置
- 宝塔面板，站点添加域名
- cloudflare如何配置URL后缀
- 如何更改域名的DNS服务器
- 服务端配置-授权域名和引导页域名
- 商家端后台-配置店铺域名

…（完整内容见源文档）


## cloudflare配置

### 说明

cloudflare是一款神器，可以帮我们做很多的事情，代理缓存，cdn加速，图片缓存，ssl，页面规则设置等，提升我们网站的性能，

- cloudflare配置CDN+SSL+代理
- cloudflare代理云图片
- cloudflare 根域名跳转到www域名
- cloudflare 配置全站缓存

如何开始？您可以参看我们整理的最佳实践文档配置：

…（完整内容见源文档）

### 视频教程

视频介绍：[WaiMaoYa CloudFlare集成](https://www.bilibili.com/video/BV1unYxewE2n)


## 商家端绑定域名，cloudflare报错 Authentication error

### 商家端后台绑定域名，cloudflare报错问题

商家端域名，绑定域名，有时候进行了一些重复操作，可能会出一些报错问题，cloudflare的报错如下：Authentication error

譬如：报错详细：

```
cloudflare set sub-domain dns record fail |
Client error: `GET https://api.cloudflare.com/client/v4/zones/23e730a8a36db187d17d4cd3657e5177/dns_records?name=www.xxxxxx.com` resulted in a `403 Forbidden`
 response: {"success":false,"errors":[{"code":10000,"message":"Authentication error"}]} ,

…（完整内容见源文档）

### 报错：Authentication error 的原因

1.情况1： 当您在服务端后台，cf配置了一个cf账号的api key，然后进行了域名的配置，通过后，然后在服务端后台cf配置了另外一个cf账号，然后重新进行域名的配置，将会报错：Authentication error

如果是这种情况，您需要登录原来的cf账号，将域名对应的cf site站点删除

2.情况2：您的域名反复在多个店铺进行cf绑定


## 商家端绑定域名报错 HTTP code 407 from proxy

### 说明

如果cf报错：

```
cloudflare reflush all cache fail | cURL error 56: Received HTTP code 407 from proxy after CONNECT (see https://curl.haxx.se/libcurl/c/libcurl-errors.html) for https://api.cloudflare.com/client/v4/zones/261cc8916a7ad7e8b768e5c1fa3f61e8/purge_cache
```

如果您在商家端后台，刷新cf缓存，出现上面的报错：

导致的原因是您的店铺设置了代理，代理不可用导致的


## 商家端绑定域名报错 Invalid zone identifier

### 说明

cloudflare 报错：

```
cloudflare update site info fail | Client error: `GET https://api.cloudflare.com/client/v4/zones/21b3c02f0e04cfa72800ecadf2cf0a10` resulted in a `400 Bad Request` response: {"success":false,"errors":[{"code":1001,"message":"Invalid zone identifier"}],"messages":[],"result":null}
```

解决办法, 前往表：PLUGIN_TABLE_FROM_EXPORT_cfsaas_domain，找到您的域名存在的记录，将domain记录删除即可

…（完整内容见源文档）


## cf站点数据清理和删除

### 说明

在某些时候，我们需要将cf的站点删除掉，重新操作。

### cf站点数据清理和删除

一.登录cloudflare，进入控制台，点击出问题的站点

注意，一定要进对站点，别进错了站点，删除错了就麻烦了

二.我们需要先进行清空配置

1.清空dns records

将每一条record都删除掉，点击record右侧的edit，在弹出内容中点击delete按钮，将其删除（全部删除）

2.删除cache rules

将每一条cache rule都删除掉，（在右侧点击delete按钮，全部删除掉）

3.删除page rules

将每一条page rule都删除掉，（在右侧点击delete按钮，全部删除掉）

4.删除站点

进行站点的删除

到这里就手动删除cf站点完成了。需要注意的是，1,2,3,4步骤都要依次操作，不要漏下


## 店铺域名和授权引导域名相同，如何开启店铺的CF缓存

### 说明

> 店铺域名和授权域名或引导域名相同，指的是他们具有相同的根域名，譬如：引导域名是www.waimaoya.com， 您设置店铺域名为： myshop.waimaoya.com ，那么他们则具有相同的根域名。在这种情况下如何开启cf的缓存

### 如何开启店铺的CF缓存（店铺域名和授权引导域名相同）

一般来说，店铺设置的域名都和授权域名，引导域名，是不同的根域名，但是某些情况下，服务商自营店铺，想要使用相同的域名，将不同的子域名设置到不同的店铺。

默认情况下，商家用户，通过引导端，创建店铺，会默认分配一个随机子域名，譬如：引导域名是 `www.waimaoya.com`  ， 随机子域名是 `fk3ldfl.waimaoya.com`, 默认是不开启cf缓存的。
（因为免费版cloudlfare 的 cache rules最多10条，也就是最多10个子域名，因此是有数量限制的，因此默认是不开启cache的）

如果您想要某个子域名开启cf缓存，则可以按照下面的步骤操作：

譬如：
- 引导端域名是：`www.waimaoya.com`
- 您的店铺域名是`shop.waimaoya.com`

一：服务端后台设置

…（完整内容见源文档）


## 如何更改域名的DNS服务器

### 说明

> 我们需要将域名的DNS服务器名称，更改为cf的dns服务器名称

### 阿里云域名，更改dns服务器名称

1.进入阿里云域名列表，找到您的域名，点击管理按钮

2.点击修改DNS服务器

3.您在配置cf域名的时候，将会出现这个页面，让您配置域名的DNS服务器

您将其复制出来

填写到阿里云域名这里

保存即可

4.保存后，您需要等待一段时间，几十分钟到几个小时不等，最多不超过24小时

5.回到网站，刷新页面，如果dns更改生效，waimaoya系统将会更新，走下一步。


## cloudflare手动添加site站点

### cloudflare手动添加site站点

1.您需要先添加site站点，如下图：

2.我的图片域名是`r2.waimaoya.shop`，因此我需要吧`waimaoya.shop`添加到cf站点

3.填写域名后，点击继续按钮，选择`plan`

4.点击继续后，进入dns记录页面

5.点击继续按钮，弹出对话框

6.点击确认按钮,进入到更改域名DNS服务器名称

如上图，得到域名的服务器名称，您需要前往您域名的管理后台，将域名的服务器名称更改为cf的服务器名称。

对于阿里云，进入域名管理列表，点击右侧的管理按钮，即可更改DNS服务器名称

各家的域名服务器名称更改界面不同，如何修改可以网上找一下相关的资料。

域名的DNS服务器名称更改后，需要一段时间才能生效，少则半小时，多则几个小时，最多不超过24小时

等待一段时间后，可以从cf主页面重新进入，当显示

…（完整内容见源文档）


## Cloudflare Tls更改为1.2

### 关于tls1.2

TLS（Transport Layer Security）是 HTTPS 加密通信的核心协议，常见版本有：
- TLS 1.0（1999）
- TLS 1.1（2006）
- TLS 1.2（2008）
- TLS 1.3（2018）

为什么不推荐使用 TLS 1.0 和 1.1？TLS 1.0 / 1.1 已被正式弃用，原因如下：
- 存在已知安全漏洞：容易受到攻击（如 BEAST、POODLE、RC4 等加密算法漏洞），无法满足现代安全合规要求（PCI-DSS、NIST、ISO 等标准均禁止使用）。
- 加密算法老旧：使用了弱加密套件（如 SHA-1、RC4、CBC 模式等）。

为什么推荐使用 TLS 1.2 或更高版本？
- 更高的安全性：TLS 1.2 引入了更强的加密算法（如 AES-GCM、SHA-256）。支持 Perfect Forward Secrecy（前向保密），即使密钥泄露也无法解密历史通信。

…（完整内容见源文档）

### waimaoya tls

waimaoya自4.16.6版本后，使用cloudflare api，创建店铺，默认使用tls-1.2版本
- 升级该版本后，后续创建的店铺，都默认为tls 1.2版本，无需更改
- 升级该版本前，已经创建的店铺，默认都是tls 1.0版本，您可以到cloudflare里面进行手动更改


## Cloudflare 优化配置

### 说明

> waimaoya站点，在cloudflare的一些优化配置方案，由于目前还没有时间去做自动化配置，先通过文档的形式整理出来，大家可以先进行手动配置

### 配置详细

首先，您需要先进入cloudflare的站点，然后在进行操作

一.速度优化

1.免费版cf的界面
- 图像，以及 增强的 HTTP/2，需要cloudflare pro版本才可以使用，免费版cf不可以使用，除此之外的，免费版cf也可以使用
- 下面是免费版本cf的界面，您可以将这些选项全部`启用`

您可以将没有开启的部分，进行开启，您可以点击左侧的图标，直接跳转到相应的配置页面(如下图，点击图标，跳转到相应的配置页，进行开启)

点击图标，进入相关的配置页面，进行配置即可

2.cloudflare pro版本的界面

pro版本，可以将这些选项都开启

2.1cloudflare pro版本 ，点击图片部分，进入图片的配置界面，配置如下：

二：缓存部分

1.您可以开启缓存储备，该部分是付费的，可以增加缓存时间，减少源服务器的请求时间

…（完整内容见源文档）


## Cloudflare R2上传图片（PutObject）报错: cURL error 60: SSL certificate problem

### 报错详细：

waimaoya系统，配置了cloudflare R2, 上传图片报错：

```
Error executing "PutObject" on "https://e488ac21685b86cb422f4ad37a608b05.r2.cloudflarestorage.com/cdn/common/0/image/2024/07/04/f32acc2ca8508a61ce0b1917e22d0425.png"; AWS HTTP error: cURL error 60: SSL certificate problem: certificate has expired (see https://curl.haxx.se/libcurl/c/libcurl-errors.html) for https://e488ac21685b86cb422f4ad37a608b05.r2.cloudflarestorage.com/cdn/common/0/image/2024/07/04/f32acc2ca8508a61ce0b1917e22d0425.png

…（完整内容见源文档）

### 解决

在宝塔中，点击`软件商店`，找到`php-7.4`，点击`设置`, 在弹窗中，点击`配置文件`菜单，找到：curl.cainfo

宝塔中的默认配置：

```
[curl]
curl.cainfo = /etc/ssl/certs/ca-certificates.crt

[openssl]
openssl.cafile=/etc/ssl/certs/ca-certificates.crt

```

由于操作系统默认的ca证书是过期的，导致的问题，所以下载一个新的证书

1.先下载证书 && 更改文件权限

```
curl -o /etc/ssl/certs/cacert.pem https://curl.se/ca/cacert.pem
chmod 755 /etc/ssl/certs/cacert.pem

…（完整内容见源文档）


## 网站域名绑定cloudflare终极解决

### 问题描述

当域名在各个店铺，通过cf绑定来，绑定去，或者域名过期，重新续期后，cloudfalre这边没法使用了，等各种问题，
每种问题我们都有解决的办法，但是有一些就是搞不定，那么就用我们的终极解决方案，就是全部还原，彻底还原成最初的样子，重新绑定

### 解决步骤-终极方案

** 前提：您这个店铺域名不是授权域名！！！！！！！也就是您的这个店铺域名，和服务端后台的域名不一样**

** 前提：您这个店铺域名不是授权域名！！！！！！！也就是您的这个店铺域名，和服务端后台的域名不一样**

** 前提：您这个店铺域名不是授权域名！！！！！！！也就是您的这个店铺域名，和服务端后台的域名不一样**

一.服务端后台，`店铺管理`，找到相应的店铺，点击`详情`,进入店铺详情

1.在店铺详情页，点击tab: `店铺域名`,
- `证书认证`:改成`关闭`
- `域名设置`：将店铺域名，改成授权域名的随机子域名
- 进行保存，这样可以先保证，通过这个随机子域名可以 访问这个店铺
- 可以访问试试，是否可以进这个店铺

2.在店铺详情页，点击tab: `店铺防关联
- 店铺防关联状态：改为`不设置`（如果已经是该值，则不需要修改）

…（完整内容见源文档）


## cf saas模式，添加域名报错：ownership type is not txt

### cf saas模式，添加域名报错：ownership type is not txt

如果您使用了cf saas模式, 套了cf后，然后重新进行操作，报错：ownership type is not txt
- 在商家端后台，菜单：`设置` --> `域名配置`, 更改域名，提交后的报错：ownership type is not txt

对于cf saas模式，只可以提交一次，提交第二次就会出现报错信息（因为cname解析已经存在了，重复提交报错）

如果您想要从头弄，那么您可以参看文档，将之前的操作删除掉，从头开始套cf saas
- 详细参看文档：[cf saas模式，添加域名报错：A CNAME record with that host already exists.

…（完整内容见源文档）


## Cloudflare Pro版本配置


## cloudflare 刷新缓存无效

### cloudflare 刷新缓存无效

商家端后台,进行模版装修等操作后，刷新系统缓存和cloudflare缓存，前台没有更新内容

一：什么情况下出现该问题

1个域名，被用于多个店铺，在某个店铺套了cloudflare，另外一个店铺没有套cloudflare，就会出这种情况
- 譬如：创建店铺，店铺域名默认为授权域名的随机子域名，那么就存在一个域名存在于多个店铺的情况。
- 譬如：一个域名，多个子域名，添加到多个店铺

二：解决这个问题

1.进入商家端后台

2.重新提交一下

3.等待执行完成，然后刷新系统缓存和cloudflare缓存，就可以了


## 为什么不使用cloudflare的saas模式？自定义主机名

### cloudflare pro saas解决方案

cloudflare的pro  saas 已经找到解决方案：[WaiMaoYa Cloudflare SaaS](../plugins/cfsaas.md)

下面的信息不需要看了，下面的信息先做保留，作为历史留存，这些问题都得到了解决，您可以参看上面的文档，通过目前的saas方案进行解决。

### cloudflare(简称cf)的自定义主机名是什么？

cf的自定义主机名，也就是saas模式，目前大多数的saas系统都是采用的这种模式，当然，您需要先购买cf的企业版（非常非常贵）。

非企业版cf，只支持cname的方式进行域名解析，不支持ip解析，也就是通过cname解析的方式，将您的域名 `www.mydomain.com` 指向到 店铺域名 `dc3df52gh.mywaimaoya.com`


## cloudflare 域名无法绑定问题【已废弃】

### 说明

> 【已废弃】使用cf，添加域名的时候报错的问题

### 说明【已废弃】

**！！！！重要**：WaiMaoYa-3.0版本之后，进行了升级，强烈建议使用自动化的方式配置cloudflare：【最佳实践】-CloudFlare-【最佳实践】

**重要**：【已废弃】本文是WaiMaoYa-2.0的配置方式，出错的问题排查，忽略即可。WaiMaoYa-3.0版本之后，不要看本文。


## 爬虫高频请求导致超负载问题

### 爬虫高频请求

对网络爬虫，google 爬虫，pinterest爬虫，不能全部屏蔽，
但是不屏蔽，几十个站一起被爬，服务器又扛不住，因此我们可以通过cloudflare的速率来进行控制

1.cloudflare进入站点，点击安全规则，创建规则

创建：`速率限制规则`

2.编辑规则内容

值依次为：

```
/products/*
/collections/*
/blogs/*
/blog/*
/pages/*
```

当速率超过： 40次页面访问/每分钟，则屏蔽30分钟

3.如果设置这个频率后，服务器还是扛不住，那么可以设置：
- 30次页面访问/每分钟，则屏蔽30分钟
- 20次页面访问/每分钟，则屏蔽30分钟

一般来说，正常用户请求，一分钟不可能访问30次，20次都不大可能。

然后保存即可

…（完整内容见源文档）

### 针对pinterest爬虫的全部屏蔽

如果你不做pinterest推广，就是要100%屏蔽掉pinterest爬虫，那么可以如下操作：

1.点击右边的按钮：`创建规则`，然后，点击：`自定义规则`

2.编辑内容

3.保存即可

切记，这里会屏蔽掉所有的pinterest爬虫！！！！！


## cloudflare 顾客订单详细看不到国家城市

### 说明

> 在商家端后台，订单详细页面右侧，看不到下单用户的国家，省，城市，经纬度等信息，以及B2B询盘详细也看不到这些信息的排查

### 问题排查

1.必须升级waimaoya-3.9之后的版本，之前的版本没有这个功能

2.升级后，在升级3.9之前的已经创建的订单没有这些信息，升级之后的订单才会有国家，城市，省这些信息

3.店铺域名需要套上cf，也就是通过此步骤：【最佳实践】-CloudFlare-【最佳实践】

4.您的店铺在升级3.9版本之前就套了Cloudflare，那么您需要重新提交一下域名

将您的域名填写后，重新提交一下您的域名

5.如果前面的步骤都没有问题，新创建的订单还是看不到国家，省，城市，那么您可以打开CF

查看此选项是否已打开，如果没有打开，手动打开即可


## cloudflare 速度变慢问题

### 案例一：

用户自己操作打开了 cloudflare的 `Rocket Loader™` 功能，导致waimaoya的js加载出现问题。

开启cloudflare后，网站速度非常慢，发现是cf给加了一个火箭装载器js文件

```
cloudflare-static/rocket-loader.min.js
```

由于这个js是 `defer`, 阻止了waimaoya的js加载（被canceled），然后单线程下载js文件，进而导致的问题。

解决：关掉 rock loader

操作：

1.进入cloudflare站点，进入菜单：速度 --> 优化 --> 内容优化, 找到 `Rocket Loader™` 将开关关掉

2.刷新缓存： 缓存--> 配置  清除所有内容

然后访问网站就可以了。


## cloudflare 问题整理

### 说明

- cloudflare 速度变慢问题
- cloudflare 域名无法绑定问题
- 为什么不使用cf的saas模式？自定义主机名


## 云存储-使用cloudflare R2

### 说明

> 强烈推荐使用cloudflare R2

### 关于cloudflare R2

对于目前支持的存储，强烈建议使用`cloudflare的R2存储`，该云存储非常牛x
- 10G的免费存储/月
- 图片，视频等文件的访问，只计算访问次数（访问一次+1），不计算访问流量，譬如访问1mb的图片和访问500mb的视频，都是一样的
- 100万的写入操作次数/月，免费
- 1000万的访问次数/月，免费
- 这已经很牛逼了，继续，还有。。
- 可以在site站点里面设置缓存（通过page rules），最高可以设置一个月的缓存，访问缓存，R2存储不计数。这基本上是完全免流量费了


## 通过cloudflare屏蔽IP段

### 说明

> 通过cf屏蔽IP段

### 通过cloudflare屏蔽IP段

当您遭遇大量ip访问，而且这些IP都是一个区段，那么您可能想屏蔽这个区段的IP，譬如：`123.123.1.0`，`123.123.1.5`，`123.123.1.11`
，这些都是一个IP区段，您可以通过cloudflare进行整体屏蔽

1.对于服务器，可以通过iptables屏蔽IP片段，但是套了cloudflare后，您需要在cf这里进行IP片段屏蔽
- 不要使用服务器的Iptables屏蔽IP，因为cf可能会缓存您屏蔽后的结果
- 也不要使用宝塔里面的屏蔽规则，因为cf可能会缓存您屏蔽后的结果
- 在cloudflare进行屏蔽，是最节省资源的

2.登录cloudflare网站后台，进入站点，

3.进行IP段阻止

如果您要阻止ip段，下面是写法

3.1屏蔽`123.123.1.0`~`123.123.1.255`的写法：`123.123.1.0/24`

…（完整内容见源文档）


## 域名重置指向cf的dns服务器名称

### 域名重置dns服务器名称

有的客户存在这样的问题，独立站店铺域名套cf，或者服务器端后台的授权域名套cf，按照操作完成了，但是不好用，去域名的dns管理里面查看，域名的dns已经
改成了cloudflare的了，但是ping域名，得到的IP指向的是服务器，而不是cloudflare的ip

一：问题原因

1.用户这个域名，在安装waimaoya系统之前，应该是套过cf，而且可能是另外一个cf账号，而不是waimaoya系统配置的cloudflare账号，然后用这个域名来安装waimaoya套cloudflare，进而
导致问题，这个问题的客户，一个明显的特征，在套cloudflare操作的时候，下面的这个步骤直接完成了

按照正常操作，域名的dns服务器名称都是域名服务商自己的，而不是指向cloudflare的，因此，上面的这个步骤是必须操作的，

…（完整内容见源文档）


## 系统升级数据库错误：migrate error

### 升级为什么会有数据库错误？

系统升级：
- 系统文件的升级：代码文件的更新，新增代码文件
- 数据库升级：新增数据表，更新表结构

如果您的数据库的数据表数据非常多，譬如：图片附件表，商品表，当商品几十万，甚至上百万条，当更新图片附件表，商品表的表结构，那么时间将会非常长，
当超出最大时间，那么mysql连接就会断开，进而出现问题（有的用户的商品表数据几百万，甚至上千万条，表结构结构更新，需要长达十几分钟才能完成）

超时进而出现问题：
- 等待十几分钟后，数据库的表结构更新完成了
- 但是，因为超时，migrate记录表，记录sql没有执行成功
- 再次强制更新，将会重复执行表结构升级，但是这个更新的字段已经存在了，进而报错：migrate error

对于基础表（譬如：图片附件表，商品表），我们很少更新，但有时候逻辑需要也会更新

…（完整内容见源文档）

### 解决migrate error

解决这个问题，需要您有一定的mysql操作能力，否则不要自己操作，联系waimaoya技术帮您操作
- 切记！不懂mysql不要自己操作数据库
- 切记！不懂mysql不要自己操作数据库
- 切记！不懂mysql不要自己操作数据库

1.通过宝塔，phpmyadmin，进入数据库，打开表：MIGRATION_TABLE_FROM_EXPORT

表数据记录说明：
- 表：MIGRATION_TABLE_FROM_EXPORT，记录的是执行完成的sql文件的名称（文件夹：`waimaoya/migrations/mysqldb/` 下的sql文件）
- 表的最后一行记录数据，对应，最后一个执行完成的sql文件
- 如果sql文件名称，没有在表：MIGRATION_TABLE_FROM_EXPORT 里面记录，则系统升级的时候，将自动执行sql文件

2.sql文件：进入宝塔，点击菜单：文件，打开文件列表

…（完整内容见源文档）


## cloudflare如何配置URL后缀

### 说明

> 开启cloudflare，需要更改一下您的商家端后台和服务端后台的url后缀

对于后台，都是需要绕过缓存的，因此，我们将后台的url后缀都以api开头，这样绕过缓存，目前设置的如果缓存的后缀为:  `/admin`, `/manager` , `/api`

### 修改配置

**waimaoya系统安装后，如果您没有改过后缀，那么，套cf是不需要操作下面的步骤的，您直接跳过本篇文档即可，不需要操作**

如果您更改了，那么需要遵守下面的规则，需要满足如下的条件（满足任意一个即可）
- 后缀以api开头，譬如：apiadminxxxxx
- 后缀以manager开头，譬如：managerxxxxx
- 后缀以admin开头，譬如：adminxxxx

!!!注意：如果您的域名套了cf，务端后台，和商家端后台的后缀不满足上面的要求，那么将导致cloudflare缓存页面内容，导致后台编辑保存后显示内容无效的问题，因此一定要按照上面的要求修改后缀！！！

!!!注意：如果您的域名套了cf，务端后台，和商家端后台的后缀不满足上面的要求，那么将导致cloudflare缓存页面内容，导致后台编辑保存后显示内容无效的问题，因此一定要按照上面的要求修改后缀！！！

…（完整内容见源文档）


## Cloudflare安全性防护

### 说明

cloudflare虽然有很强的防ddos攻击防护，但是有一些攻击者，会对api进行攻击，譬如：对创建订单的api进行攻击，
暴力下单。这些api是post提交请求，肯定需要走服务器，当攻击者短时间内创建大量订单，将会耗费服务器的很多资源，因此，我们需要对这个部分做防护

### Cloudflare WAF 速度限制规则

1.先进入cloudflare站点，进入站点后，点击菜单 `安全性` --> `WAF`,进入页面后，点击`速度限制规则`,然后点击`创建规则`按钮

2.创建速率限制规则

[关于速率限制规则](https://developers.cloudflare.com/waf/rate-limiting-rules/)

填写配置表单

继续填写其他的配置项

点击部署按钮，即可创建成功，这里实质创建一个速率限制规则，当某个IP，请求的url是 /api 开头，并且10秒内请求了200次，则屏蔽该IP


## cURL error 45: bind failed with errno 99

### 报错信息

```
cloudflare create dns error: cloudflare set sub-domain dns record fail | cURL error 45: bind failed with errno 99: Cannot assign requested address (see https://curl.haxx.se/libcurl/c/libcurl-errors.html) for https://api.cloudflare.com/client/v4/zones/3eb3a022fb8b5c7bfc20be543350dc71/dns_records?name=b2b.zhere.cn, cURL error 45: bind failed with errno 99: Cannot assign requested address (see https://curl.haxx.se/libcurl/c/libcurl-errors.html) for https://api.cloudflare.com/client/v4/zones/3eb3a022fb8b5c7bfc20be543350dc71/dns_records"

…（完整内容见源文档）


## cloudflare: Web server is returning anunknown error

### 说明

> 网站套了cf后，出现报错：cloudflare: Web server is returning anunknown error

### 问题描述

1.网站套了cf后，出现报错：cloudflare: Web server is returning anunknown error

这种情况，需要先本地hosts做ip指向：
- 将IP和域名，改成您自己的服务器IP和自己的域名

```
47.89.194.40 www.xxx.cn
```

然后用chrome无痕模式，用http访问网站，http://www.xxx.cn，
- 如果不可以打开，则说明网站出问题了
- 如果可以访问，则说明有其他的问题

2.目前遇到2种这样的情况

特点：
- 在public目录下的静态图片文件，都无法访问

2.1客户在宝塔添加了一个网站站点（其他系统的），然后就不好用了，删除就恢复了

2.2客户在waimaoya对应的站点，将某些域名删除掉就可以了，加上就不行，这个非常诡异，排查了很长时间

…（完整内容见源文档）

## 相关功能

- [宝塔-添加商家独立站域名](../ops/bt.md) — 宝塔-添加商家独立站域名
- cf saas模式，添加域名报错：A CNAME record with that host already exists.

…（完整内容见源文档）


## Cloudflare Pro版本配置


## cloudflare 刷新缓存无效

### cloudflare 刷新缓存无效

商家端后台,进行模版装修等操作后，刷新系统缓存和cloudflare缓存，前台没有更新内容

一：什么情况下出现该问题

1个域名，被用于多个店铺，在某个店铺套了cloudflare，另外一个店铺没有套cloudflare，就会出这种情况
- 譬如：创建店铺，店铺域名默认为授权域名的随机子域名，那么就存在一个域名存在于多个店铺的情况。
- 譬如：一个域名，多个子域名，添加到多个店铺

二：解决这个问题

1.进入商家端后台

2.重新提交一下

3.等待执行完成，然后刷新系统缓存和cloudflare缓存，就可以了


## 为什么不使用cloudflare的saas模式？自定义主机名

### cloudflare pro saas解决方案

cloudflare的pro  saas 已经找到解决方案：[WaiMaoYa Cloudflare SaaS](../plugins/cfsaas.md) — cloudflare saas模式，实现一个pro账号拖百个独立站，节省成本

