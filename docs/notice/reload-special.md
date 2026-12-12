# 消息通知-邮件模版-指定强制还原

> 路径：`POST /api/skill/addons-notice/reload-special-email-theme`
> 将指定类型的邮件模版重置为系统默认模版。与 [消息通知-邮件模版-全部强制还原](./reload-all.md) 不同，此接口仅影响传入的 `type` 对应的模版，其他模版不受影响。**操作不可逆，请谨慎使用。**

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | int | 是 | 邮件类型 ID，可通过 [消息通知-邮件模版-列表](./theme-list.md) 或 [消息通知-邮件模版-详细](./theme-info.md) 获取 |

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
1. 仅重置指定 `type` 对应的邮件模版，不影响其他模版
2. 重置后该模版的自定义修改将被覆盖，且多语言模版也会被清理
3. 操作不可逆
4. 如需重置全部模版，请使用 [消息通知-邮件模版-全部强制还原](./reload-all.md)

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/reload-special-email-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"type":11}'
```

## 补充说明（实测/建议）
1. > ⚠️ 此操作 **不可逆**，调用后：
2. │   "⚠️ 将 type=X（XX邮件）还原为系统默认模版，自定义修改和多语言模版会被清空。