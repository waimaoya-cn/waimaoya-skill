# 限时促销-得到专辑下的商品列表

> 路径：`POST /api/skill/addons-seckill/get-selected-collection-product-ids`
> 商品专辑场景下，选择专辑后，前端将选择的专辑 id 汇总比较提交到该 api，该 api 返回商品 ids 数组。前端拿到商品 ids 数组后，调用 [限时促销-得到商品列表](./get-product-list.md) 获取相应的商品数据。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `begin_at` | string | 是 | 活动开始时间，格式 `YYYY-MM-DD HH:mm:ss` |
| `end_at` | string | 是 | 活动结束时间，长期有效时传空字符串 |
| `is_long_time` | int | 是 | 是否长期有效：1长期有效，2非长期有效 |
| `collection_ids` | array | 是 | 商品专辑 ID 数组（勾选的专辑 id） |
| `id` | int | 否 | 当前活动 ID（编辑已有活动时传，排除自身） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "collection_product_ids": [
      6112,
      6113,
      6824,
      6826,
      6828,
      6829,
      6831,
      6832,
      6837,
      6842,
      7093,
      7079,
      7053,
      7056,
      7054,
      7055,
      7041,
      7078,
      7077,
      7092
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 查询结果 |
| `data.collection_product_ids` | array | 专辑对应的商品 ID 数组 |
| `message` | string | 提示信息 |

## 注意

1. 该 api 通过专辑 id 查询商品 ids 数组，将出现在其他促销活动的商品 id 进行了删除，**但是对于没有划线价格的商品并没有清除，需要前端清除这些商品**（没有划线价的商品无法做限时促销）。
2. 拿到商品 ids 数组后，需要调用 [限时促销-得到商品列表](./get-product-list.md) 获取相应的商品数据。
3. 系统的商品专辑列表数据可通过 [商品专辑-列表](../collections/list.md) 获取。
4. 查询失败时返回 `code=106501011`（get selected collection ids fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-seckill/get-selected-collection-product-ids' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "begin_at": "2024-05-23 11:14:23",
  "end_at": "2026-05-16 09:26:59",
  "is_long_time": 2,
  "collection_ids": [402, 401],
  "id": 57
}'
```
