# 订单强化召回-营销订单-详细

> 路径：`GET /api/skill/addons-emailrecall/order-info`
> 获取订单强化召回**单个营销订单**的详细信息（按营销订单 ID），包含订单匹配的活动、已发送的活动消息（含消息模版）、以及消息发送日志（时间轴）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 营销订单 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 1505,
    "shop_id": 15,
    "order_id": 6560,
    "order_number": "ORDER_NUMBER_FROM_API",
    "activities_id": 17,
    "status": 1,
    "payment_status": 1,
    "type": 1,
    "is_email_open": 2,
    "updated_at": "2026-08-02 22:07:07",
    "created_at": "2026-07-31 23:46:59",
    "messages": [
      {
        "id": 13290,
        "shop_id": 15,
        "order_activities_id": 1505,
        "order_id": 6560,
        "activities_id": 17,
        "message_id": 11,
        "is_open": 2,
        "status": 1,
        "created_at": 1785679627,
        "updated_at": 1785679627,
        "message": {
          "id": 11,
          "shop_id": 15,
          "name": "发送11",
          "activities_id": 17,
          "c_date_time_type": 1,
          "c_date_time": 0,
          "c_activities_email_opened": 2,
          "type": 1,
          "template_id": 7,
          "coupon_code": "U6XVYP66",
          "discount": "30",
          "is_send_end_activities": 2,
          "created_at": 1702219611,
          "updated_at": 1702257143,
          "template": {
            "id": 7,
            "shop_id": 15,
            "type": 1,
            "name": "20小时候发送的邮件",
            "email_subject": "you have a pending order",
            "email_body_html": "<table id=\"content_table\" ...>...</table>",
            "sms_body": null,
            "sms_component_info": "{\"sign_name\":\"示例公司\",\"template_code\":\"SMS_TEMPLATE_FROM_PROVIDER\"}",
            "note": "111111",
            "created_at": 1702080746,
            "updated_at": 1702116031
          }
        }
      }
    ],
    "logs": [
      {
        "id": 9540,
        "shop_id": 15,
        "activities_id": 17,
        "order_id": 6560,
        "info": "订单【ORDER_NUMBER_FROM_API】【营销活动】【活动消息】已创建订单营销活动消息",
        "created_at": 1785679627,
        "updated_at": 1785679627
      },
      {
        "id": 9535,
        "shop_id": 15,
        "activities_id": 17,
        "order_id": 6560,
        "info": "订单【ORDER_NUMBER_FROM_API】【营销活动】已创建",
        "created_at": 1785512819,
        "updated_at": 1785512819
      }
    ],
    "activities": {
      "id": 17,
      "shop_id": 15,
      "name": "无线匹配",
      "position": 2,
      "status": 1,
      "payment_status": 1,
      "is_end_pending_order": 1,
      "type": 1,
      "c_country_code": "",
      "c_language_code": "",
      "c_currency_code": "",
      "c_order_amount_min": "0.00",
      "c_order_amount_max": "0.00",
      "c_order_history_count_min": 0,
      "c_order_history_count_max": 0,
      "c_order_history_amount_min": "0.00",
      "c_order_history_amount_max": "0.00",
      "c_order_history_first_create_begin": 0,
      "c_order_history_first_create_end": 0,
      "c_order_history_last_create_begin": 0,
      "c_order_history_last_create_end": 0,
      "c_throw_order_time_interval": 1,
      "c_order_product_type": 3,
      "c_order_product_ids": "",
      "max_time": 30,
      "created_at": 1702217307,
      "updated_at": 1774234851
    }
  },
  "message": "success"
}
```

> 说明：`messages[].message.template.email_body_html` 为完整 html 邮件模版，示例中省略。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 营销订单详细信息 |
| `data.id` | int | 营销订单 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.order_id` | int | 商城订单 ID |
| `data.order_number` | string | 订单编号 |
| `data.activities_id` | int | 匹配的营销活动 ID |
| `data.status` | int | 活动状态（初始/进行中/已结束/强制结束/已取消，详见 [订单强化召回-营销订单-列表](./order-list.md) 状态说明） |
| `data.payment_status` | int | 订单支付状态：1未支付，2已支付 |
| `data.type` | int | 营销活动类型。**新数据固定为 0**（后端根据活动消息自动确定），旧数据中可能出现 1邮件/2短信/3混合 |
| `data.is_email_open` | int | 邮件是否打开：1已打开，2未打开 |
| `data.updated_at` | string | 更新时间 |
| `data.created_at` | string | 创建时间 |
| `data.messages` | array | 该营销订单发送的活动消息记录列表 |
| `data.messages[].id` | int | 订单营销活动消息记录 ID |
| `data.messages[].shop_id` | int | 店铺 ID |
| `data.messages[].order_activities_id` | int | 营销订单 ID（即 data.id） |
| `data.messages[].order_id` | int | 商城订单 ID |
| `data.messages[].activities_id` | int | 营销活动 ID |
| `data.messages[].message_id` | int | 活动消息 ID |
| `data.messages[].is_open` | int | 邮件是否打开：1已打开，2未打开 |
| `data.messages[].status` | int | 消息发送状态 |
| `data.messages[].created_at` | int | 创建时间（时间戳） |
| `data.messages[].updated_at` | int | 更新时间（时间戳） |
| `data.messages[].message` | object | 活动消息详情（字段同 [订单强化召回-召回活动-消息-详情](./activities-message-info.md)） |
| `data.messages[].message.template` | object | 消息模版详情（字段同 [订单强化召回-消息模版-详细](./message-template-info.md)） |
| `data.logs` | array | 营销订单日志（时间轴），按时间倒序 |
| `data.logs[].id` | int | 日志 ID |
| `data.logs[].shop_id` | int | 店铺 ID |
| `data.logs[].activities_id` | int | 营销活动 ID |
| `data.logs[].order_id` | int | 商城订单 ID |
| `data.logs[].info` | string | 日志内容（如"订单【订单号】【营销活动】已创建"） |
| `data.logs[].created_at` | int | 创建时间（时间戳） |
| `data.logs[].updated_at` | int | 更新时间（时间戳） |
| `data.activities` | object | 匹配的营销活动详细信息（字段同 [订单强化召回-召回活动-详情](./activities-info.md)） |
| `message` | string | 提示信息 |

## 注意

1. `id` 为营销订单 ID，可通过 [订单强化召回-营销订单-列表](./order-list.md) 接口获取。
2. `logs` 为营销订单的详细日志（时间轴），可查看订单匹配了哪些邮件、消息，以及邮件和短信的发送情况、订单打开交互情况等。
3. `messages[].message.template` 嵌套了消息模版详情（含邮件标题、邮件内容 html、短信组件信息等）。
4. 营销订单创建逻辑及状态说明详见 [插件：订单强化召回](../emailrecall.md) 的"营销订单"部分。

> **补充**：`data.messages[].message.template.sms_component_info` 在返回中可能为 JSON 字符串（如 `{"sign_name":"xxx","template_code":"SMS_xxx"}`），解析时需兼容字符串和对象两种格式。
>
> **补充**：`data.messages` 与 `data.logs` 中的 `created_at` / `updated_at` 为**时间戳（int）**；`data.messages[].message.template` 内嵌的 `created_at` / `updated_at` 同样为时间戳（int），与模版详情接口返回的字符串时间格式不同，解析时需区分。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/order-info?id=1505' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
