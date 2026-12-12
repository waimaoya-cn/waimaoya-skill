# shopify

> 分类：ops ｜ 关键词：shopify、Shopify店铺、获取graphql、shopify店铺、获取token

## Shopify店铺，获取graphql clientId和secret

### Shopify店铺，获取graphql clientId和secret

一：资料

自 2024 年 10 月 1 日起，REST 管理 API 已成为旧版 API。所有应用和集成都应使用GraphQL 管理 API构建。请继续阅读，了解如何从 REST 管理 API 迁移到 GraphQL 管理 API。

1.关于 REST 到 GraphQL 的迁移：https://shopify.dev/docs/apps/build/graphql/migrate

2.api：https://shopify.dev/docs/api/admin-graphql/latest

通俗的说，以前的shopify店铺，如果创建的rest api，还是可以用的，2024年10月后只能创建graphql api应用

因此，waimaoya对graphql api进行了支持

二：获取client ID 和 secret

…（完整内容见源文档）


## shopify店铺，获取token

### 说明

> 将shopify的产品，专辑，博客等数据同步到waimaoya，需要先获取shopify的token

### 获取shopify的token信息

1.进入shopify后台，点击左下角的 `Settings`, 进入设置

2.点击左侧菜单 Apps and sales channels，页面刷新后，点击develop apps

3.点击按钮 Allow custom app development，完成后，点击右上角的create an app

4.点击create an app后，会弹框，输入您的App Name

5.创建后，如下图，点击configuration, 在all栏目下面，勾选权限
- read_online_store_pages
- read_product_listings
- read_products
- read_content

如下图：

勾选完成后，保存（如果您感觉对应费劲，那就把上面出现的选项全部勾选，保证充足的权限）

…（完整内容见源文档）

