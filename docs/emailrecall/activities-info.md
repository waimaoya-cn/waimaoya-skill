# 订单强化召回-召回活动-详情

> 路径：`GET /api/skill/addons-emailrecall/activities-info`
> 获取订单强化召回**单个召回活动**的详细信息（按活动 ID）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 活动 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 25,
    "shop_id": 15,
    "name": "3214324123",
    "position": 1,
    "status": 1,
    "payment_status": 1,
    "is_end_pending_order": 1,
    "type": 1,
    "c_country_code": "BB",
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
    "c_order_product_ids": [],
    "max_time": 30,
    "created_at": "2026-08-07 11:21:19",
    "updated_at": "2026-08-07 11:25:57"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 召回活动详细信息 |
| `data.id` | int | 活动 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.name` | string | 活动名称 |
| `data.position` | int | 优先级，数字越大优先级越高 |
| `data.status` | int | 召回活动状态：1开启，2关闭 |
| `data.payment_status` | int | 订单条件-订单状态：1未支付订单，2支付中订单 |
| `data.is_end_pending_order` | int | 结束已匹配的未支付活动：1结束，2不结束 |
| `data.type` | int | 营销活动类型。**新数据固定为 0**（后端根据活动消息自动确定，本接口已不接受 type 字段），旧数据中可能出现 1邮件/2短信/3混合 |
| `data.c_country_code` | string | 指定国家/地区（空字符串代表无限制） |
| `data.c_language_code` | string | 指定语言（空字符串代表无限制） |
| `data.c_currency_code` | string | 指定货币（空字符串代表无限制） |
| `data.c_order_amount_min / max` | string | 订单价格范围-最低/最高金额 |
| `data.c_order_history_count_min / max` | int | 用户历史支付订单数量范围 |
| `data.c_order_history_amount_min / max` | string | 用户历史已支付订单金额范围 |
| `data.c_order_history_first_create_begin / end` | int | 用户首次支付下单时间范围 |
| `data.c_order_history_last_create_begin / end` | int | 用户最后支付下单时间范围 |
| `data.c_throw_order_time_interval` | int | 弃单时间间隔（分钟） |
| `data.c_order_product_type` | int | 商品适用范围：1全部包含，2部分包含，3不限制 |
| `data.c_order_product_ids` | array | 商品 ID 数组 |
| `data.max_time` | int | 强制结束天数（必须大于 0） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. `id` 为活动 ID，可通过 [订单强化召回-召回活动-列表](./activities-list.md) 接口获取。
2. 完整的匹配条件字段说明见 [订单强化召回-召回活动-保存](./activities-save.md) 文档。
3. 编辑活动时，建议先调用本接口获取完整数据，修改后再通过 [订单强化召回-召回活动-保存](./activities-save.md) 接口提交（全量更新）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/activities-info?id=25' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
