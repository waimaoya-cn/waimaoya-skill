# 消息通知-邮件模版-测试邮件发送

> 路径：`POST /api/skill/addons-notice/test`
> 使用指定的邮件模版，向指定邮箱发送一封测试邮件，用于预览和验证模版效果。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `email_type` | int | 是 | 邮件类型 ID，对应 [消息通知-邮件类型](./types.md) 中的 `type`，可通过 [消息通知-邮件模版-列表](./theme-list.md) 或 [消息通知-邮件模版-详细](./theme-info.md) 获取 |
| `to_email_address` | string | 是 | 接收测试邮件的邮箱地址 |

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
| `data` | array | 成功时为空数组 `[]` |

## 注意
1. 发送前请确保 [消息通知-邮件配置-获取](./email-config-get.md) 中的 SMTP 设置正确，且 `email_status` 为开启状态
2. 测试邮件使用当前店铺的模版和配置进行发送，可用于验证修改后的模版效果
3. 不同 `email_type` 对应的模版变量不同，测试邮件会使用模拟数据填充模板变量

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/test' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"email_type":11,"to_email_address":"customer@example.com"}'
```
