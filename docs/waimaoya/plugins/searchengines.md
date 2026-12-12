# 搜索引擎（searchengines）

> 分类：plugin ｜ 关键词：搜索引擎、专业搜索引擎工具、替代mysql、进行关键词搜索、专辑商品列表、商品图片搜索推荐商品等、极大提升店铺性能、基础设置、搜索表、表数据详情

> 店铺类型：B2C / B2B ｜ 类型：功能增强 ｜ addons_type=1

## 功能简介

专业搜索引擎工具，替代mysql，进行关键词搜索，专辑商品列表，商品图片搜索推荐商品等，极大提升店铺性能

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/searchengines/config` | 基础设置 |
| `/addons/searchengines/collection-list` | 搜索表 |
| `/addons/searchengines/collection-info` | 表数据详情 |
| `/addons/searchengines/collection-sync` | 数据同步 |
| `/addons/searchengines/collection-create` | 创建搜索表 |

## 操作步骤

### 关于搜索引擎

对于跨境独立站，当商品数据量增多，需要有更快的搜索性能，而mysql数据库在数据量多的情况下，搜索性能会比较低下，另外在商品属性过滤搜索，图片搜索，智能专辑等方面，mysql数据无法做到全方面的支持，waimaoya通过接入typesense搜索引擎工具，来解决跨境独立站的性能和高级功能。

使用typesense搜索引擎，目前主要解决了如下的问题：
- 1.更加快速的文字搜索，并支持多语言搜索
- 2.顾客在前台商城搜索栏，上传一张图片，通过图片相似度进行图片搜索，将相似度高的商品搜索出来
- 3.专辑和商品的对应，前台商城专辑商品列表页面，通过搜索引擎实现更快的查询分类商品
- 4.智能专辑，在专辑中通过条件，进行智能动态匹配商品列表
- 5.侧栏属性过滤：侧栏属性过滤（facet 分面），支持的搜索页面，专辑商品列表页面。侧栏属性过滤，支持系统本身属性，譬如：价格，库存状态，vendor。支持规格属性（变体），譬如：颜色，尺码。支持商品附加属性，譬如：裙长，材质，领口，风格等。
- 6.相关推荐商品：在前台商城，商品详情页，通过商品主图，搜索和该商品图片相似度高的其他商品，展示在商品商品部分的下面，作为当前商品的相关商品列表

typesense搜索引擎，作为一款专业的搜索工具，对服务器内存要求比较高，为了更加快速的搜索性能，typesense的数据需要全部放到内存中，因此对服务器的内存大小有一定的要求，在使用之前，您需要使用docker在服务器上面部署typesense（您可以单购一台vps服务器），安装完成后，进行搜索表的创建（创建表结构），然后进行商品数据同步，将mysql的商品数据同步到typesense，您可以使用waimaoya的批量同步工具，将跨境独立站的商品数据批量同步到typesense中。

对于php服务器和typesense，如果一个机房通过内网传输是最快的，不过机房之间通信一般也比较快，跨机房也问题不大。

对于跨境独立站，当商品数量增多，一个独立站有几十万商品，无论是商城文本搜索，还是专辑分类页面访问（一个分类下面有几万的商品），都会出现非常慢的情况，mysql的慢查询将拖累数据库，通过typesense可以非常好的解决这个问题，保证独立站店铺商品数据比较多的情况下有比较好的性能。typesense 的优点比较多，但毕竟需要单独安装一个搜索工具，而且需要给与分配足够的内存，因此，如果您的waimaoya跨境独立站的商品比较少，可以选择不上typesense，毕竟有一定的成本，根据自己的需求选择使用即可。

对于某些商品品类，譬如：3C电子商品 ，婚纱礼服，商品的格式化属性参数比较多，譬如礼服的属性：裙长，领口，袖长，材质，风格等等，需要在商品列表页面通过属性进行快速过滤相应的商品，这种情况下，您可以选择typesense搜索引擎，来帮助您实现商品的快速过滤

### 关于typesense

您可以进入官网查看typesense：[typesense官网介绍](https://typesense.org/docs/overview/what-is-typesense.html)

1.关于typesense对服务器的要求：[typesense对cpu和内存的要求](https://typesense.org/docs/guide/system-requirements.html#choosing-ram)

2.typesense和其他搜索引擎的对比
- [Typesense 与 Elasticsearch的对比](https://typesense.org/docs/overview/comparison-with-alternatives.html#typesense-vs-elasticsearch)
- [Typesense 与 Algolia的对比](https://typesense.org/docs/overview/comparison-with-alternatives.html#typesense-vs-algolia)
- [Typesense 与 Meilisearch的对比](https://typesense.org/docs/overview/comparison-with-alternatives.html#typesense-vs-meilisearch)

3.CPU 需求及计算能力：
- 4vCPU  在220 万条记录中， Typesense节点每秒能够处理104 个并发搜索查询。
- 4vCPU 在2800 万条记录中， Typesense节点每秒能够处理46 个并发搜索查询。
- 8vCPU 在 300 万条记录中， 3节点Typesense 集群每秒能够处理250 个并发搜索查询。

### 说明

> 在 waimaoya中进行typesense的配置，您需要先安装好typesense，然后才能进行相关的配置

### typesense配置

店铺添加搜索引擎插件后，您在商家端后台，进入搜索引擎插件

1.状态关闭
- 如上图，将状态都关闭
- 因为typesese还没有配置，没有创建表结构，也没有同步数据。因此先进行关闭，等这些工作处理完成后在打开这些选项

2.配置：
- Host：默认一般是http，如果您配置了https，请选择https。后面是IP，如果您配置了域名，那么填写域名即可
- Port：端口，需要注意的是，您的服务器的端口一定要打开，可以外部访问。
- Api Key: 访问typesense的密码

配置完成后保存即可

### 创建搜索表结构

1.创建图搜索表

前台商城，搜索栏，如果您想要支持图片搜索，那么您需要创建图搜索表，点击按钮即可

2.创建商品搜索表

搜索引擎的文本搜索，不同的语言分词不同，因此，需要每个语言对应一张表

2.1选择语言

2.2选择规格属性

商品存在很多的规格属性，但您并不想将所有的规格属性都加入侧栏属性过滤（搜索页面和专辑页面，商品列表侧栏的属性过滤部分），您可以在这里勾选，譬如：勾选color，size

2.3选择附件属性

在使用之前，您需要先创建商品附加属性：[WaiMaoYa 商品附加属性](./prodattr.md)

创建后，即可在这里进行添加

2.4点击右上角的按钮：`创建搜索表`，保存即可

2.5查看创建好的搜索表

您可以点击表结构按钮，查看typesense创建的表结构

2.6查看表数据

2.7表数据列表，点击查看详细

到这里，表结构就创建好了，表结构创建完成后，表结构是不可以编辑的。只能将搜索表删除，然后重新创建，
删除后，搜索表以及表数据将全部删除，您需要重新同步数据。因此，创建表结构，尽量一次性配好

另外，每个多语言，表结构需要一致，譬如：您已经创建了表结构，后来随着业务扩展需要增加一个语言，然后创建一个新的语言对应的搜索表，那么您的这个新语言的表结构
需要原来的一致（也就是创建搜索表，选择的规格属性和附加属性保持一致）

### 批量同步数据

表结构创建完成后，您就可以批量同步数据，在同步数据的过程中，不要编辑商品数据，同步完成后在编辑商品数据。

商品数据的同步，是task脚本，由于这个过程中需要下载图片，生成图片base64编码，传递给typesense（用于图片搜索），而且每个语言对应单独的搜索表，
因此语言越多，同步的次数越多，这个过程是比较慢的。

同步过程中，您可以在搜索表中查看商品的条数。

### 打开配置

当您表结构创建完成后，批量同步全部商品完成，您就可以打开插件了。打开插件意味着前台的搜索，专辑，将走typesense搜索引擎的逻辑，而不是mysql数据库/

打开选项，进行保存。然后刷新系统缓存，cloudflare缓存，然后去前台商城查看具体效果。

到这里就完成了。

### 允许IP访问

对于8108端口对外开放，您只允许特定IP请求，您可以使用iptables做限制

1. 使用防火墙

配置服务器的防火墙（如 iptables、ufw）只允许特定 IP 地址访问 Typesense 的端口（默认是 8108）。以下是一些基本的防火墙配置示例：

对于 iptables:

```
# 允许特定 IP 访问
iptables -A INPUT -p tcp -s YOUR_ALLOWED_IP --dport 8108 -j ACCEPT
# 拒绝其他所有访问
iptables -A INPUT -p tcp --dport 8108 -j DROP
```

对于 ufw:

```
sudo ufw allow from YOUR_ALLOWED_IP to any port 8108
sudo ufw deny 8108
```

2. 在代理层做限制

如果您的 Typesense 部署通过反向代理（如 Nginx）来实现，可以在 Nginx 中配置只允许特定 IP 访问 Typesense。示例如下：

```
server {
    listen 80;

    location / {
        allow YOUR_ALLOWED_IP;  # 允许的 IP 地址
        deny all;               # 拒绝所有其他访问

        proxy_pass http://localhost:8108;  # 注意：根据您的配置可能需要修改此行
    }
}
```

### 说明

> 当您安装typesesion软件，waimaoya中配置完成后，就可以使用typesense的功能了

### 文本搜索

前台商城，搜索栏文本搜索，可以通过商品标题，商品副标题，商品描述作为搜索的内容。您可以通过配置，决定使用那几个字段进行搜索，以及权重

### 图片搜索

前台商城，搜索栏部分，用户可以通过上传图片，通过图片相似度进行搜索相关商品，类似于1688的图片搜索
- typesense图片相似度算法，使用的是 `ts/clip-vit-b-p32` 模型

开启后，在前台商城搜索栏，顾客可以上传图片

### 商品详情页，商品推荐

在前台商城，商品详情页，描述下方会有几个相关商品推荐，系统默认的是使用商品所在的专辑，专辑下的计算出来几个商品，作为商品推荐。

您可以开启下面的选项，开启后，将通过搜索引擎的图片相似度进行图片搜索，将相似度高的商品进行关联显示

开启后，前台商城，商品详情页，相关商品列表，将通过图片相似度进行搜索推荐。

### 专辑商品页面

专辑商品页面，和搜索页面一样，也使用typesense搜索引擎来计算商品数据。

专辑类型，加入了智能专辑类型，您可以在下面参看详细介绍

### 侧栏属性过滤

专辑商品列表页面，关键字搜索商品列表页面，都支持侧栏属性过滤

1.关键字搜索，pc效果

2.关键字搜索，手机下的效果

3.专辑商品列表，pc效果

4.支持价格工具条

5.分面结果数设置，分面结果，也就是属性过滤的子项，譬如颜色属性下的：红色，蓝色，黄色，就是分面结果。
如果您的商品数据是采集的，存在大量不规范的子项，您只想显示结果数比较多的颜色子项，您可以在这里设置最大结果数，譬如：您设置了15，
那么颜色属性子项，最多显示15个

### 多语言支持

对于侧栏的属性过滤，包括：
- 商品的基本属性：价格，商品可用性，vendor
- 商品的规格属性：颜色，尺码等
- 商品的附加属性：材质，袖长，风格，领口等

对于在前台商城，专辑商品列表，搜索页面，显示的侧栏属性过滤部分，waimaoya都支持多语言显示，支持属性，以及子项的多语言显示。

### 智能专辑

waimaoya目前的专辑和商品的对应关系，是手动勾选的方式，通过专辑id和商品id进行对应，通过typesense，您可以通过商品的属性作为筛选条件，
动态的给专辑添加商品，譬如：商品标题包含dress的商品，商品价格大于100的商品，通过这种方式设置智能专辑的筛选条件，当商品满足这个条件，将自动的添加
到该专辑中。

1.由于mysql的搜索性能一般，智能专辑是目前的saas系统（譬如：shopify）普遍存在的功能，waimaoya没有开发这种功能，是受限于mysql的性能，通过typesense的搜索能力，
进而实现这种功能。

2.无论是手动分类，还是智能分类，在前台商城，都是通过typesense搜索工具来计算商品数据，而不是走mysql。对于独立站而言，商品数据增多，影响最大的就是搜索页面和专辑商品
列表页面，而商品详情页，首页等其他页面则影响不大，因此通过typesense搜索工具，弥补了这2个页面类型性能不足的短板，独立站的商品数据轻松上几十万商品，
甚至百万商品数据

3.在装修卡片中，有一部分的专辑类型的卡片，通过专辑来选择商品，这里有几点需要注意
- 这里的专辑选择器，只能使用手动类型的专辑（专辑选择器列表，进行了专辑类型过滤，只显示手动类型的专辑，不显示智能类型的专辑）
- 前台显示卡片内容，需要查询专辑商品列表数据，这个部分的数据计算是通过typsense搜索引擎计算的。（系统默认是mysql进行查询商品列表，启用typesense后，这部分数据的计算也是使用typesense）

4.商品编辑页面，选择专辑，在专辑选择器里面，只显示手动类型的专辑，不显示智能类型的专辑（因为智能类型的专辑不需要勾选，因此这里不需要做显示）

5.对于一些其他的部分，譬如：前台商城，优惠券主页的商品列表，满减主页的商品列表，需要指定商品，指定商品的类型有：全部商品，专辑商品，指定商品，
如果您使用的是专辑商品，目前的计算依然是mysql的方式计算的，因此，为了提高性能，您尽量使用指定商品，全部商品，尽量不要使用专辑商品（
专辑商品也可以使用，不过您的专辑里面的商品尽量少一些，如果这个专辑的商品几万甚至几十万，走mysql会很慢）

对于专辑部分，目前的逻辑大致就这些，建议您仔细参看这些内容。

### 商品数据自动同步

一.商品数据的变动，包括：

1.商品数据编辑保存
- 商品端后台，商品编辑保存
- excel导入商品
- openApi导入商品

当商品创建，或者商品更改主图的时候，则进行商品图片的同步，该过程会比较慢，因为有下载商品图片，生成base64编码的过程。
如果商品更新数据（没有更新商品主图），为了节省资源，则不更新商品图片，因此商品更新会速度比较快

2.商品的库存变动：
- 订单扣除库存
- 订单返还库存
- 商品可用性状态 availability

3.商品批量操作
- 商品批量编辑
- 商品批量上下架
- 商品批量软删除
- 商品回收站恢复商品
- 商品回收站批量删除商品

4.商品和专辑的对应关系
- 商品专辑批量添加商品
- 商品专辑批量删除商品

5.商品销量
- 订单支付后，计算商品的销量

二：商品数据自动同步

当您在配置中打开该选项（如下截图），则在商品数据变动（商品数据变动类型，包含上面的那些部分），则会自动更新到typesesnse

### price，vendor，availability字段

这三个字段，属于waimaoya系统本身就支持的，因此这三个字段的属性过滤，您需要在waimaoya系统中进行配置开启
- 进入商家端后台，打开菜单： `店铺` --> `菜单导航`
- 进入页面后，可以看到筛选器部分，点击按钮  `编辑筛选维度` 进行添加即可

### 特别说明

1.当您使用了typesense搜索，插件进行了开启，而且开启了商品自动同步，那么：
- 您不要开启`1688商品推荐`插件，因为1688的商品点击后，是即时下载的。
- 如果您开启了`1688商品推荐`插件，前台商城，商品详情页下面将会显示1688 api搜索推荐的商品，用户点击后，将会自动通过1688的api下载创建商品
- 1688的商品创建后，由于`typesense搜索`开启了`商品自动同步`, 需要将商品的数据，图片都推送到typesese，图片需要先下载，这个过程将非常慢
- 如果有多个语言，那么每个语言都单独推送，会非常慢。
- 因此，这种情况下，不要开启`1688商品推荐`插件。

### 服务器要求

typesense由于非常吃内存，因此不要将typesense和您的mysql安装到一个服务器，您需要单购一台服务器单独来安装typesense

typesense需要将数据全部加载到服务器的内存中，关于内存容量计算，参看：[服务器内存计算](https://typesense.org/docs/guide/system-requirements.html#choosing-ram)

### 安装typesense

我们推荐使用docker安装typesense
- 如果您没有技术运维，购买服务器后，可以联系我们进行安装部署`typesense`

您可以使用docker安装typesense，官网文档：[https://typesense.org/docs/guide/install-typesense.html#docker](https://typesense.org/docs/guide/install-typesense.html#docker)

一：安装docker

安装docker：https://docs.docker.com/engine/install/centos/#install-from-a-package

1.安装yum-utils包（提供yum-config-manager 实用程序）并设置存储库。

```
sudo yum install -y yum-utils
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
```

2.安装 Docker Engine、containerd 和 Docker Compose

```
sudo yum install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

3.开启自启动docker(重启服务器，docker自启动)

```
sudo systemctl enable docker
```

4.启动 Docker。

```
sudo systemctl start docker
```

二：docker 安装 typesense

守护模式启动
- 将下面的`api key`的值（也就是：`Hu52dws3224242as2AdxdE`）更改一下，然后直接执行下面即可
- 更改后的`api key`的值，您需要保存起来，这个是您请求typesense的密码，该字符串一定要长一些，这样更安全
- 如果不是本机访问（两个服务器，一个是waimaoya，一个是typesesne服务器，这种情况下需要外部请求），您需要将服务器的 8108 端口开放，否则将无法请求typesense
- 参数 `-d`代表守护模式启动
- 参数：`--restart unless-stopped` 表示除非手动停止，否则容器会在退出或重启时自动启动。

```
docker run -d --restart unless-stopped -p 8108:8108 -v/tmp/data:/data typesense/typesense:26.0 --data-dir /data --api-key=Hu52dws3224242as2AdxdE
```

三：docker常用命令

1.查看后台运行的容器

```
sudo docker ps
```

2.查看后台所有容器:

```
sudo docker ps -a
```

3.停止，启动 后台容器

```
docker stop happy_morse （NAMES 或 CONTAINER ID）
docker start happy_morse （NAMES 或CONTAINER ID）
```

4.更多命令参看：

…（完整内容见源文档）

### 搜索引擎

1.typesense是非常适合做电商的搜索引擎，详细参看关于搜索引擎typesense

2.typesense需要安装到自己的服务器上面，详细参看：Docker安装typesense

3.typesense安装后，您需要先进行配置，详细参看：Typesense配置

4.waimaoya对接typesense的功能详细说明，详细参看：Typesense功能详细说明


## 常见问题

- 问题：
- 问题不大。
- 问（一个分类下面有几万的商品），都会出现非常慢的情况，mysql的慢查询将拖累数据库，通过typesense可以非常好的解决这个问题，保证独立站店铺商品数据比较多的情况下有比较好的性能。typesense 的优点比较多，但毕竟需要单独安装一个搜索工具，而且需要给与分配足够的内存，因此，如果您的waimaoya跨境独立站的商品比较少，可以选择不上typesense，毕竟有一定的成本，根据自己的需求选择使用即可。
- 注意的是，您的服务器的端口一定要打开，可以外部访问。
- 问typesense的密码
- 问 Typesense 的端口（默认是 8108）。以下是一些基本的防火墙配置示例：
- 问
- 问 Typesense。示例如下：

## 相关功能

- [WaiMaoYa 商品附加属性](./prodattr.md) — 对商品增加更多的描述性属性

