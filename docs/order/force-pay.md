# 未完成订单-强制支付

> 路径：`POST /api/skill/order/order-force-payed`
> 此接口用于将未完成订单强制标记为支付成功。适用于某些特殊情况下客户已支付但因 Webhook 等因素导致订单支付状态未更新的场景。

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

## 使用条件

订单必须完成以下结账流程，否则接口将返回错误：

1. 已填写收货地址
2. 已选择物流方式
3. 已选择支付方式
4. 已提交订单
5. 仅在支付环节未成功（即订单已走到支付步骤但支付状态未更新）

## 操作效果

执行成功后，系统会进行以下操作：

1. 将订单的召回状态 `recall_status` 改为已召回
2. 如果是在线支付订单，将支付状态 `payment_status` 改为已支付
3. 扣除商品库存
4. 订单从未完成订单变为待处理订单

## 注意
1. 仅适用于已完成结账流程、仅支付环节未成功的未完成订单
2. 不满足条件的订单调用此接口将返回错误
3. 主要应用场景：客户已实际支付但因 Webhook 延迟或丢失导致订单状态未更新

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/order-force-payed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_number": "ORDER_NUMBER_FROM_API"
}'
```
