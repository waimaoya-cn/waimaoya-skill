# 订单-历史log

> 路径：`GET /api/skill/order/get-order-logs`
> 此接口用于获取指定订单的操作历史记录，按时间倒序排列。`data` 数组中的每个子项是一条订单历史记录，`note` 为多语言版本的操作名称，`add_data` 为该次操作新增的附加数据，`update_data` 为该次操作更新的数据信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_id` | int | 是 | 订单 ID |

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "id": 44819,
            "shop_id": 15,
            "order_id": 6373,
            "note": {
                "cn": "customer@example.com 成功下单",
                "tw": "customer@example.com 成功下單",
                "en": "customer@example.com payment success"
            },
            "add_data": [
                {
                    "label": {
                        "cn": "支付方式",
                        "tw": "支付方式",
                        "en": "Payment method"
                    },
                    "value": "offlinepay"
                },
                {
                    "label": {
                        "cn": "订单金额",
                        "tw": "訂單金額",
                        "en": "Order amount"
                    },
                    "value": "106.86 USD"
                }
            ],
            "update_data": [],
            "created_at": "2026-05-19 09:49:32",
            "updated_at": "2026-05-19 09:49:32"
        },
        {
            "id": 44818,
            "shop_id": 15,
            "order_id": 6373,
            "note": {
                "cn": "customer@example.com 在线上店铺更新了订单",
                "tw": "customer@example.com 在線上店鋪更新了訂單",
                "en": "customer@example.com updated order"
            },
            "add_data": [],
            "update_data": [],
            "created_at": "2026-05-19 09:49:31",
            "updated_at": "2026-05-19 09:49:31"
        },
        {
            "id": 44817,
            "shop_id": 15,
            "order_id": 6373,
            "note": {
                "cn": "customer@example.com 在线上店铺更新了订单",
                "tw": "customer@example.com 在線上店鋪更新了訂單",
                "en": "customer@example.com updated order"
            },
            "add_data": [],
            "update_data": [],
            "created_at": "2026-05-19 09:49:11",
            "updated_at": "2026-05-19 09:49:11"
        },
        {
            "id": 44816,
            "shop_id": 15,
            "order_id": 6373,
            "note": {
                "cn": "customer@example.com 在线上店铺更新了订单收货地址",
                "tw": "customer@example.com 線上上店鋪更新了訂單收貨地址",
                "en": "customer@example.com online store has updated the shipping address for orders"
            },
            "add_data": [],
            "update_data": [],
            "created_at": "2026-05-19 09:49:09",
            "updated_at": "2026-05-19 09:49:09"
        },
        {
            "id": 44815,
            "shop_id": 15,
            "order_id": 6373,
            "note": {
                "cn": "customer@example.com 在线上店铺创建了订单",
                "tw": "customer@example.com 線上上店鋪創建了訂單",
                "en": "customer@example.com create order in shop"
            },
            "add_data": [
                {
                    "label": {
                        "cn": "订单编号",
                        "tw": "訂單編號",
                        "en": "Order Number"
                    },
                    "value": "E519553454363450"
                },
                {
                    "label": {
                        "cn": "创建类型",
                        "tw": "創建類型",
                        "en": "Create Type"
                    },
                    "value": {
                        "cn": "产品页面Buy Now创建订单",
                        "tw": "產品頁面Buy Now創建訂單",
                        "en": "Buy Now Create Order"
                    }
                },
                {
                    "label": {
                        "cn": "访问设备",
                        "tw": "訪問設備",
                        "en": "Access Device"
                    },
                    "value": {
                        "cn": "pc",
                        "tw": "pc",
                        "en": "pc"
                    }
                }
            ],
            "update_data": [],
            "created_at": "2026-05-19 09:49:05",
            "updated_at": "2026-05-19 09:49:05"
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array[Object] | 日志列表，按时间倒序排列 |
| `~.id` | int | 日志记录 ID |
| `~.shop_id` | int | 店铺 ID |
| `~.order_id` | int | 所属订单 ID |
| `~.note` | Object | 日志备注，多语言格式（`cn`、`tw`、`en`） |
| `~.add_data` | Array[Object] | 本次操作附加的数据。每条包含 `label`（多语言标签）和 `value`（值，可能是字符串或多语言对象） |
| `~.update_data` | Array[Object] | 本次操作更新的数据，结构同 `add_data` |
| `~.created_at` | string | 日志记录时间 |
| `~.updated_at` | string | 最后更新时间 |

## 常见日志说明

`note` 字段记录了常见的订单操作事件，如：

- 创建订单
- 更新订单/收货地址
- 成功下单（支付成功）
- 后台添加备注
- 发货/收货
- 退款/售后

`add_data` 在不同事件中包含不同的关键信息（支付方式、订单金额、订单编号、创建类型、访问设备等）。

## 注意
1. 日志按时间倒序排列，最新记录在最前面
2. `note`、`label` 均为多语言格式，根据后台语言显示对应文案
3. `value` 可能是字符串（如支付方式标识、金额）或多语言对象（如创建类型、访问设备）
4. `add_data` 是操作时新增加的附加数据，`update_data` 是操作时变更的数据

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/order/get-order-logs?order_id=6373' \
--header 'skill-access-token: {your-skill-access-token}'
```
