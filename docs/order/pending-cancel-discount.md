# 未完成订单-取消订单优惠

> 路径：`POST /api/skill/order/remove-pending-order-discount`
> 此接口用于移除未完成订单的折扣优惠。仅未完成订单可使用此 API，待处理订单不可使用。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_number` | string | 是 | 订单编号 |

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
1. 仅未完成订单可使用此 API，待处理订单不可使用
2. 未完成订单通过 [订单-详细](./info.md) 中 `recall_status` 判断：`1`（不可召回）或 `2`（可召回）为未完成订单
3. 与 [未完成订单-更改订单优惠](./pending-change-discount.md) 对应，该接口用于设置折扣，本接口用于移除折扣

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/remove-pending-order-discount' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_number": "ORDER_NUMBER_FROM_API"
}'
```
