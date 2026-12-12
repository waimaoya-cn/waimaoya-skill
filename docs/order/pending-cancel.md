# 未完成订单-取消订单

> 路径：`POST /api/skill/order/cancel-pending-order`
> 此接口用于取消未完成订单。未完成订单指顾客订单结账步骤未完成、在线支付方式没有完成支付、货到付款(COD)支付方式未提交、线下支付方式未提交等情况的订单。支持批量取消。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_numbers` | Array[string] | 是 | 订单编号数组，支持批量取消 |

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

## 注意
1. 此接口仅用于取消未完成订单，已完成的订单请使用 [待处理订单-取消订单](./cancel.md)
2. 取消后订单 `order_status` 变为 `4`（已取消）
3. `order_numbers` 为数组，支持传入多个订单编号批量取消

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/cancel-pending-order' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_numbers": ["ORDER_NUMBER_FROM_API"]
}'
```
