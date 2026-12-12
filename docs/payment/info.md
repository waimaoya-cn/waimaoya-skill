# 系统支付-详情

> 路径：`GET /api/skill/payment/get-payment-setting`
> 获取单个支付方式的**详细配置**（按支付方式 code）。**注意：不同的支付方式，返回的信息是不同的**（每种支付方式有自己的专属配置字段）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `payment_method` | string | 是 | 支付方式 code（如 cod、stripe） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "label": "Cash on Delivery",
    "cn_label": "货到付款",
    "description": "Cash on Delivery",
    "refund_online": "false",
    "need_billing_address": "true",
    "logo": "/system/payment/cod.svg",
    "showimg": "/system/payment/cod_1.svg",
    "theme_vue": "true",
    "theme_liquid": "true",
    "pay_name": {
      "name": "货到付款-Pay On Delivery",
      "language_name": {
        "cn": "货到付款",
        "en": "Pay On Delivery"
      }
    },
    "pay_description": {
      "name": "这是货到付款描述",
      "language_name": []
    },
    "pay_success_note": {
      "name": "cod pay success note 11",
      "language_name": {
        "de": "cod pay success note 11 de",
        "cn": "cod pay success note 11 cn",
        "en": "cod pay success note 11 、en"
      }
    },
    "country": [
      "all"
    ],
    "status": 1,
    "code": "cod"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 支付方式详细配置 |
| `data.code` | string | 支付方式 code |
| `data.label` | string | 支付方式名称（英文） |
| `data.cn_label` | string | 支付方式名称（中文） |
| `data.description` | string | 支付方式描述 |
| `data.refund_online` | string | 是否支持线上退款："true"/"false" |
| `data.need_billing_address` | string | 是否需要账单地址："true"/"false" |
| `data.logo` | string | 支付方式 logo（相对路径） |
| `data.showimg` | string | 展示图片（相对路径，多个用逗号分隔） |
| `data.theme_vue` | string | 是否支持 vue 主题："true"/"false" |
| `data.theme_liquid` | string | 是否支持 liquid 主题："true"/"false" |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.position` | int/null | 置顶位置（部分支付方式返回） |
| `message` | string | 提示信息 |
| `data.pay_name` | object | 支付方式名称（前台显示），支持多语言（name + language_name） |
| `data.pay_description` | object | 支付方式描述，支持多语言 |
| `data.pay_success_note` | object | 支付成功提示文案，支持多语言 |
| `data.country` | array | 适用国家（如 `["all"]` 表示所有国家） |

> 多语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

## 注意
1. **不同的支付方式，返回的信息是不同的**：每种支付方式有自己的专属配置字段（如 COD 返回 pay_name/pay_description/pay_success_note/country，其他支付方式如 Stripe 会返回各自的 API 密钥等配置字段）。文档以 COD 为例，实际以接口返回为准。
2. `payment_method` 为支付方式 code，可通过 [系统支付-所有列表](./list.md) 接口获取。
3. `logo` / `showimg` 为相对路径，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/payment/get-payment-setting?payment_method=cod' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

## 补充说明（实测/建议）
1. > ⚠️ **不同支付方式返回的配置字段不同**（COD 有 pay_name/pay_description/pay_success_note/country，其他支付方式返回各自专属字段）。调用前先 list 确认 code，不要假设字段结构一致。