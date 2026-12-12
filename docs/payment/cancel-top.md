# 系统支付-取消置顶

> 路径：`POST /api/skill/payment/cancel-payment-top`
> 取消支付方式的**置顶**，恢复默认展示顺序。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `payment_id` | int | 是 | 支付方式 ID |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，操作成功时为空数组 |
| `message` | string | 提示信息 |

## 注意
1. `payment_id` 为支付方式 ID，可通过 [系统支付-所有列表](./list.md) 接口获取。
2. 取消置顶后该支付方式的 `position` 字段恢复为 null（未置顶状态）。
3. 置顶使用 [系统支付-置顶](./set-top.md) 接口。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/payment/cancel-payment-top' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "payment_id": 2
}'
```
