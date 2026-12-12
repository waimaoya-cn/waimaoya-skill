# 订单强化召回-召回活动-消息-删除

> 路径：`POST /api/skill/addons-emailrecall/delete-activities-message`
> 删除订单强化召回的**活动消息**（按 message_ids 批量删除）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `message_ids` | array | 是 | 消息 ID 数组，如 `[33]` |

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
| `data` | array | 返回数据，删除成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. `message_ids` 支持批量删除，可传入多个消息 ID。
2. 消息 ID 可通过 [订单强化召回-召回活动-消息-列表](./activities-message-list.md) 接口获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-emailrecall/delete-activities-message' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "message_ids": [33]
}'
```
