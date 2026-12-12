# sku批量生成（generatesku）

> 分类：plugin ｜ 关键词：sku批量生成、批量生成商品的sku、SKU批量生成

> 店铺类型：B2C / B2B ｜ 类型：基础应用 ｜ addons_type=1

## 功能简介

批量生成商品的sku

## 如何进入

| 页面路径 | 菜单名称 |
|------|------|
| `/addons/generatesku` | SKU批量生成 |

## 操作步骤

### 商品SKU批量生成

对于系统商品，商品的每个变体规格，都可以填写sku，用户可能导入商品，或者其他的原因，没有生成商品的sku，在某些营销平台，或者其他的用途，需要
商品有sku数据，您可以使用该插件，进行商品sku的生成

点击生成任务按钮后，可以前往task任务管理，查看脚本处理进度

### 商品库存csv更新

在系统中，通过表格的方式进行库存的更新

1.导入表格
- 请按规范填写表格，仅支持 CSV 格式文件
- 通过CSV表格更新库存，采用的库存覆盖值的方式（而不是在原来的库存基础上累加累减）
- 上传的文件尽量在10MB之内
- 导入商品的csv表格文件，文件编号必须是UTF-8格式
- 对于表格，使用wps，excel软件编辑表格后，文件格式可能会被改为GB2312，这种情况下，您需要更改文件编码格式，然后再上传csv文件，否则将导入失败
- 您可以使用使用openoffice编辑csv，来解决UTF-8格式编码问题：[waimaoya 如何使用openoffice编辑csv](../misc/faq.md)

2.使用openoffice下载示例表格，编辑后，导入更新即可，等待task执行


## 常见问题

- 问题：[waimaoya 如何使用openoffice编辑csv](../misc/faq.md)

## 相关功能

- [waimaoya 如何使用openoffice编辑csv](../misc/faq.md) — waimaoya如何设置logo，以及背景图

