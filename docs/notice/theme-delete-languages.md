# 消息通知-邮件模版-删除多语言邮件模版

> 路径：`POST /api/skill/addons-notice/delete-lang-email`
> 删除指定的多语言邮件模版记录。**此操作不可逆，请谨慎使用。**

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 多语言模版记录 ID，通过 [消息通知-邮件模版-获取多语言邮件模版](./theme-get-languages.md) 中的 `data.lang_emails[].id` 获取 |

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

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/delete-lang-email' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id":3917}'
```

## 注意

1. **此操作不可逆，请谨慎使用。**
2. `id` 为多语言模版记录 ID，通过 [消息通知-邮件模版-获取多语言邮件模版](./theme-get-languages.md) 中的 `data.lang_emails[].id` 获取。