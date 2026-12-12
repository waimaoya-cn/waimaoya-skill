# 限时促销-已勾选商品专辑

> 路径：`POST /api/skill/addons-seckill/get-selected-collection-ids`
> 适用范围选择**商品专辑**时，点击按钮弹窗显示专辑列表，通过该 api 查询哪些专辑被其他的促销活动占用了，进行返回。

> 该 api 返回的是：**已经参与了其他活动的商品专辑 id**。参加了活动的商品专辑（还需要看促销获取时间是否有重叠），不可以参加其他的限时促销活动。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `begin_at` | string | 是 | 活动开始时间，格式 `YYYY-MM-DD HH:mm:ss` |
| `end_at` | string | 是 | 活动结束时间，长期有效时传空字符串 |
| `is_long_time` | int | 是 | 是否长期有效：1长期有效，2非长期有效 |
| `collection_ids` | array | 是 | 商品专辑 ID 数组（弹窗列表中的专辑 id） |
| `id` | int | 否 | 当前活动 ID（编辑已有活动时传，排除自身） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "selected_collection_ids": []
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 查询结果 |
| `data.selected_collection_ids` | array | 已参与其他促销活动的商品专辑 ID 数组（为空表示没有冲突专辑） |
| `message` | string | 提示信息 |

## 注意

1. 该接口用于**商品专辑**（product_type=2）场景下检查专辑是否被其他促销活动占用。
2. 参加了其他促销活动的专辑（且促销时间有重叠）不可以参加当前的限时促销活动，前端需要将这些专辑标记/禁用。
3. 专辑列表可通过 [商品专辑-列表](../collections/list.md) 获取。
4. 查询失败时返回 `code=106501011`（get selected collection ids fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-seckill/get-selected-collection-ids' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "begin_at": "2024-05-23 11:14:23",
  "end_at": "2026-05-16 09:26:59",
  "is_long_time": 2,
  "collection_ids": [403, 402, 401, 400, 399, 398, 397, 396, 395, 394, 393, 392, 391, 390],
  "id": 57
}'
```
