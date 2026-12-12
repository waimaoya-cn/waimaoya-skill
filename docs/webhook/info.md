# webhook-订阅-详细

> 路径：`GET /api/skill/addons-webhook/info`
> 根据 webhook 订阅 ID 获取单个 webhook 订阅的完整详情（含绑定的事件类型）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | webhook 订阅 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 26,
    "shop_id": 15,
    "title": "contacts",
    "url": "https://your-domain.com/api/test/test/webhook2",
    "status": 1,
    "is_auth": 1,
    "secret_key": "YOUR_WEBHOOK_SECRET",
    "fail_max_count": 0,
    "created_at": "2025-02-10 21:52:56",
    "updated_at": "2026-07-17 22:00:21",
    "types": [
      {
        "id": 338,
        "shop_id": 15,
        "webhook_id": 26,
        "event_type": 11,
        "created_at": 1739195581,
        "updated_at": 1739195581
      },
      {
        "id": 339,
        "shop_id": 15,
        "webhook_id": 26,
        "event_type": 12,
        "created_at": 1739195582,
        "updated_at": 1739195582
      },
      {
        "id": 347,
        "shop_id": 15,
        "webhook_id": 26,
        "event_type": 8,
        "created_at": 1784296806,
        "updated_at": 1784296806
      },
      {
        "id": 351,
        "shop_id": 15,
        "webhook_id": 26,
        "event_type": 102,
        "created_at": 1785897448,
        "updated_at": 1785897448
      },
      {
        "id": 352,
        "shop_id": 15,
        "webhook_id": 26,
        "event_type": 6,
        "created_at": 1785897449,
        "updated_at": 1785897449
      },
      {
        "id": 353,
        "shop_id": 15,
        "webhook_id": 26,
        "event_type": 101,
        "created_at": 1785897454,
        "updated_at": 1785897454
      },
      {
        "id": 354,
        "shop_id": 15,
        "webhook_id": 26,
        "event_type": 2,
        "created_at": 1785897456,
        "updated_at": 1785897456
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
| `data` | object | webhook 订阅详情 |
| `data.id` | int | webhook 订阅 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 事件名称 |
| `data.url` | string | Webhook URL（接收推送的地址） |
| `data.status` | int | webhook 订阅状态：1开启，2关闭 |
| `data.is_auth` | int | webhook 推送是否验签：1开启，2关闭 |
| `data.secret_key` | string | 密钥（开启验签时生成） |
| `data.fail_max_count` | int | 执行次数（webhook 发送失败后，继续重新发送次数） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.types` | array | 绑定的事件类型数组 |
| `data.types[].id` | int | 事件类型绑定记录 ID |
| `data.types[].shop_id` | int | 店铺 ID |
| `data.types[].webhook_id` | int | webhook 订阅 ID |
| `data.types[].event_type` | int | 事件类型 code，通过 [webhook-订阅-事件类型下拉条](./event-type-select-list.md) 获取 |
| `data.types[].created_at` | int | 创建时间（Unix 时间戳） |
| `data.types[].updated_at` | int | 更新时间（Unix 时间戳） |
| `message` | string | 提示信息 |

## 注意

1. `id` 必须为已存在的 webhook 订阅 ID，可通过 [webhook-订阅-列表](./list.md) 获取。
2. `types` 为该 webhook 绑定的事件类型列表，更新事件类型时建议先查询再更新（更新为全量更新）。
3. ⚠️ `id` 缺失时返回错误码 `106201001`（webhook id is empty），请确保传入已存在的 webhook 订阅 ID。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-webhook/info?id=26' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
