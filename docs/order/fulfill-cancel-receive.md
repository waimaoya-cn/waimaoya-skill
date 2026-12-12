# 订单-已发货包裹-取消收货

> 路径：`POST /api/skill/order/order-receive-cancel`
> 此接口用于将已收货的包裹标记回未收货状态。适用于多包裹场景：当订单有多个包裹且部分已收货时，允许将已收货的包裹取消收货。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_number` | string | 是 | 订单编号 |
| `fulfillment_id` | int | 是 | 物流包裹 ID |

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

1. 调用 [订单-已发货包裹-详细](./fulfill-shipped-list.md) 查看所有已发货包裹
2. 检查目标包裹的 `can_cancel_fulfill` 字段：
   - 值为 `true`：可以调用本接口取消收货
   - 值为 `false`：不允许取消收货，调用本接口将返回错误
3. 使用包裹的 `id`（即 `fulfillment_id`）调用本接口提交

## 注意
1. 此接口仅适用于多包裹场景：订单存在多个包裹，部分已收货、部分未收货时，已收货的包裹 `can_cancel_fulfill` 才为 `true`
2. 调用前必须先通过 [订单-已发货包裹-详细](./fulfill-shipped-list.md) 检查 `can_cancel_fulfill` 是否为 `true`，否则执行将返回非 `200` 错误
3. `fulfillment_id` 对应包裹列表中的 `id` 字段

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/order-receive-cancel' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_number": "ORDER_NUMBER_FROM_API",
    "fulfillment_id": 303
}'
```
