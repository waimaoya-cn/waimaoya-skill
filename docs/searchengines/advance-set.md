# 搜索引擎-保存高级配置

> 路径：`POST /api/skill/addons-searchengines/advance-set`
> 保存搜索引擎插件的**高级配置**（同步字段配置），决定 mysql 中的哪些商品字段同步到 typesense。post 字段都是必填。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `is_image` | int | 是 | 同步图片：1开启，2关闭。关闭图片后将无法使用图片搜索 |
| `is_qty` | int | 是 | 同步库存：1开启，2关闭 |
| `is_spu` | int | 是 | 同步 SPU：1开启，2关闭 |
| `is_type` | int | 是 | 同步商品规格类型：1开启，2关闭 |
| `is_virtual_sales_count` | int | 是 | 同步虚拟销量：1开启，2关闭 |
| `is_sale_count` | int | 是 | 同步真实销量：1开启，2关闭 |
| `is_variants` | int | 是 | 同步 variants：1开启，2关闭 |
| `is_options` | int | 是 | 同步专辑商品规格图：1开启，2关闭。关闭后搜索功能将无法同步专辑商品规格图 |
| `is_sub_title` | int | 是 | 同步副标题：1开启，2关闭。关闭后搜索功能将无法搜索副标题 |
| `is_body_html` | int | 是 | 同步商品描述：1开启，2关闭。关闭后搜索功能将无法搜索商品描述 |
| `is_short_description` | int | 是 | 同步商品列表描述：1开启，2关闭。关闭后搜索功能将无法搜索商品列表描述 |

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，保存成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：post 字段都是必填，建议先调用 [搜索引擎-获取高级配置](./advance-get.md) 获取当前配置，修改后再提交。
2. 字段开启后，商品数据同步到 typesense 搜索引擎将同步开启的字段，关闭的字段将不同步。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-searchengines/advance-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "is_image": 1,
  "is_qty": 1,
  "is_spu": 1,
  "is_type": 1,
  "is_virtual_sales_count": 1,
  "is_sale_count": 1,
  "is_variants": 1,
  "is_sub_title": 1,
  "is_body_html": 1,
  "is_short_description": 1,
  "is_options": 1
}'
```
