# 订单强化召回-消息模版-短信变量

> 路径：`GET /api/skill/addons-emailrecall/get-sms-vars`
> 获取订单强化召回**短信模版中可以使用的变量列表**（`${}` 格式），用于编辑短信模版时插入对应变量。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "vars": [
      {
        "var": "${name}",
        "label": "收件人-名字",
        "cn": "收件人-名字",
        "tw": "收件者-名字",
        "en": "Recipient-Name"
      },
      {
        "var": "${order_number}",
        "label": "订单编号",
        "cn": "订单编号",
        "tw": "訂單編號",
        "en": "Order Number"
      },
      {
        "var": "${product_name}",
        "label": "订单商品标题",
        "cn": "订单商品标题",
        "tw": "訂單商品標題",
        "en": "Order Item Title"
      },
      {
        "var": "${amount}",
        "label": "订单金额",
        "cn": "订单金额",
        "tw": "訂單金額",
        "en": "Order amount"
      },
      {
        "var": "${coupon_code}",
        "label": "优惠券",
        "cn": "优惠券",
        "tw": "優惠券",
        "en": "Coupons"
      },
      {
        "var": "${coupon_discount}",
        "label": "优惠",
        "cn": "优惠",
        "tw": "優惠",
        "en": "Discount"
      },
      {
        "var": "${u_order_number}",
        "label": "用于拼接url的订单编号（因为阿里云短信参数最大长度是40，因此只能把url拼接起来）",
        "cn": "用于拼接url的订单编号（因为阿里云短信参数最大长度是40，因此只能把url拼接起来）",
        "tw": "用於拼接url的訂單編號（因為阿里雲簡訊參數最大長度是40，因此只能把url拼接起來）",
        "en": "Order number used to concatenate URLs (because the maximum length of Alibaba Cloud SMS parameters is 40, you can only concatenate URLs)"
      },
      {
        "var": "${u_coupon_code}",
        "label": "用于拼接url的优惠券（因为阿里云短信参数最大长度是40，因此只能把url拼接起来）",
        "cn": "用于拼接url的优惠券（因为阿里云短信参数最大长度是40，因此只能把url拼接起来）",
        "tw": "用於拼接url的優惠券（因為阿里雲簡訊參數最大長度是40，所以只能把url拼接起來）",
        "en": "Coupons used to splice URLs (because the maximum length of Alibaba Cloud SMS parameters is 40, you can only splice URLs)"
      }
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.vars` | array | 短信变量列表 |
| `data.vars[].var` | string | 变量代码（${} 格式，直接插入短信模版使用） |
| `data.vars[].label` | string | 变量说明（默认语言） |
| `data.vars[].cn / tw / en` | string | 变量说明的多语言（简体/繁体/英文） |
| `message` | string | 提示信息 |

## 短信变量速查表

| 变量 | 说明 |
|------|------|
| `${name}` | 收件人-名字 |
| `${order_number}` | 订单编号 |
| `${product_name}` | 订单商品标题 |
| `${amount}` | 订单金额 |
| `${coupon_code}` | 优惠券 |
| `${coupon_discount}` | 优惠 |
| `${u_order_number}` | 用于拼接 url 的订单编号（因为阿里云短信参数最大长度是 40，因此只能把 url 拼接起来） |
| `${u_coupon_code}` | 用于拼接 url 的优惠券（因为阿里云短信参数最大长度是 40，因此只能把 url 拼接起来） |

## 注意

1. **本接口返回可以在短信模版中使用的变量列表**（`${}` 格式），编辑短信模版时插入对应变量即可。
2. 短信变量使用 **`${}` 格式**（与邮件变量的 `{{ }}` liquid 格式不同）。
3. `${u_order_number}` / `${u_coupon_code}` 用于拼接 url：因为阿里云短信参数最大长度是 40，因此只能把 url 拼接起来。
4. 默认短信模版见 [订单强化召回-消息模版-默认短信模版](./message-sms-default-theme.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-sms-vars' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
