# 待处理订单-取消订单

> 路径：`POST /api/skill/order/order-cancel`
> 此接口用于取消指定待处理订单。取消前需确认订单的召回状态，是否为已召回，而且是否允许取消。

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

## 操作流程

1. 调用 [订单-详细](./info.md) 查看订单是否为`待处理订单`, 如果`recall_status`值为3，则代表为`待处理订单`，如果不是`待处理订单`则不允许调用该api。然后查看订单的 `can_cancel` 字段
2. 如果 `can_cancel` 为 `true`，则可以调用本接口取消订单
3. 如果 `can_cancel` 为 `false`，则不允许取消，调用本接口将返回错误

## 注意
1. 必须是`待处理订单`，才可以调用本api进行订单取消操作
2. 取消订单前必须先检查 `can_cancel` 是否为 `true`
3. 取消后订单 `order_status` 变为 `4`（已取消）

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/order-cancel' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_number": "ORDER_NUMBER_FROM_API"
}'
```
