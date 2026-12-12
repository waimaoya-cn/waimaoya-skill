# 未完成订单-更改订单优惠

> 路径：`POST /api/skill/order/change-pending-order-discount-amount`
> 此接口用于更改未完成订单的折扣金额。仅未完成订单可使用此 API，待处理订单不可使用。未完成订单指用户进行订单结账时填写了一部分信息但未提交支付、或提交了在线支付但未支付成功的订单。管理员可通过此接口帮助用户调整优惠金额。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_number` | string | 是 | 订单编号 |
| `discount_amount` | number | 是 | 折扣金额 |
| `discount_type` | int | 是 | 折扣类型。`1` = 固定金额折扣，`2` = 按比例折扣。当 `discount_type = 2` 时，`discount_amount` 为百分比数值，折扣金额 = 商品总金额 × `discount_amount`%（例如 `discount_type = 2, discount_amount = 10`，折扣金额 = 商品总金额 × 10%） |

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
3. 使用场景：管理员帮助用户调整优惠金额，在用户支付前修改订单折扣
4. `discount_type` 值说明：`1` = 固定金额折扣（`discount_amount` 即为折扣金额），`2` = 按比例折扣（折扣金额 = 商品总金额 × `discount_amount`%）
5. 订单折扣变更后可在 [订单-详细](./info.md) 的 `discount_set` 字段查看

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/change-pending-order-discount-amount' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_number": "ORDER_NUMBER_FROM_API",
    "discount_amount": 33,
    "discount_type": 1
}'
```
