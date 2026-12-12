# webhook-订阅-事件类型下拉条

> 路径：`GET /api/skill/addons-webhook/get-webhook-event-types`
> 获取 webhook 事件类型下拉条列表，供绑定事件类型时选择。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "text": "订单创建",
      "note": "order_create",
      "code": 1
    },
    {
      "text": "订单保存收货地址",
      "note": "order_address",
      "code": 101
    },
    {
      "text": "订单保存货运方式",
      "note": "order_shipping_method",
      "code": 102
    },
    {
      "text": "订单发起支付",
      "note": "order_payment_begin",
      "code": 2
    },
    {
      "text": "订单支付失败",
      "note": "order_payment_fail",
      "code": 3
    },
    {
      "text": "订单支付成功",
      "note": "order_payment_success",
      "code": 4
    },
    {
      "text": "订单取消",
      "note": "order_canceled",
      "code": 5
    },
    {
      "text": "订单发货",
      "note": "order_shipped",
      "code": 6
    },
    {
      "text": "创建顾客",
      "note": "customer_created",
      "code": 10
    },
    {
      "text": "顾客留言",
      "note": "customer_contacts",
      "code": 11
    },
    {
      "text": "顾客B2C询盘",
      "note": "customer_b2c_inquire",
      "code": 12
    },
    {
      "text": "商品创建",
      "note": "product_create",
      "code": 7
    },
    {
      "text": "商品更新",
      "note": "product_update",
      "code": 8
    },
    {
      "text": "商品删除",
      "note": "product_delete",
      "code": 9
    },
    {
      "text": "商品专辑创建",
      "note": "collection_create",
      "code": 13
    },
    {
      "text": "商品专辑更新",
      "note": "collection_update",
      "code": 14
    },
    {
      "text": "商品专辑删除",
      "note": "collection_delete",
      "code": 15
    }
  ],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 事件类型数组 |
| `data[].text` | string | 事件类型显示名称 |
| `data[].note` | string | 事件类型标识（英文） |
| `data[].code` | int | 事件类型 code，绑定事件类型时使用该值 |
| `message` | string | 提示信息 |

### 事件类型对照表

| code | note | text |
|------|------|------|
| 1 | order_create | 订单创建 |
| 101 | order_address | 订单保存收货地址 |
| 102 | order_shipping_method | 订单保存货运方式 |
| 2 | order_payment_begin | 订单发起支付 |
| 3 | order_payment_fail | 订单支付失败 |
| 4 | order_payment_success | 订单支付成功 |
| 5 | order_canceled | 订单取消 |
| 6 | order_shipped | 订单发货 |
| 10 | customer_created | 创建顾客 |
| 11 | customer_contacts | 顾客留言 |
| 12 | customer_b2c_inquire | 顾客B2C询盘 |
| 7 | product_create | 商品创建 |
| 8 | product_update | 商品更新 |
| 9 | product_delete | 商品删除 |
| 13 | collection_create | 商品专辑创建 |
| 14 | collection_update | 商品专辑更新 |
| 15 | collection_delete | 商品专辑删除 |

## 注意

1. 返回的 `code` 用于 [webhook-订阅-更新事件类型](./update-event-types.md) 的 `event_types` 数组。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-webhook/get-webhook-event-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
