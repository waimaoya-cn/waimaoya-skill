# 订单强化召回-召回活动-消息-列表

> 路径：`GET /api/skill/addons-emailrecall/get-activities-message-list`
> 获取订单强化召回**指定召回活动下的消息列表**（按活动 ID）。一个召回活动包含多个消息（邮件/短信），各个消息按照不同的时间自动发送。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `activities_id` | int | 是 | 活动 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "message": [
      {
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
      }
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.message` | array | 活动消息列表 |
| `data.message[].id` | int | 消息 ID |
| `data.message[].shop_id` | int | 店铺 ID |
| `data.message[].name` | string | 消息名称 |
| `data.message[].activities_id` | int | 所属活动 ID |
| `data.message[].c_date_time_type` | int | 时间间隔类型：1距离订单创建时间，2距离订单更新时间 |
| `data.message[].c_date_time` | int | 时间间隔（分钟），与 c_date_time_type 搭配使用 |
| `data.message[].c_activities_email_opened` | int | 消息条件：1已参与活动，2未参与活动，3无限制 |
| `data.message[].type` | int | 消息类型：1邮件类型，2短信类型 |
| `data.message[].template_id` | int | 消息模版 ID |
| `data.message[].coupon_code` | string | 优惠券券码 |
| `data.message[].discount` | string | 优惠金额（如 33% OFF） |
| `data.message[].is_send_end_activities` | int | 是否结束活动：1发送后结束营销活动，2发送后不结束营销活动 |
| `data.message[].created_at` | string | 创建时间 |
| `data.message[].updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. `activities_id` 为活动 ID，可通过 [订单强化召回-召回活动-列表](./activities-list.md) / [订单强化召回-召回活动-详情](./activities-info.md) 获取。
2. 完整的字段说明见 [订单强化召回-召回活动-消息-保存](./activities-message-save.md) 文档。
3. 查看单个消息详情使用 [订单强化召回-召回活动-消息-详情](./activities-message-info.md) 接口（按 message_id）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-activities-message-list?activities_id=25' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
