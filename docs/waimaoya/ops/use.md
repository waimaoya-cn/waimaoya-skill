# use

> 分类：ops ｜ 关键词：use、WaiMaoYa账号权限体系、店铺域名使用自定义ssl

## WaiMaoYa账号权限体系

### WaiMaoYa账号权限

waimaoya系统目前的账号类型：
- 超级账号：系统的最高权限账号，可以访问服务端后台，商家端后台的所有资源
- 店铺主账号：管理商家端后台的店铺主账号
- 店铺操作员：管理商家端后台的店铺子账号
- 服务端操作员：阉割版的超级账号，可以根据设定的权限访问一部分服务端后台功能，一部分服务端后台功能，访问指定的店铺等

账号体系的介绍内容比较多，而且比较细，我们做成了视频，您可以参看视频了解详细：
- [WaiMaoYa账号权限](https://www.bilibili.com/video/BV1SHYjeBE7q)


## 店铺域名使用自定义ssl

### 关于域名ssl

独立站的每个店铺，都有一个相应的域名，域名通过https访问，需要有ssl证书，按照waimaoya的逻辑，通过cloudflare集成来解决多个独立站的ssl证书问题，
但是有的用户的商品可能存在投诉问题，不想使用cf的ssl证书，希望自己来配置自己的ssl证书

这种情况下，该店铺就不要套cf了，域名直接解析到服务器ip，然后在宝塔里面nginx配置ssl证书即可

### 在线视频教学

手把手视频：[宝塔nginx配置域名ssl证书(在线视频)](https://www.bilibili.com/video/BV1LNXSYME9k)
- 注意：视频里面有一个地方的讲解疏漏了（宝塔里面复制出来的配置内容，没有ssl配置的内容），下面的文档内容已经标注说明了，建议您在看视频的同时，也看一下下面的文档


## WaiMaoYa系统并发性能分析

### 说明

> waimaoya系统安装后，搭建了多个独立站，当用户访问量变多，如何权衡服务器的硬件配置与访问量

### waimaoya系统并发分析

waimaoya系统是完全拥抱cloudflare的，本次讲解的方式，也是套了cf后，进行的性能分析。
从理论上来说，同样的并发数量，同样的服务器配置，损耗的服务器资源越少越好，越少并发越高。

此部分的功能需要更为详细的讲解，我们录制了视频，大家可以看一下视频

[WaiMaoYa网站性能分析](https://www.bilibili.com/video/BV13TYgeREZB/)

[WaiMaoYa缓存机制](https://www.bilibili.com/video/BV1DTYge9EBu)

