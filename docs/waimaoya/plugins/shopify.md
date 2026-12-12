# shopify数据同步（shopify）

> 分类：plugin ｜ 关键词：shopify数据同步、包括订单、产品、用户等数据、Shopify配置、批量同步

> 店铺类型：B2C ｜ 类型：同步工具 ｜ addons_type=1

## 功能简介

同步shopify数据到waimaoya，包括订单，产品，用户等数据

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/shopify/setting` | Shopify配置 |
| `/addons/shopify/task` | 批量同步 |

## 操作步骤

### 说明

> 将shopify的数据（商品数据，商品专辑，博客专辑，博客文章，自定义页面）同步到waimaoya中

### shopify配置

将shopify的信息填写配置

1.如果使用Rest api: 则参看：[shopify店铺，获取token](../ops/shopify.md)
- 注意：rest api，如果您之前开通了，那么继续使用是没问题的
- 如果您之前没有开通，2025年后shopify不支持开启 Rest api的应用了，您需要使用：Graphql api
- 关于这个部分的详细描述，参看：https://shopify.dev/docs/apps/build/graphql/migrate
- 因此该部分是给老用户使用的api方式

2.如果使用Graphql api，则参看：[shopify店铺，获取graphql clientId和secret](../ops/shopify.md)
- 这是目前推荐使用的方式，官方api：https://shopify.dev/docs/api/admin-graphql/latest

！！！！推荐使用 2.Graphql api ！！！！！！！

！！！！推荐使用 2.Graphql api ！！！！！！！

！！！！推荐使用 2.Graphql api ！！！！！！！

### 批量同步

目前shopify的数据，包括：
- 商品数据
- 商品专辑
- 博客专辑
- 博客文章
- 自定义页面（Page页）

注意：
- 1.商品专辑和商品的对应关联关系，也会同步过来
- 2.博客专辑和博客文章的对应关联关系，也会同步过来

您可以选择需要同步的数据，然后点击`创建批量任务`，将shopify的数据同步到waimaoya里面

任务创建后, 您可以到 `TASK管理` 查看任务详情

注意：
- 1.因为task是通过cron计划任务执行的，因此，会存在1分钟的延迟，如果您还有其他正在执行的任务，需要等待其他的任务执行完成，才能执行您刚添加的任务。
- 2.同步shopify，如果使用国内的服务器，会存在网络的问题，经常出现超时现象，请使用国外的服务器。


## 常见问题

- 注意：rest api，如果您之前开通了，那么继续使用是没问题的
- 注意：
- 问题，经常出现超时现象，请使用国外的服务器。

## 相关功能

- [shopify店铺，获取token](../ops/shopify.md) — Shopify店铺，获取graphql clientId和secret

