# 订单-归档

> 路径：`POST /api/skill/order/order-archive`
> 此接口用于归档指定订单。当订单所有包裹已完成售后、订单为已收货状态时，可进行归档操作。支持批量归档。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_numbers` | Array[string] | 是 | 订单编号数组，支持批量归档 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "order_archive_count": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.order_archive_count` | int | 成功归档的订单数量 |

## 操作流程

1. 调用 [订单-详细](./info.md) 查看订单的 `can_archived` 字段
2. 如果 `can_archived` 为 `true`，则可以调用本接口归档订单
3. 如果 `can_archived` 为 `false`，则不允许归档，调用本接口将返回错误

## 注意
1. 归档前必须先检查 `can_archived` 是否为 `true`
2. 归档条件：订单所有包裹已完成售后，订单为已收货状态
3. `order_numbers` 为数组，支持传入多个订单编号批量归档
4. 归档后可通过 [订单-取消归档](./archive-cancel.md) 回退

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/order-archive' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_numbers": ["ORDER_NUMBER_FROM_API"]
}'
```
