# 限时促销-已勾选商品

> 路径：`POST /api/skill/addons-seckill/get-selected-product-ids`
> 适用范围选择**指定商品**时，点击按钮弹窗显示商品列表，通过该 api 查询哪些商品被其他的促销活动占用了，进行返回。

> 该 api 返回的是：**已经参与了其他活动的商品数据**。参加了其他促销活动的商品（还需要看促销获取时间是否有重叠），不可以参加其他的限时促销活动。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `begin_at` | string | 是 | 活动开始时间，格式 `YYYY-MM-DD HH:mm:ss` |
| `end_at` | string | 是 | 活动结束时间，长期有效时传空字符串 |
| `is_long_time` | int | 是 | 是否长期有效：1长期有效，2非长期有效 |
| `product_ids` | array | 是 | 商品 ID 数组（弹窗列表中的商品 id） |
| `id` | int | 否 | 当前活动 ID（编辑已有活动时传，排除自身） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "selected_product_ids": []
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 查询结果 |
| `data.selected_product_ids` | array | 已参与其他促销活动的商品 ID 数组（为空表示没有冲突商品） |
| `message` | string | 提示信息 |

## 注意

1. 该接口用于**指定商品**（product_type=3）场景下检查商品是否被其他促销活动占用。
2. 参加了其他促销活动的商品（且促销时间有重叠）不可以参加当前的限时促销活动，前端需要将这些商品标记/禁用。
3. 商品没有划线价格（compare_at_price）时也无法参与促销活动。
4. 查询失败时返回 `code=106501010`（get selected product ids fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-seckill/get-selected-product-ids' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "begin_at": "2024-05-23 11:14:23",
  "end_at": "2026-05-16 09:26:59",
  "is_long_time": 2,
  "product_ids": [7150, 7149, 7148, 7147, 7146, 7145, 7144, 7143, 7142, 7141, 7140],
  "id": 57
}'
```
