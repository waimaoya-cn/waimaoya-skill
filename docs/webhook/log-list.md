# webhook-推送-日志列表

> 路径：`GET /api/skill/addons-webhook/detail-list`
> 分页获取 webhook 推送日志列表，可按 webhook 订阅和事件类型筛选。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |
| `webhook_id` | int | 否 | webhook 订阅 ID，不传时返回全部 webhook 的推送日志 |
| `event_type` | int | 否 | 事件类型 code（通过 [webhook-订阅-事件类型下拉条](./event-type-select-list.md) 获取） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
        "updated_at": "2026-08-02 19:21:25"
      },
      {
        "id": 368,
        "shop_id": 15,
        "webhook_id": 25,
        "event_type": 8,
        "url": "https://your-domain.com/api/test/test/webhook1",
        "post_params": {
          "post_data": 7143
        },
        "process_count": 0,
        "process_status": 1,
        "created_at": "2026-08-02 16:30:32",
        "updated_at": "2026-08-02 16:30:32"
      }
    ],
    "total": 133,
    "pageSize": 2,
    "totalPage": 67
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 推送日志数组 |
| `data.list[].id` | int | 推送日志 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].webhook_id` | int | webhook 订阅 ID |
| `data.list[].event_type` | int | 事件类型 code |
| `data.list[].url` | string | 推送的 URL 地址 |
| `data.list[].post_params` | object | 推送的 post 参数（如 `{"post_data": 7143}`，开启验签时包含 access_key 签名） |
| `data.list[].process_count` | int | 处理的次数，默认 0，处理一次，新增 1，直至达到最大的处理次数 |
| `data.list[].process_status` | int | 执行状态：1初始状态，2处理中，3处理失败（可继续进行处理），4最终处理失败，5成功 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. `webhook_id` 为 webhook 订阅 ID，可通过 [webhook-订阅-列表](./list.md) 获取；**选填**，不传时返回全部 webhook 的推送日志。
2. 推送日志详情（含 logs 推送日志）通过 [webhook-推送-日志详细](./log-info.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-webhook/detail-list?pageNum=1&pageSize=2&webhook_id=25&event_type=8' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
