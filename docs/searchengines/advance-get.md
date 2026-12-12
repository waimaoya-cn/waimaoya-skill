# 搜索引擎-获取高级配置

> 路径：`GET /api/skill/addons-searchengines/advance-get`
> 获取搜索引擎插件的**高级配置**（同步字段配置），即 mysql 中的商品字段同步到 typesense 的开启状态。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "is_image": 1,
    "is_qty": 1,
    "is_spu": 1,
    "is_type": 1,
    "is_virtual_sales_count": 1,
    "is_sale_count": 1,
    "is_variants": 1,
    "is_options": 1,
    "is_sub_title": 1,
    "is_body_html": 1,
    "is_short_description": 1
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 高级配置信息（同步字段开关） |
| `data.is_image` | int | 同步图片：1开启，2关闭。关闭图片后将无法使用图片搜索 |
| `data.is_qty` | int | 同步库存：1开启，2关闭 |
| `data.is_spu` | int | 同步 SPU：1开启，2关闭 |
| `data.is_type` | int | 同步商品规格类型：1开启，2关闭 |
| `data.is_virtual_sales_count` | int | 同步虚拟销量：1开启，2关闭 |
| `data.is_sale_count` | int | 同步真实销量：1开启，2关闭 |
| `data.is_variants` | int | 同步 variants：1开启，2关闭 |
| `data.is_options` | int | 同步专辑商品规格图：1开启，2关闭。关闭后搜索功能将无法同步专辑商品规格图 |
| `data.is_sub_title` | int | 同步副标题：1开启，2关闭。关闭后搜索功能将无法搜索副标题 |
| `data.is_body_html` | int | 同步商品描述：1开启，2关闭。关闭后搜索功能将无法搜索商品描述 |
| `data.is_short_description` | int | 同步商品列表描述：1开启，2关闭。关闭后搜索功能将无法搜索商品列表描述 |
| `message` | string | 提示信息 |

## 注意

1. 字段开启后，商品数据同步到 typesense 搜索引擎将同步开启的字段，关闭的字段将不同步。
2. 保存配置使用 [搜索引擎-保存高级配置](./advance-set.md) 接口（post 字段都是必填）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/advance-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
