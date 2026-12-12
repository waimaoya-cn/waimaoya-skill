# 订单强化召回-消息模版-默认邮件模版

> 路径：`GET /api/skill/addons-emailrecall/get-default-email-template`
> 获取订单强化召回插件的**默认邮件模版**（html + liquid 语法）。**该 API 的作用：邮件模版重置为默认模版，可以通过该 API 获取默认邮件模版。**当邮件模版被修改后需要恢复系统默认样式时，通过本接口获取默认模版内容重新保存即可。

> 对于邮件模版内容部分，变量的含义可以参看 [订单强化召回-消息模版-邮件变量](./message-email-vars.md)。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "template": "<table id=\"content_table\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-collapse: collapse; width: 100%; background-color: #fff;\">\r\n <tbody>\r\n <tr>\r\n <td>\r\n <table id=\"waimaoya_content\" align=\"center\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-collapse: collapse;max-width: 600px; border: 1px solid #ccc;\">\r\n <tbody>\r\n <tr>\r\n <td>\r\n <table align=\"center\" border=\"0\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-collapse: collapse;\">\r\n <tbody>\r\n <tr>\r\n <td colspan=\"4\">\r\n </td>\r\n </tr>\r\n <tr>\r\n {%- if shop.email_logo_url %}\r\n <td style=\"padding-bottom: 20px; padding-left: 55px; width: 60px;padding-top: 30px;\">\r\n <img style=\"text-align: center;\" width=\"{{ shop.email_logo_width }}\" src=\"{{shop.email_logo_url}}\" alt=\"{{ shop.name }}\">\r\n </td>\r\n {%- endif %}\r\n <td style=\"padding-left: 10px; font-size:16px; font-weight:600; width: 210px; word-break: break-word; color:rgba(33,33,33,1);\">\r\n {{ shop.name }}\r\n </td>\r\n <td style=\"padding: 40px; word-break: keep-all; white-space: nowrap;\">\r\n <div style=\"margin-bottom: 4px; font-size: 13px; color: #333; line-height: 18px; text-align: right;\">\r\n Order No. {{ order.order_number }}\r\n </div>\r\n <div style=\"font-size: 12px; color: #999; line-height: 18px; text-align: right;\">\r\n Placed on {{ order.created_at }}\r\n </div>\r\n </td>\r\n </tr>\r\n {% if order_recall_img %}\r\n <tr>\r\n <td colspan=\"4\">\r\n <img width=\"100%\" src=\"{{ order_recall_img }}\">\r\n </td>\r\n <td></td>\r\n <td></td>\r\n </tr>\r\n {% endif %}\r\n <tr>\r\n <td style=\"font-size:24px; font-weight:600; color:rgba(33,33,33,1); padding-top: 50px; padding-left: 50px; padding-right: 50px; text-align: center;\" colspan=\"4\">\r\n You left items in your cart\r\n </td>\r\n </tr>\r\n <tr>\r\n <td style=\"font-size:14px; font-weight:400; color:rgba(33,33,33,1); padding-top: 24px; text-align: center; padding-left: 50px; padding-right: 50px;\" colspan=\"4\">\r\n Hi {{ order.shippingAddress.first_name }} {{ order.shippingAddress.last_name }},<br>\r\n You added items to your shopping cart and haven't completed your purchase. You can complete it now while they're still available.\r\n </td>\r\n </tr>\r\n <tr>\r\n <td style=\"height:38px; text-align: center; border-radius:19px;padding-top: 20px;\" colspan=\"4\">\r\n <a style=\"height:38px; text-decoration: none; display: inline-block; text-align:center; font-size:14px; color:#FFFFFF; background:#333; border-radius: 19px; padding-right: 41px; padding-left: 41px; line-height: 38px;\" href=\"{{ order.view_url }}\" target=\"_blank\">Items in your cart</a>\r\n </td>\r\n </tr>\r\n <tr style=\"background: #fff; text-align: center;\">\r\n <td style=\"font-size:12px; line-height:20px; padding-top: 5px;\" colspan=\"4\">\r\n <span style=\"color:rgba(156,156,156,1);\">or</span>\r\n <a style=\"color:#1567BB; text-decoration: underline;\" href=\"{{shop.url}}\">Visit Our Store</a>\r\n </td>\r\n </tr>\r\n <tr>\r\n <td style=\"font-size:14px; font-weight:400; color:rgba(33,33,33,1); text-align: center; padding-bottom: 32px;\" colspan=\"2\"></td>\r\n </tr>\r\n </tbody>\r\n </table>\r\n <table id=\"order-detail\" align=\"center\" border=\"0\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-collapse: collapse;\">\r\n <tbody>\r\n <tr>\r\n <td style=\"padding: 0 45px;\">\r\n <table align=\"center\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" width=\"100%\" style=\"border-collapse: collapse;border-top: 1px solid #E5E5E5;\">\r\n <tbody>\r\n <tr>\r\n <td style=\"padding-top: 40px;font-size:16px;font-weight:500;color:#212121;line-height:22px;\">\r\n Complete Your Purchase\r\n </td>\r\n </tr>\r\n <tr>\r\n <td>\r\n <table border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-collapse: collapse; width: 100%; table-layout: fixed;\">\r\n <tbody>\r\n {% for line in order.items %}\r\n <tr style=\"vertical-align: top;\">\r\n <td rowspan=\"2\" style=\"width: 105px; padding-top: 32px;\">\r\n <img width=\"85px\" title=\"\" src=\"{{ line.image }}\">\r\n </td>\r\n <td colspan=\"2\" style=\"color: #777777; font-size: 12px; line-height: 14px; padding:32px 0 0; border-bottom: 1px solid #E5E5E5;\">\r\n <div style=\"color: #333; font-size: 14px;line-height: 16px;\">{{ line.product_title }}</div>\r\n {% if line.variant_title %}\r\n <div style=\"min-height: 17px; padding: 2px 0\"><span>Style: </span><span style=\"word-break: break-all;\">{{ line.variant_title }}</span></div>\r\n {% endif %}\r\n <div style=\"min-height: 17px; padding: 2px 0\"><span>Price: </span><span style=\"word-break: break-all;\">{{ order.symbol }}{{ line.curr_price }} </span></div>\r\n </td>\r\n </tr>\r\n <tr style=\"vertical-align: top;font-size: 14px;font-weight: 400;color: #30354D;line-height: 16px;\">\r\n <td style=\"text-align: left; padding: 8px 0;\">Qty: {{ line.qty }}</td>\r\n <td style=\"text-align: right; padding: 8px 0;\">{{ order.symbol }}{{ line.curr_row_price }}</td>\r\n </tr>\r\n {% endfor %}\r\n </tbody>\r\n </table>\r\n </td>\r\n </tr>\r\n <tr>\r\n <td style=\"padding-bottom: 32px;\"></td>\r\n </tr>\r\n </tbody>\r\n </table>\r\n </td>\r\n </tr>\r\n </tbody>\r\n </table>\r\n </td>\r\n </tr>\r\n <tr>\r\n <td>\r\n <table align=\"center\" border=\"0\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-collapse: collapse; width: 100%;\">\r\n <tbody>\r\n <tr>\r\n <td style=\"background-color: #F7F7F7;padding-top: 32px;padding-bottom: 10px;text-align: center;font-size:16px;font-weight:600;color:#333;line-height:22px;\">\r\n Need Assistance? Talk to us.\r\n </td>\r\n </tr>\r\n <tr>\r\n <td style=\"background-color: #F7F7F7;padding-left: 50px;padding-right: 50px;text-align: center;font-size:14px;color:#777;line-height:21px;\">\r\n We'll do everything we can to make sure you love your experience with us. Have any questions or feedback? Contact us at\r\n <a style=\"color: #1567BB; text-decoration: none;\" href=\"mailto:{{ shop.email }}\" rel=\"noopener\" target=\"_blank\">【{{ shop.email }}】</a>\r\n {% if shop.phone %}\r\n or Contact us by phone： {{ shop.phone }}\r\n {% endif %}\r\n </td>\r\n </tr>\r\n <tr>\r\n <td style=\"background-color: #F7F7F7;padding-top: 20px;padding-bottom: 32px;text-align: center;font-size:14px;color:#777;line-height:20px;\">\r\n This email was sent by 【{{ shop.name }}】\r\n </td>\r\n </tr>\r\n </tbody>\r\n </table>\r\n </td>\r\n </tr>\r\n </tbody>\r\n </table>\r\n </td>\r\n </tr>\r\n </tbody>\r\n</table>\r\n{{ order.track_image }}"
  },
  "message": "success"
}
```

> 说明：返回示例中 `template` 为完整 html 模版（为便于阅读，示例已精简样式细节，变量结构完整保留）。实际返回为完整模版内容。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.template` | string | 默认邮件模版内容（html + liquid 语法） |
| `message` | string | 提示信息 |

## 模版变量说明

| 变量 | 说明 |
|------|------|
| `shop.name` | 店铺名称 |
| `shop.email_logo_url` / `shop.email_logo_width` | 店铺邮件 logo 地址 / 宽度 |
| `shop.url` | 店铺链接 |
| `shop.email` / `shop.phone` | 店铺邮箱 / 电话 |
| `order.order_number` | 订单编号 |
| `order.created_at` | 下单时间 |
| `order.view_url` | 订单查看链接 |
| `order.shippingAddress.first_name` / `last_name` | 收货人姓名 |
| `order.symbol` | 货币符号 |
| `order.items` | 订单商品列表，循环变量 `line`：`image`（商品图）、`product_title`（商品名）、`variant_title`（规格）、`qty`（数量）、`curr_price`（单价）、`curr_row_price`（行小计） |
| `order_recall_img` | 召回图片 |
| `order.track_image` | 追踪邮件打开状态的跟踪图片（**必须在邮件模版中存在**，否则保存模版会失败） |

## 注意

1. **本接口用于重置**：当邮件模版被修改后，可通过本接口获取默认邮件模版内容，重新保存即可恢复系统默认样式（相当于"重置为默认模版"）。
2. **邮件模版内容中变量的含义**，可参看 [订单强化召回-消息模版-邮件变量](./message-email-vars.md)。
3. 默认模版为英文，如需其他语言需自行修改模版文字。
4. **`{{ order.track_image }}` 为邮件模版必填变量**：保存邮件模版时，邮件内容中必须包含该变量（用于追踪邮件打开状态），否则保存失败。
5. 系统示例邮件模版列表见 [订单强化召回-消息模版-系统示例邮件模版列表](./message-system-example-email-theme.md)；保存模版见 [订单强化召回-消息模版-保存](./message-template-save.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-default-email-template' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
