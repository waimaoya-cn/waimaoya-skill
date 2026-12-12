# 订单强化召回-消息模版-删除

> 路径：`POST /api/skill/addons-emailrecall/delete-template`
> 删除订单强化召回的**消息模版**（按 template_ids 批量删除）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `template_ids` | array | 是 | 消息模版 ID 数组，如 `[2]` |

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

1. `template_ids` 支持批量删除，可传入多个消息模版 ID。
2. 消息模版 ID 可通过 [订单强化召回-消息模版-列表](./message-template-list.md) 接口获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-emailrecall/delete-template' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "template_ids": [2]
}'
```
