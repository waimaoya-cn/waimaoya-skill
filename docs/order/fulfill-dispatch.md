# 订单-包裹-进行发货

> 路径：`POST /api/skill/order/order-fulfill`
> 此接口用于对订单进行包裹发货。一个订单可以分为多个包裹分批发货。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `tracking_company` | string | 是 | 物流公司 |
| `tracking_number` | string | 是 | 物流单号/快递单号 |
| `order_number` | string | 是 | 订单编号 |
| `items` | Array[Object] | 是 | 本次发货的商品列表 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `items[].order_item_id` | int | 是 | 订单商品记录 ID（来自 [订单-可发货商品](./fulfill-product-list.md) 返回的 `id`） |
| `items[].variant_id` | int | 是 | 规格变体 ID |
| `items[].qty` | int | 是 | 本次发货数量 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据（发货成功时为空数组） |

## 操作流程

1. 调用 [订单-可发货商品](./fulfill-product-list.md) 获取当前订单中未发货的商品
2. 从商品列表中选中需要本次发货的商品和数量
3. 填写物流公司和物流单号，调用本接口提交发货

## 注意
1. 一个订单可以分多个包裹发货，每次发货时只需传入本次包裹中的商品
2. `order_item_id` 对应可发货商品列表中的 `id` 字段
3. 每次发货需要提供该包裹对应的物流公司和物流单号
4. 发货成功后，订单的 `fulfillment_status` 状态会自动更新

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/order-fulfill' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "tracking_company": "SF",
    "tracking_number": "5465465464",
    "order_number": "ORDER_NUMBER_FROM_API",
    "items": [
        {
            "order_item_id": 7801,
            "variant_id": 48946,
            "qty": 1
        }
    ]
}'
```
