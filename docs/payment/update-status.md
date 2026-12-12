# 系统支付-更新状态

> 路径：`POST /api/skill/payment/update-payment-status`
> 更新支付方式的**激活状态**（开启/关闭支付方式）。开启后前台商城结账页面展示该支付方式。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `payment_method` | string | 是 | 支付方式 code（如 cod、stripe、airwallex） |
| `status` | int | 是 | 状态：1开启（激活），2关闭 |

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
1. `payment_method` 为支付方式 code，可通过 [系统支付-所有列表](./list.md) 接口获取。
2. 开启（status 传 1）后，该支付方式出现在前台商城结账页面；关闭（status 传 2）后不再展示。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/payment/update-payment-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "payment_method": "airwallex",
  "status": 1
}'
```
