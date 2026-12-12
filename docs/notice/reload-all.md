# 消息通知-邮件模版-全部强制还原

> 路径：`POST /api/skill/addons-notice/reload-email-theme`
> 将店铺的所有邮件模版强制重置为系统默认模版。调用后所有自定义修改将被覆盖，同时多语言模版也会被清理。**此操作不可逆，请谨慎使用。**

## 请求参数

本接口无需传递 Body 参数。 ---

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
1. 此操作会将所有邮件模版重置为系统默认模版，覆盖所有自定义修改
2. 多语言邮件模版也会被一并清理
3. 操作不可逆，调用前请确认

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/reload-email-theme' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. > ⚠️ 此操作 **不可逆**，调用后：
2. │   "⚠️ 全部强制还原将覆盖所有自定义邮件模版，多语言模版也会被清空。