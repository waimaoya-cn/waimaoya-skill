# 插件：消息通知-邮件类型

> 路径：`GET /api/skill/addons-notice/get-email-types`
> 获取消息通知的邮件类型列表，包含每种邮件类型的 type ID、三语标题以及描述信息。类型 `type` 值对应 [消息通知-邮件模版-列表](./theme-list.md) 中的 `type` 字段。注意：此处的 `type` 与邮件模板分类接口的 `type` 无关联，两者相互独立。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "type": 1,
            "label": "欢迎新注册会员",
            "title_cn": "",
            "title_tw": "歡迎新註冊會員",
            "title_en": "Welcome new members",
            "desc_cn": "客户使用邮箱注册账号成功后，会给客户发送一封注册成功的邮件",
            "desc_tw": "客戶使用郵箱註冊帳號成功後，會寄給客戶一封註冊成功的郵件",
            "desc_en": "After the customer successfully registers an account using an email address, a successful registration email will be sent to the customer"
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data[].type` | int | 邮件类型 ID，全局唯一 |
| `data[].label` | string | 邮件类型名称（默认值） |
| `data[].title_cn` | string | 简体中文标题 |
| `data[].title_tw` | string | 繁体中文标题 |
| `data[].title_en` | string | 英文标题 |
| `data[].desc_cn` | string | 简体中文描述 |
| `data[].desc_tw` | string | 繁体中文描述 |
| `data[].desc_en` | string | 英文描述 |

## 邮件类型枚举

| type | 邮件类型 | 说明 |
|------|----------|------|
| `1` | 欢迎新注册会员 | 客户邮箱注册成功后发送注册成功邮件 |
| `2` | 忘记密码邮件 | 客户通过邮箱重置密码 |
| `3` | 用户订单提交 | 客户下单并支付成功后发送 |
| `4` | 用户contacts邮件 | 顾客在 Contacts 页面留言后发送给商家 |
| `5` | 发货通知 | 订单包裹发货后发送给用户 |
| `6` | 收货通知 | 订单包裹收货后发送给用户 |
| `7` | 订单取消 | 客户取消订单后发送 |
| `8` | 订单退款 | 订单售后退款后发送 |
| `9` | 未完成订单召回 | 用户订单未完成时发送召回邮件 |
| `10` | 游客邮箱验证码登录 | 游客通过邮箱验证码登录查看订单 |
| `11` | 用户询价邮件 | 顾客在询价页面留言后发送给商家 |
| `12` | 商家订单邮件 | B2C 客户下单后同步发送给商家 |
| `13` | 商品说明文件下载 | 以邮件附件形式发送商品说明文件 |
| `14` | 邮件订阅（Newsletter） | 客户订阅成功后发送确认邮件 |
| `15` | 订单支付处理中 | 支付状态处理中时发送 |
| `16` | 先用后付-账单邮件 | 多订单生成账单后发送 PDF 账单 |

## 注意

1. 类型 `type` 值对应 [消息通知-邮件模版-列表](./theme-list.md) 中的 `type` 字段。
2. 此处的 `type` 与邮件分类接口的 `type` 无关联，两者相互独立。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-notice/get-email-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
