# 系统支付-置顶

> 路径：`POST /api/skill/payment/set-payment-top`
> 将支付方式**置顶**，调整前台商城结账页面的支付方式展示顺序（置顶的支付方式排在前面）。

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
2. 置顶后该支付方式的 `position` 字段将设置为置顶位置（数字），前台结账页面排在前面。
3. 置顶后该支付方式的 `position` 变为 `1`（优先级最高），其余已置顶的支付方式 `position` 依次 +1。
4. 取消置顶使用 [系统支付-取消置顶](./cancel-top.md) 接口。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/payment/set-payment-top' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "payment_id": 2
}'
```
