# 订单强化召回-消息模版-系统示例邮件模版列表

> 路径：`GET /api/skill/addons-emailrecall/get-all-theme-template`
> 获取订单强化召回插件的**系统示例邮件模版列表**（内置多套示例模版，含模版名称、邮件主题、html 内容）。**该 API 的作用：创建不同类型的邮件消息时，可以从系统示例邮件模版列表中选择一个**（如默认、无折扣、有折扣等场景）。

> 对于邮件模版内容部分，变量的含义可以参看 [订单强化召回-消息模版-邮件变量](./message-email-vars.md)。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "templates": [
      {
        "name": "默认",
        "subject": "You have a pending order",
        "body_html": "<table id=\"content_table\" ...>...</table>"
      },
      {
        "name": "无折扣-提醒客户",
        "subject": "Did you change your mind",
        "body_html": "<table id=\"content_table\" ...>...</table>"
      },
      {
        "name": "无折扣-询问客户弃购原因",
        "subject": "You have a pending order",
        "body_html": "<table id=\"content_table\" ...>...</table>"
      },
      {
        "name": "有折扣-1",
        "subject": "Final Opportunity- Last Chance to Use Your Discount！",
        "body_html": "<table id=\"content_table\" ...>...</table>"
      },
      {
        "name": "有折扣-2",
        "subject": "Luck for you- Extra Discount Awaits You!",
        "body_html": "<table id=\"content_table\" ...>...</table>"
      }
    ]
  },
  "message": "success"
}
```

> 说明：`body_html` 为完整 html 模版（html + liquid 语法），结构与 [订单强化召回-消息模版-默认邮件模版](./message-email-default-theme.md) 一致，示例中省略。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.templates` | array | 系统示例邮件模版列表 |
| `data.templates[].name` | string | 模版名称（用于标识） |
| `data.templates[].subject` | string | 邮件主题 |
| `data.templates[].body_html` | string | 邮件 html 内容（html + liquid 语法） |
| `message` | string | 提示信息 |


## 模版清单

| name（模版名称） | subject（邮件主题） | 说明 |
|------|------|------|
| 默认 | You have a pending order | 基础召回邮件，含"Items in your cart"按钮 |
| 无折扣-提醒客户 | Did you change your mind | 无折扣场景，提醒客户完成购买 |
| 无折扣-询问客户弃购原因 | You have a pending order | 无折扣场景，含联系邮箱展示，询问弃购原因 |
| 有折扣-1 | Final Opportunity- Last Chance to Use Your Discount！ | 含优惠券（`{{ coupon_code }}` / `{{ coupon_discount }}`），"Claim Your Discount！"按钮 |
| 有折扣-2 | Luck for you- Extra Discount Awaits You! | 含优惠券，红色高亮折扣文案 |

## 注意

1. **本接口用于创建消息时选择模版**：创建不同类型的邮件消息时，可从系统示例邮件模版列表中选择一个（如默认、无折扣-提醒客户、无折扣-询问弃购原因、有折扣-1、有折扣-2）。
2. 各示例模版的 liquid 变量与默认模版一致（详见 [订单强化召回-消息模版-默认邮件模版](./message-email-default-theme.md) 的"模版变量说明"）；**有折扣**模版额外使用 `{{ coupon_code }}`（优惠券码）和 `{{ coupon_discount }}`（优惠折扣文案）。
3. **邮件模版内容中变量的含义**，可参看 [订单强化召回-消息模版-邮件变量](./message-email-vars.md)；**短信模版内容中变量的含义**，可参看 [订单强化召回-消息模版-短信变量](./message-sms-vars.md)。
4. 如需使用某个示例模版，可将对应 `body_html` 内容保存为消息模版（见 [订单强化召回-消息模版-保存](./message-template-save.md)）。


## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-all-theme-template' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
