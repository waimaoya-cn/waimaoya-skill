# 系统支付-所有列表

> 路径：`GET /api/skill/payment/list`
> 获取系统**所有支付方式列表**（包含已激活和未激活的支付方式）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "label": "New Paypal",
      "cn_label": "New Paypal收款",
      "refund_online": "true",
      "need_billing_address": "false",
      "logo": "/system/payment/new_paypal.svg",
      "showimg": "/system/payment/new_paypal.svg",
      "theme_vue": "false",
      "theme_liquid": "true",
      "status": 1,
      "code": "new_paypal",
      "id": 48,
      "position": 10
    },
    {
      "label": "Credit card",
      "cn_label": "Checkout收款",
      "refund_online": "true",
      "need_billing_address": "true",
      "logo": "/system/payment/checkout.svg",
      "showimg": "/system/payment/visa.svg,/system/payment/mastercard.svg,/system/payment/amex.svg",
      "theme_vue": "true",
      "theme_liquid": "true",
      "status": 2,
      "code": "checkout",
      "id": 11,
      "position": null
    }
  ],
  "message": "success"
}
```

> 说明：返回示例仅展示部分支付方式（实际返回全部支付方式）。

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 支付方式列表 |
| `data[].id` | int | 支付方式 ID |
| `data[].code` | string | 支付方式 code（唯一标识，如 new_paypal、checkout、cod） |
| `data[].label` | string | 支付方式名称（英文） |
| `data[].cn_label` | string | 支付方式名称（中文） |
| `data[].description` | string | 支付方式描述（部分支付方式有） |
| `data[].refund_online` | string | 是否支持线上退款："true" 支持，"false" 不支持 |
| `data[].need_billing_address` | string | 是否需要账单地址："true" 需要，"false" 不需要 |
| `data[].logo` | string | 支付方式 logo（相对路径，需拼接 api_base_url） |
| `data[].showimg` | string | 展示图片（相对路径，多个用逗号分隔，需拼接 api_base_url） |
| `data[].theme_vue` | string | 是否支持 vue 主题："true"/"false" |
| `data[].theme_liquid` | string | 是否支持 liquid 主题："true"/"false" |
| `data[].status` | int | 状态：1开启（已激活），2关闭 |
| `data[].position` | int/null | 置顶位置（数字），未置顶时为 null |
| `message` | string | 提示信息 |

## 注意
1. 本接口返回**所有支付方式**（含已激活和未激活）；仅查看已激活的支付方式使用 [系统支付-已激活列表](./active-list.md)。
2. `logo` / `showimg` 为相对路径，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
3. `position` 表示置顶位置，数字越小优先级越高（置顶时该支付方式的 `position` 被设置为 `1`）；未置顶时为 null。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/payment/list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
