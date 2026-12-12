# 采集shopify导出csv（cjshopifycsv）

> 分类：plugin ｜ 关键词：导出csv表格文件、shopify采集

> 店铺类型：B2C / B2B ｜ 类型：同步工具 ｜ addons_type=1

## 功能简介

采集shopify店铺商品数据，导出csv表格文件

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/shopifycsv/setting` | shopify采集 |

## 操作步骤

### 说明

> 通过shopify的域名，进行shopify的全站商品数据采集，采集后的商品数据，不导入f ecify 系统，而是直接生成shopify格式的csv表格，
> 您可以将这个表格导入到其他的shopify站点，或者其他的商城系统

### 采集shopify导出csv

1.如果这个店铺，是您自己的，那么您可以使用shopify的api，采集商品数据，专辑，自定义页面等，详细参看：[WaiMaoYa Shopify数据同步](./shopify.md)
，该方式需要使用api key，通过api的方式同步数据

2.如果这个店铺是别人的，您想将商品数据采集到您的商品库，您可以使用插件：[采集shopify](./cjshopify.md)

3.如果这个店铺是别人的，您想将商品数据采集到csv表格，导入到其他的支持shopify表格的系统，您可以使用当前插件功能

譬如填写：`https://www.ofina.net`  （这个站点是shopify的站点）

锚文本链接：
- 去除锚文本链接：采集的shopify的商品，商品描述中如果有锚文本链接，那么自动去除
- 保留锚文本链接：采集的shopify的商品，商品描述中如果有锚文本链接，那么将保留

商品描述图片：
- 去除商品描述图片：采集的shopify的商品，商品描述中图片链接是原有站点的，勾选该选项，将去除掉图片标签内容
- 保留商品描述图片：采集的shopify的商品，商品描述中图片链接是原有站点的，勾选该选项，将保留掉图片标签内容

填写后提交，即可进入task任务采集，等待脚本执行即可。该方式只采集商品数据，不支持采集专辑，自定义页面这些数据。

4.下载csv表格

任务task执行后，您可以前往task管理页面，查看task是否执行完成，完成后，将可以下载csv表格（如果task没有执行完成，那么将无法下载csv表格）


## 常见问题

（暂无常见问题记录）

## 相关功能

- [WaiMaoYa Shopify数据同步](./shopify.md) — 同步shopify数据到waimaoya，包括订单，产品，用户等数据
- [采集shopify](./cjshopify.md) — 采集shopify店铺的商品数据，同步到商城

