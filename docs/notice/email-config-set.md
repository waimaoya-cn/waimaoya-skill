# 插件：消息通知-保存邮件配置

> 路径：`POST /api/skill/addons-notice/set`
> 保存/更新店铺邮件配置信息。提交的字段会覆盖现有配置，未提交的字段保持原有值不变。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `email_status` | int | 是 | 邮件功能总开关：`1` 开启，`2` 关闭 |
| `store_name` | string | 是 | 店铺名称 |
| `store_logo` | string | 是 | 店铺 Logo 路径。如需上传本地图片，先调用 [图片-上传图片] 接口获取图片路径，再将返回的路径填写为此字段值 |
| `store_logo_width` | string | 是 | Logo 宽度（px 值） |
| `email_address` | string | 是 | 回复邮箱地址（SMTP Reply-To）。客户收到邮件后进行回复时，回复邮件对应的收件人地址 |
| `send_contacts_customer` | int | 是 | Contacts 表单提交后，是否同时给顾客发送邮件副本：`1` 开启，`2` 关闭 |
| `send_newsletter_merchant` | int | 是 | 顾客订阅 Newsletter 后，是否同时给商家发送邮件：`1` 开启，`2` 关闭 |
| `send_b2b_inquire_customer` | int | 是 | B2B 店铺：顾客询盘后是否同时给顾客发送邮件：`1` 开启，`2` 关闭 |
| `send_b2c_inquire_customer` | int | 是 | B2C 店铺：顾客询盘后是否同时给顾客发送邮件：`1` 开启，`2` 关闭 |
| `email_from` | string | 否 | 发件人显示名称。顾客收到的邮件在邮件列表中显示的名称。如果不填写，则使用店铺名称 |
| `merchant_receive_order_email` | string | 否 | 商家接收订单通知的邮箱。如果填写，当顾客在前台商城结账支付完成后，在给顾客发送订单确认邮件的同时，也给商家发送一封新订单提醒邮件；如果不填写，则不发送商家邮件 |
| `phone` | string | 否 | 联系电话号码 |
| `smtp_force_use_admin` | int | 是 | SMTP 配置模式：`1` 托管配置（使用服务端后台配置），`2` 独立配置 |
| `smtp_host` | string | 条件 | SMTP 服务器地址。`smtp_force_use_admin = 2` 时必填 |
| `smtp_from` | string | 条件 | SMTP 发件人参数。大多数情况下和 `smtp_account` 相同，可留空。如果不相同则必须填写，否则 SMTP 服务器验证发件人时会报错。例如 SendGrid：`smtp_account` 为 apikey，`smtp_from` 必填为实际发件邮箱。`smtp_force_use_admin = 2` 时必填 |
| `smtp_account` | string | 条件 | SMTP 账号。`smtp_force_use_admin = 2` 时必填 |
| `smtp_password` | string | 条件 | SMTP 密码。`smtp_force_use_admin = 2` 时必填 |
| `smtp_port` | string | 条件 | SMTP 端口。`smtp_force_use_admin = 2` 时必填 |
| `smtp_encryption_type` | string | 否 | SMTP 加密方式，如 `tls`、`ssl`、`starttls`。选填，可为空 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 成功时为空数组 `[]`，失败时可能包含错误详情 |

## 注意
1. 基础必填字段和发送行为字段必须提交，不可为空
2. 当 `smtp_force_use_admin = 2`（独立配置）时，`smtp_host`、`smtp_from`、`smtp_account`、`smtp_password`、`smtp_port` 为必填；`smtp_encryption_type` 为选填，可为空
3. 当 `smtp_force_use_admin = 1`（托管配置）时，SMTP 字段无需提交
4. `smtp_password` 提交时请使用实际密码（非脱敏后的值），设置成功后再次获取时会显示脱敏值
5. B2B/B2C 询盘发送字段的取值应根据当前店铺类型确定

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "send_contacts_customer": 2,
    "send_newsletter_merchant": 2,
    "send_b2b_inquire_customer": 1,
    "send_b2c_inquire_customer": 2,
    "email_status": 1,
    "store_name": "waimaoya",
    "store_logo": "/common/15/image/2022/11/11/44dc31a88ef6d578e12fb1bc5947b337.webp",
    "store_logo_width": "100",
    "email_from": "waimaoya 666",
    "email_address": "customer@example.com",
    "phone": "3123234214324",
    "merchant_receive_order_email": "customer@example.com",
    "smtp_host": "smtpdm.aliyun.com",
    "smtp_from": "",
    "smtp_account": "customer@example.com",
    "smtp_password": "fdaD********Ufas",
    "smtp_port": "80",
    "smtp_encryption_type": "tls",
    "smtp_force_use_admin": 2
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 先调用 Get 获取当前配置，在返回数据基础上修改需要变更的字段，再提交。
2. > 注意：`store_logo_width` 建议设为 Logo 实际宽度（px），上传后可从返回的 `data.width` 获取。

| 字段 | 说明 |
|------|------|
| 字段 | 说明 |
|------|------|
| `smtp_password` 含连续 4 个及以上 `*`（如 `****` 或 `********`） | ⚠️ 脱敏格式 → **跳过 SMTP 验证**，直接保存（密码原样提交，API 自动处理） |
