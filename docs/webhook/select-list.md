# webhook-订阅-下拉条列表

> 路径：`GET /api/skill/addons-webhook/get-webhook-arr`
> 获取 webhook 订阅下拉条列表（用于页面下拉选择）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "webhook": [
      {
        "id": 26,
        "title": "contacts"
      },
      {
        "id": 25,
        "title": "测试事件名称"
      },
      {
        "id": 24,
        "title": "Webhook配置方案2"
      }
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | webhook 下拉条数据 |
| `data.webhook` | array | webhook 订阅数组 |
| `data.webhook[].id` | int | webhook 订阅 ID |
| `data.webhook[].title` | string | webhook 事件名称 |
| `message` | string | 提示信息 |

## 注意

1. 返回的 `id` 用于 [webhook-推送-日志列表](./log-list.md) 等接口的 `webhook_id` 参数。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-webhook/get-webhook-arr' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
