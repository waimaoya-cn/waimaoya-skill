# 订单强化召回-召回活动-消息-详情

> 路径：`GET /api/skill/addons-emailrecall/get-activities-message-info`
> 获取订单强化召回**单个活动消息**的详细信息（按消息 ID）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `message_id` | int | 是 | 消息 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 32,
    "shop_id": 15,
    "name": "342332423",
    "activities_id": 25,
    "c_date_time_type": 2,
    "c_date_time": 60,
    "c_activities_email_opened": 3,
    "type": 1,
    "template_id": 14,
    "coupon_code": "AUTO",
    "discount": "2121213231",
    "is_send_end_activities": 2,
    "created_at": "2026-08-07 11:22:00",
    "updated_at": "2026-08-07 11:52:55"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 活动消息详细信息 |
| `data.id` | int | 消息 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.name` | string | 消息名称 |
| `data.activities_id` | int | 所属活动 ID |
| `data.c_date_time_type` | int | 时间间隔类型：1距离订单创建时间，2距离订单更新时间 |
| `data.c_date_time` | int | 时间间隔（分钟） |
| `data.c_activities_email_opened` | int | 消息条件：1已参与活动，2未参与活动，3无限制 |
| `data.type` | int | 消息类型：1邮件类型，2短信类型 |
| `data.template_id` | int | 消息模版 ID |
| `data.coupon_code` | string | 优惠券券码 |
| `data.discount` | string | 优惠金额（如 33% OFF） |
| `data.is_send_end_activities` | int | 是否结束活动：1发送后结束营销活动，2发送后不结束营销活动 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. `message_id` 为消息 ID，可通过 [订单强化召回-召回活动-消息-列表](./activities-message-list.md) 接口获取。
2. 编辑消息时，建议先调用本接口获取完整数据，修改后再通过 [订单强化召回-召回活动-消息-保存](./activities-message-save.md) 接口提交（全量更新）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-activities-message-info?message_id=32' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
