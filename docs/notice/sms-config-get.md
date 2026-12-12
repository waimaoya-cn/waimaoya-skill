# 消息通知-短信配置-获取

> 路径：`GET /api/skill/addons-notice/sms-get`
> 获取店铺阿里云短信配置信息。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "key_id": "LTAI5t9H********N9WGgJ55",
        "key_secret": "sA61ZXwS**************cz0oeetQ",
        "status": 1,
        "force_use_admin": "2"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.status` | int | 短信功能开关：`1` 开启，`2` 关闭 |
| `data.force_use_admin` | string | 配置模式：`1` 托管配置（使用服务端后台配置），`2` 独立配置（店铺单独配置）。仅 `2` 时 `key_id` / `key_secret` 有效 |
| `data.key_id` | string | 阿里云短信 Access Key ID（接口返回脱敏，独立配置时有效） |
| `data.key_secret` | string | 阿里云短信 Access Key Secret（接口返回脱敏，独立配置时有效） |

## 注意
1. `key_id` 和 `key_secret` 接口返回已做脱敏处理，仅 `force_use_admin = 2` 时才有值
2. `force_use_admin = 1`（托管配置）时，无需关注 `key_id` / `key_secret`

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-notice/sms-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
