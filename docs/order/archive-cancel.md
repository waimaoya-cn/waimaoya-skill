# 订单-取消归档

> 路径：`POST /api/skill/order/order-archive-cancel`
> 此接口用于取消已归档订单的归档状态。支持批量取消归档。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_numbers` | Array[string] | 是 | 订单编号数组，支持批量取消归档 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "order_archive_cancel_count": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.order_archive_cancel_count` | int | 成功取消归档的订单数量 |

## 操作流程

1. 调用 [订单-详细](./info.md) 查看订单的 `can_cancel_archived` 字段
2. 如果 `can_cancel_archived` 为 `true`，则可以调用本接口取消归档
3. 如果 `can_cancel_archived` 为 `false`，则不允许取消归档，调用本接口将返回错误

## 注意
1. 取消归档前必须先检查 `can_cancel_archived` 是否为 `true`
2. `order_numbers` 为数组，支持传入多个订单编号批量取消归档
3. 取消归档后订单恢复为非归档状态，与 [订单-归档](./archive.md) 互为逆操作

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/order-archive-cancel' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_numbers": ["ORDER_NUMBER_FROM_API"]
}'
```
