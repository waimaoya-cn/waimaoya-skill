# 插件：消息通知-获取邮件配置

> 路径：`GET /api/skill/addons-notice/get`
> 获取店铺邮件配置信息，包括邮件开关状态、店铺信息、联系信息、发送行为配置、SMTP 配置等。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "email_status": 1,
        "store_name": "waimaoya",
        "store_logo": "/common/15/image/2022/11/11/44dc31a88ef6d578e12fb1bc5947b337.webp",
        "store_logo_width": "100",
        "email_from": "waimaoya 666",
        "email_address": "customer@example.com",
        "merchant_receive_order_email": "customer@example.com",
        "phone": "3123234214324",
        "send_contacts_customer": 2,
        "send_newsletter_merchant": 2,
        "send_b2b_inquire_customer": 1,
        "send_b2c_inquire_customer": 2,
        "smtp_force_use_admin": "2",
        "smtp_from": "",
        "smtp_host": "smtpdm.aliyun.com",
        "smtp_account": "customer@example.com",
        "smtp_password": "fdaD********Ufas",
        "smtp_port": "80",
        "smtp_encryption_type": "tls"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `code` | int | 是 | 状态码，`200` 表示成功 |
| `message` | string | 是 | 执行结果的文字描述 |
| `data.email_status` | int | 是 | 邮件功能总开关：`1` 开启，`2` 关闭 |
| `data.store_name` | string | 是 | 店铺名称 |
| `data.store_logo` | string | 是 | 店铺 Logo 路径 |
| `data.store_logo_width` | string | 是 | Logo 宽度（px 值） |
| `data.email_from` | string | 否 | 发件人显示名称。顾客收到的邮件在邮件列表中显示的名称。如果不填写，则使用店铺名称 |
| `data.email_address` | string | 是 | 回复邮箱地址（SMTP Reply-To）。客户收到邮件后进行回复时，回复邮件对应的收件人地址 |
| `data.merchant_receive_order_email` | string | 否 | 商家接收订单通知的邮箱。如果填写，当顾客在前台商城结账支付完成后，在给顾客发送订单确认邮件的同时，也给商家发送一封新订单提醒邮件；如果不填写，则不发送商家邮件 |
| `data.phone` | string | 是 | 联系电话号码 |
| `data.send_contacts_customer` | int | 是 | Contacts 表单提交后，是否同时给顾客发送邮件副本：`1` 开启，`2` 关闭 |
| `data.send_newsletter_merchant` | int | 是 | 顾客订阅 Newsletter 后，是否同时给商家发送邮件：`1` 开启，`2` 关闭 |
| `data.send_b2b_inquire_customer` | int | 是 | B2B 店铺：顾客询盘后是否同时给顾客发送邮件：`1` 开启，`2` 关闭 |
| `data.send_b2c_inquire_customer` | int | 是 | B2C 店铺：顾客询盘后是否同时给顾客发送邮件：`1` 开启，`2` 关闭 |
| `data.smtp_force_use_admin` | string | 是 | SMTP 配置模式：`1` 托管配置（使用服务端后台配置），`2` 独立配置（店铺单独配置）。仅 `2` 时以下 SMTP 字段有效 |
| `data.smtp_from` | string | 否 | SMTP 发件人参数。大多数情况下和 `smtp_account` 相同，可留空。如果不相同则必须填写，否则 SMTP 服务器验证发件人时会报错。例如 SendGrid 邮件商：`smtp_account` 为 apikey，`smtp_from` 必须填写为 `customer@example.com`。仅独立配置时有效 |
| `data.smtp_host` | string | 是 | SMTP 服务器地址（仅独立配置时有效） |
| `data.smtp_account` | string | 是 | SMTP 账号（仅独立配置时有效） |
| `data.smtp_password` | string | 是 | SMTP 密码（接口返回脱敏处理，仅独立配置时有效） |
| `data.smtp_port` | string | 是 | SMTP 端口（仅独立配置时有效） |
| `data.smtp_encryption_type` | string | 是 | SMTP 加密方式，如 `tls`、`ssl`、`starttls` |

## 注意
1. SMTP 相关字段（`smtp_from` 至 `smtp_encryption_type`）仅在 `smtp_force_use_admin = 2`（独立配置模式）时才有效；托管模式下这些字段可能为空
2. `smtp_password` 接口返回已做脱敏处理，实际使用需通过设置接口获取或修改
3. B2B/B2C 询盘发送字段的生效取决于当前店铺类型

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-notice/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
