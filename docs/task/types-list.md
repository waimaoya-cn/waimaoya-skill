# Task-类型列表

> 路径：`GET /api/skill/task/task-types`
> 此接口用于获取所有 Task（计划任务）的类型列表，返回各类型的多语言文本和对应 `code` 值。

## 请求参数

无参数。 ---

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Array[Object] | Task 类型列表 |
| `code` | int | 类型值 |
| `text` | string | 默认文本 |
| `cn` | string | 中文名称 |
| `tw` | string | 繁体中文名称 |
| `en` | string | 英文名称 |

## 附加表格（枚举/配置）

| code | cn | en |
|------|-----|-----|
| `1` | 数据批量翻译 | Data batch translation |
| `2` | SHOPIFY同步数据 | SHOPIFY SYNC DATA |
| `3` | 云存储同步 | Cloud storage sync |
| `4` | excel批量导入产品 | Import products in batches via Excel |
| `5` | 生成sitemap | Generate sitemap |
| `6` | 生成 feed | Generate feed |
| `7` | shopify excel批量导入产品 | Import products via Shopify excel files |
| `8` | 店铺复制 | Store Copy |
| `9` | 批量编辑 | Batch Edit |
| `10` | 博客自动生成 | Blog automatic generation |
| `11` | 浏览器桌面通知 | Browser desktop notifications |
| `12` | 店小秘 excel批量导入产品 | Dianxiaomi Excel batch import products |
| `13` | 店铺数据同步 | Store data synchronization |
| `14` | 评论自动生成 | Comments automatically generated |
| `15` | excel批量导入产品评论 | Import product reviews in bulk via excel file |
| `16` | 附件图片文件清理 | Attachment image file cleaning |
| `17` | 搜索引擎同步商品数据 | Search engine synchronization product data |
| `18` | SKU批量生成 | SKU batch generation |
| `19` | S3图片批量resize | S3 image batch resize |
| `20` | 图片翻译 | Image translate |
| `21` | 图片抠图去背景 | Image background remove |
| `22` | shopify采集商品数据 | Shopify collects product data |
| `23` | 商品网络图转本地 | web image sync local |
| `24` | shopify采集导出csv | Shopify collects product export csv |
| `25` | AI商品描述生成 | AI generated product description |
| `26` | 批量设置商品角标 | Batch set Product Badge |
| `27` | AI商品meta生成 | AI generated product meta |
| `28` | 商品库存csv更新 | Product Qty Csv Sync |
| `29` | AI商品title生成 | AI generated product title |
| `30` | 1688商品价格和库存同步 | 1688 sync product price and qty |
| `31` | 商品图片转换webp格式 | product image convert to webp |
| `32` | AI商品-数据处理 | AI Prouduct Data |
| `33` | AI商品-同步当前店铺 | AI Prouduct Sync Current Store |
| `34` | AI商品-同步其他店铺 | AI Prouduct Sync Other Store |
| `35` | AI商品-图片组生成商品 | AI Image group generate product data |
| `36` | 商品图片生成视频 | Product image generate video |
| `37` | 商品智能拼图 | Product image merge |
| `38` | AI企信补全 | AI企信补全 |
| `39` | AI企新挖掘 | AI企新挖掘 |
| `40` | AI智能创图 | AI Smart Drawing |
| `41` | 店铺彻底销毁 | Shop Destroy |
| `42` | Mambasms初始数据同步 | Mambasms init data sync |
| `43` | Omnisend初始数据同步 | Omnisend init data sync |
| `44` | simprosysapis商品数据同步 | Omnisend product data sync |

## 注意
1. 主要用于 Task 列表页面按类型筛选时的下拉框数据源
2. `code` 为用于筛选查询的值

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/task/task-types' \
--header 'skill-access-token: {your-skill-access-token}'
```
