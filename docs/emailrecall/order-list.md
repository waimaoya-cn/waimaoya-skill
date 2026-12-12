# 订单强化召回-营销订单-列表

> 路径：`GET /api/skill/addons-emailrecall/order-list`
> 获取订单强化召回的**营销订单列表**（分页）。营销订单：未支付订单通过条件匹配营销活动后创建，进行消息队列的发送。列表可查看订单匹配的营销活动、活动进展状态、召回状态等。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |
| `order_number` | string | 否 | 订单编号筛选（可按订单编号精确查询） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
        },
        "order": {
          "payment_status": 1,
          "recall_status": 2,
          "id": 6560
        }
      }
    ],
    "total": 1,
    "pageSize": 20,
    "totalPage": 1
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.list` | array | 营销订单列表 |
| `data.list[].id` | int | 营销订单 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].order_id` | int | 商城订单 ID |
| `data.list[].order_number` | string | 订单编号 |
| `data.list[].activities_id` | int | 匹配的营销活动 ID |
| `data.list[].status` | int | 活动状态（营销订单活动进展状态，详见下方状态说明） |
| `data.list[].payment_status` | int | 订单支付状态：1未支付，2已支付 |
| `data.list[].type` | int | 营销活动类型。**新数据固定为 0**（后端根据活动消息自动确定），旧数据中可能出现 1邮件/2短信/3混合 |
| `data.list[].is_email_open` | int | 邮件是否打开：1已打开，2未打开（目前只能追踪邮件是否打开，无法追踪短信） |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].activities` | object | 匹配的营销活动详细信息（字段同 [订单强化召回-召回活动-详情](./activities-info.md)） |
| `data.list[].order` | object | 订单摘要信息 |
| `data.list[].order.payment_status` | int | 订单支付状态 |
| `data.list[].order.recall_status` | int | 召回状态：1未召回，2已召回，3订单在邮件/短信发送前就完成了支付（对应界面显示的 "--"，即用户自然下单行为，和召回活动没有关系） |
| `data.list[].order.id` | int | 商城订单 ID |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

### 活动状态（data.list[].status）说明

| 状态 | 说明 |
|------|------|
| 初始状态 | 营销活动未开始发送邮件或短信 |
| 进行中 | 营销活动已发送了一部分邮件或短信，但未全部发送完成 |
| 已结束 | 营销活动的邮件或短信已发送完成，或者邮件/短信设置了发送后结束营销活动 |
| 强制结束 | 营销活动进行中，顾客支付订单，订单支付状态变为已支付，营销活动强制结束，后面的邮件不发送 |
| 已取消 | 营销活动还未开始发送邮件或短信，顾客支付订单，订单支付状态变为已支付，营销活动取消，不发送邮件或短信 |

### 召回状态（data.list[].order.recall_status）说明

| 状态 | 说明 |
|------|------|
| 未召回 | 用户订单未支付完成 |
| 已召回 | 邮件或短信发送后，订单支付完成 |
| 3（界面显示 --） | 邮件或短信发送前订单就完成了支付（用户自然下单行为，和召回活动没有关系） |

## 注意

1. `order_number` 为选填筛选条件，可按订单编号精确查询营销订单。
2. 查看单个营销订单详细（含消息发送日志时间轴）使用 [订单强化召回-营销订单-详细](./order-info.md) 接口（按 id）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/order-list?pageNum=1&pageSize=20&order_number=ORDER_NUMBER_FROM_API' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
