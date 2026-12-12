# webhook-获取配置

> 路径：`GET /api/skill/addons-webhook/get`
> 获取 webhook 插件的配置信息（插件开关状态）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 插件开关状态：1开启，2关闭 |
| `message` | string | 提示信息 |

## 注意

1. 保存配置使用 [webhook-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-webhook/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
