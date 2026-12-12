# webhook-推送-日志详细

> 路径：`GET /api/skill/addons-webhook/detail-info`
> 根据推送日志 ID 获取单个 webhook 推送日志的完整详情（含推送 logs）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 推送日志 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 371,
    "shop_id": 15,
    "webhook_id": 25,
    "event_type": 8,
    "url": "https://your-domain.com/api/test/test/webhook1",
    "post_params": {
      "post_data": 7143
    },
    "process_count": 0,
    "process_status": 1,
    "created_at": "2026-08-02 19:21:25",
    "updated_at": "2026-08-02 19:21:25",
    "logs": []
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 推送日志详情 |
| `data.id` | int | 推送日志 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.webhook_id` | int | webhook 订阅 ID |
| `data.event_type` | int | 事件类型 code |
| `data.url` | string | 推送的 URL 地址 |
| `data.post_params` | object | 推送的 post 参数（如 `{"post_data": 7143}`，开启验签时包含 access_key 签名） |
| `data.process_count` | int | 处理的次数，默认 0，处理一次，新增 1，直至达到最大的处理次数 |
| `data.process_status` | int | 执行状态：1初始状态，2处理中，3处理失败（可继续进行处理），4最终处理失败，5成功 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.logs` | array | 推送日志数组（推送过程中的详细记录，可能为空） |
| `message` | string | 提示信息 |

## 注意

1. `id` 为推送日志 ID，可通过 [webhook-推送-日志列表](./log-list.md) 获取。
2. `logs` 字段为推送过程中的详细日志记录（示例中为空数组），可用于排查推送失败原因。
3. `id` 缺失或为空时返回 `code=106201001`（webhook id is empty）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-webhook/detail-info?id=371' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
