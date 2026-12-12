# 订单-包裹-更改物流信息

> 路径：`POST /api/skill/order/update-order-fulfill`
> 此接口用于更新指定包裹的物流信息（物流公司和物流单号）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_number` | string | 是 | 订单编号 |
| `fulfillment_id` | int | 是 | 物流包裹 ID |
| `tracking_company` | string | 是 | 物流公司名称 |
| `tracking_number` | string | 是 | 物流单号/快递单号 |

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
2. 当包裹的status为2，已发货状态，则可以修改物流公司和物流单号，调用本接口提交，如果包裹的status为3，已收货状态，则无法修改物流公司和物流单号

## 注意
1. `fulfillment_id` 对应包裹列表中的 `id` 字段
2. 通常用于修改错误的物流信息或补充物流单号

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/update-order-fulfill' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_number": "ORDER_NUMBER_FROM_API",
    "fulfillment_id": 305,
    "tracking_company": "SF",
    "tracking_number": "4254325234"
}'
```
