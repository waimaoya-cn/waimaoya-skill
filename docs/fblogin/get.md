# facebook登录-获取配置

> 路径：`GET /api/skill/addons-fblogin/get`
> 获取 Facebook 登录插件的配置信息（开启状态、Facebook App ID）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "app_id": "9200316746708316"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.app_id` | string | Facebook 应用的 App ID |
| `message` | string | 提示信息 |

## 注意

1. `app_id` 为 Facebook 应用的 App ID，需在 Facebook 开发者平台创建应用后获取。
2. 保存配置使用 [facebook登录-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-fblogin/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
