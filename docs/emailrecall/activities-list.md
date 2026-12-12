# 订单强化召回-召回活动-列表

> 路径：`GET /api/skill/addons-emailrecall/activities-list`
> 获取订单强化召回的**召回活动列表**（分页）。召回活动即消息队列组合（多封邮件和短信的集合体），每个活动可设置订单匹配条件。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
      {
        "id": 23,
        "shop_id": 15,
        "name": "342342",
        "position": 1,
        "status": 1,
        "payment_status": 2,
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
        "c_order_product_ids": [],
        "max_time": 30,
        "created_at": "2026-03-25 10:59:12",
        "updated_at": "2026-08-07 10:55:54"
      }
    ],
    "total": 7,
    "pageSize": 2,
    "totalPage": 3
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.list` | array | 召回活动列表 |
| `data.list[].id` | int | 活动 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].name` | string | 活动名称 |
| `data.list[].position` | int | 优先级，数字越大优先级越高 |
| `data.list[].status` | int | 召回活动状态：1开启，2关闭 |
| `data.list[].payment_status` | int | 订单条件-订单状态：1未支付订单，2支付中订单 |
| `data.list[].is_end_pending_order` | int | 结束已匹配的未支付活动：1结束，2不结束 |
| `data.list[].type` | int | 营销活动类型。**新数据固定为 0**（后端根据活动消息自动确定，本接口已不接受 type 字段），旧数据中可能出现 1邮件/2短信/3混合 |
| `data.list[].c_country_code` | string | 指定国家/地区（空字符串代表无限制） |
| `data.list[].c_language_code` | string | 指定语言（空字符串代表无限制） |
| `data.list[].c_currency_code` | string | 指定货币（空字符串代表无限制） |
| `data.list[].c_order_amount_min / max` | string | 订单价格范围-最低/最高金额（都填写才有效） |
| `data.list[].c_order_history_count_min / max` | int | 用户历史支付订单数量范围-最低/最高（都填写才有效） |
| `data.list[].c_order_history_amount_min / max` | string | 用户历史已支付订单金额范围-最低/最高（都填写才有效） |
| `data.list[].c_order_history_first_create_begin / end` | int | 用户首次支付下单时间范围-开始/结束（都填写才有效） |
| `data.list[].c_order_history_last_create_begin / end` | int | 用户最后支付下单时间范围-开始/结束（都填写才有效） |
| `data.list[].c_throw_order_time_interval` | int | 弃单时间间隔（分钟） |
| `data.list[].c_order_product_type` | int | 商品适用范围：1全部包含，2部分包含，3不限制 |
| `data.list[].c_order_product_ids` | array | 商品 ID 数组（c_order_product_type 为 1/2 时填写） |
| `data.list[].max_time` | int | 强制结束天数（必须大于 0） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. 完整的匹配条件字段说明见 [订单强化召回-召回活动-保存](./activities-save.md) 文档。
2. 查看单个活动详情使用 [订单强化召回-召回活动-详情](./activities-info.md) 接口（按 id）。
3. 获取活动 id 后，可调用 [订单强化召回-召回活动-消息-列表](./activities-message-list.md) 查看该活动下的消息。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/activities-list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
