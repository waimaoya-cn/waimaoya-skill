# 系统支付-已激活列表

> 路径：`GET /api/skill/payment/active-payment-list`
> 获取系统**已激活的支付方式列表**（前台商城结账页面展示的支付方式）。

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
      "label": "Cash on Delivery",
      "cn_label": "货到付款",
      "description": "Cash on Delivery",
      "refund_online": "false",
      "need_billing_address": "true",
      "logo": "/system/payment/cod.svg",
      "showimg": "/system/payment/cod_1.svg",
      "theme_vue": "true",
      "theme_liquid": "true",
      "status": 1,
      "code": "cod",
      "id": 2,
      "position": null
    },
    {
      "label": "OfflinePay",
      "cn_label": "线下收款",
      "refund_online": "false",
      "need_billing_address": "false",
      "logo": "/system/payment/offlinepay.svg",
      "showimg": "/system/payment/offlinepay.svg",
      "theme_vue": "true",
      "theme_liquid": "true",
      "status": 1,
      "code": "offlinepay",
      "id": 19,
      "position": null
    },
    {
      "label": "Credit card",
      "cn_label": "Stripe收款",
      "refund_online": "true",
      "need_billing_address": "true",
      "logo": "/system/payment/stripe.svg",
      "showimg": "/system/payment/visa.svg,/system/payment/mastercard.svg,/system/payment/amex.svg",
      "theme_vue": "true",
      "theme_liquid": "true",
      "status": 1,
      "code": "stripe",
      "id": 3,
      "position": null
    }
  ],
  "message": "success"
}
```

> 说明：返回示例仅展示部分已激活支付方式（实际返回全部已激活支付方式）。

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 已激活支付方式列表 |
| `data[].id` | int | 支付方式 ID |
| `data[].code` | string | 支付方式 code（唯一标识） |
| `data[].label` | string | 支付方式名称（英文） |
| `data[].cn_label` | string | 支付方式名称（中文） |
| `data[].description` | string | 支付方式描述（部分支付方式有） |
| `data[].refund_online` | string | 是否支持线上退款："true"/"false" |
| `data[].need_billing_address` | string | 是否需要账单地址："true"/"false" |
| `data[].logo` | string | 支付方式 logo（相对路径，需拼接 api_base_url） |
| `data[].showimg` | string | 展示图片（相对路径，多个用逗号分隔） |
| `data[].theme_vue` | string | 是否支持 vue 主题："true"/"false" |
| `data[].theme_liquid` | string | 是否支持 liquid 主题："true"/"false" |
| `data[].status` | int | 状态：1开启，2关闭 |
| `data[].position` | int/null | 置顶位置（数字），未置顶时为 null |
| `message` | string | 提示信息 |

## 注意
1. 本接口返回**已激活**（status 为 1）的支付方式，即前台商城结账页面展示的支付方式。
2. `logo` / `showimg` 为相对路径，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
3. 激活/停用支付方式使用 [系统支付-更新状态](./update-status.md) 接口。
4. 本接口仅返回已激活且与当前店铺主题兼容（`theme_liquid` 与当前主题类型匹配）的支付方式。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/payment/active-payment-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
