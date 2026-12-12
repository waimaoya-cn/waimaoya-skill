# 订单-已发货包裹-收货操作

> 路径：`POST /api/skill/order/order-receive`
> 此接口用于将指定包裹标记为已收货状态。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_number` | string | 是 | 订单编号 |
| `fulfillment_id` | int | 否 | 物流包裹 ID。不传时对该订单所有已发货包裹执行收货操作 |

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
| `data` | Array | 返回数据（成功时为空数组） |

## 操作流程

1. 调用 [订单-已发货包裹-详细](./fulfill-shipped-list.md) 获取包裹信息
2. 对需要确认收货的包裹，使用其 `id`（即 `fulfillment_id`）调用本接口

## 注意
1. `fulfillment_id` 对应包裹列表中的 `id` 字段
2. 订单存在多个包裹，部分已收货、部分未收货时，已收货的包裹 `status` 变为 `3`（已收货），此时若需回退可用 [订单-已收货包裹-取消收货](./fulfill-cancel-receive.md)
3. `fulfillment_id` 为选填：不传时对该订单所有已发货包裹执行收货操作；如需仅对单个包裹收货，先通过 [订单-已发货包裹-详细](./fulfill-shipped-list.md) 获取包裹 `id` 后传入

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/order-receive' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_number": "ORDER_NUMBER_FROM_API",
    "fulfillment_id": 305
}'
```
