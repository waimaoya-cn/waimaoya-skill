# simprosysapis（simprosysapis）

> 分类：plugin ｜ 关键词：且Feed生成能力更强大、基础配置、数据同步

> 店铺类型：B2C ｜ 类型：营销推广 ｜ addons_type=1

## 功能简介

同步商品与订单至Simprosys，即可自动生成多平台Feed，且Feed生成能力更强大

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/simprosysapis/config` | 基础配置 |
| `/addons/simprosysapis/task` | 数据同步 |

## 操作步骤

### Simprosysapis

1.关于Simprosysapis
- 官网：https://simprosysapis.com/
- 将商品数据同步到Simprosysapis，即可在Simprosysapis生成google，bing，meta，klaviyo等平台的feed

2.color的值长度限制,我们进行了处理
- 总长度最大100
- 如果color是`/`隔开的多个值,譬如：`white/blue`, 那个每个隔开的子项的长度不能超过40（`white`和`blue`的长度，都小于40）
- 我们对color进行了处理，如果值不合法，则字符串进行截取

3.商品availability属性：

库存状态如下：
1.不追踪库存
2.追踪库存：
- 2.1没有库存继续售卖
- 2.2没有库存，缺货
- 2.3没有库存，直接下架

结果：
- 对于`1`和`2.1`： availability的值是：`in_stock`
- 对于`2.2`和`2.3`： 如果库存`qty>0` , 则availability的值是：`in_stock`；如果库存`qty<=0` , 则availability的值是：`out_of_stock`

4.变体sku
- 最大长度70，如果超出，则会被截取前70个字符

5.变体库存
- 该选型没有同步到Simprosysapis
- 通过availability的值，库存状态就够了

### Simprosysapis开通

1.前往官网：https://simprosysapis.com/
- 可以使用google账号直接登录

2.登录后，创建store（店铺）

**！！！在上面的store列表中，有几个我们已经创建好的店铺，在第一列，我们可以看到`StoreId`，这个就是`simprosysapis shop id`**

点击创建店铺按钮后，

填写信息，提交

3.使用google账号登录

4.绑定GMC

5.获取API凭证

6.最后需要注意的是，服务器IP需要配置上，否则无法同步商品数据
- 如果您使用了代理，那么需要将代理的IP提交
- 在IP白名单的，才可以请求api同步商品数据，否则将会被拒绝

### Simprosysapis配置

1.拿到了client id和 client secret，那么到商家端后台进行配置
- 商家端后台，进入Simprosysapis插件
- 将client id和client secret配置
- 填写：Simprosysapis shop id
- 插件状态进行开启
- webhook状态开启，您还需要将webhook插件进行开启状态，否则将无法使用webhook即时更新商品数据，开启后，当您创建商品，订单发货，将自动同步数据到Simprosysapis

Simprosysapis shop id
- 创建好的店铺，storeId就是Simprosysapis shop id

2.历史数据同步
- 建议您先把独立站的商品全部弄完，以后没有太大的变动，在执行同步操作
- 提交task即可将商品数据同步到Simprosysapis
- 该task只同步历史的商品数据

3.即时数据同步
- 触发事件：商品创建，商品更新，商品删除，已支付订单进行发货操作
- 需要开启webhook配置，以及webhook插件进行开启
- 该同步是一个一个的商品数据进行同步，您更新一个商品数据，将执行一次api请求同步
- 因此，建议您将所有的商品数据整理完，然后进行task将商品数据同步到Simprosysapis，然后再开启webhook状态
- 否则，将耗费很多资源（因为webhook的方式，是一个一个的商品数据进行即时同步，而不是批量同步）

4.您也可以不开启webhook状态
- 商品task同步，支持全部商品，也支持勾选商品，因此您可以阶段性的，通过手动提交task同步（需要记录好哪些商品数据）
- 您也可以开启webhook，当更新一个商品操作，将请求一次api，会带来一定的服务器开销（不过还好）

5.网站建设处理，需要批量导入大量商品，这个时候，您先关闭插件，关闭webhook配置，
当商品数据处理完成后，然后执行task同步历史商品数据，然后打开webhook状态，以及开启webhook插件，即可，这个是一个正规的操作步骤、

6.数据同步到Simprosysapis，您就可以在Simprosysapis做feed文件处理了


## 常见问题

- 注意的是，服务器IP需要配置上，否则无法同步商品数据
