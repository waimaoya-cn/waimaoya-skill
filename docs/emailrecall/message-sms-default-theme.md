# 订单强化召回-消息模版-默认短信模版

> 路径：`GET /api/skill/addons-emailrecall/get-default-sms-template`
> 获取订单强化召回插件的**默认短信模版**（`${}` 变量格式）。**该 API 的作用：短信模版重置为默认模版，可以通过该 API 获取默认短信模版。**当短信模版被修改后需要恢复系统默认内容时，通过本接口获取默认模版内容重新保存即可。

> 短信内容里面使用的变量，参看 [订单强化召回-消息模版-短信变量](./message-sms-vars.md)。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "template": "Dear ${name}，you have a pending order ${order_number}, product name: ${product_name}, amount: ${amount}, click here: https://your-store.example/checkout/${u_order_number}?coupon_code=${u_coupon_code}\r\n\r\n\r\nHello ${name}\r\nYour order for ${product_name} is awaiting payment. Get ${coupon_discount}% off by paying now: https://your-store.example/checkout/${u_order_number}?coupon_code=${u_coupon_code}.\r\nThanks for choosing us!"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.template` | string | 默认短信模版内容（`${}` 变量格式） |
| `message` | string | 提示信息 |

## 模版变量说明

默认短信模版中使用的变量：

| 变量 | 说明 |
|------|------|
| `${name}` | 收件人-名字 |
| `${order_number}` | 订单编号 |
| `${product_name}` | 订单商品标题 |
| `${amount}` | 订单金额 |
| `${coupon_code}` | 优惠券 |
| `${coupon_discount}` | 优惠（比例） |
| `${u_order_number}` | 用于拼接 url 的订单编号（因为阿里云短信参数最大长度是 40，因此只能把 url 拼接起来） |
| `${u_coupon_code}` | 用于拼接 url 的优惠券（因为阿里云短信参数最大长度是 40，因此只能把 url 拼接起来） |

## 注意

1. **本接口用于重置**：当短信模版被修改后，可通过本接口获取默认短信模版内容，重新保存即可恢复系统默认内容（相当于"重置为默认模版"）。
2. **短信内容里面使用的变量**，参看 [订单强化召回-消息模版-短信变量](./message-sms-vars.md)。
3. 短信变量使用 **`${}` 格式**（与邮件变量的 `{{ }}` liquid 格式不同）。
4. 模版中的结账链接通过 `${u_order_number}` / `${u_coupon_code}` 拼接（阿里云短信参数最大长度为 40）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-default-sms-template' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
