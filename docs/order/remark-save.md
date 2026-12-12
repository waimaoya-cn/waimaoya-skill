# 订单-备注-保存

> 路径：`POST /api/skill/order/update-order-note`
> 此接口用于更新指定订单的备注信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_id` | int | 是 | 订单 ID |
| `note` | string | 是 | 备注内容 |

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
1. 此接口为全量更新，传入的 `note` 将覆盖原有备注
2. 更新后的备注可在 [订单-详细](./info.md)的 `note` 字段中查看
3. `note` 不能为空：传空字符串（`""`）或 `null` 时接口返回错误码 101103010（note is empty），该接口无法清空订单备注

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/update-order-note' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order_id": 6420,
    "note": "4444444444444"
}'
```
