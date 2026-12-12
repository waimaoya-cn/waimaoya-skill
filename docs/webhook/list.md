# webhook-订阅-列表

> 路径：`GET /api/skill/addons-webhook/list`
> 分页获取 webhook 订阅列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 26,
        "shop_id": 15,
        "title": "contacts",
        "url": "https://your-domain.com/api/test/test/webhook2",
        "status": 1,
        "is_auth": 1,
        "secret_key": "YOUR_WEBHOOK_SECRET",
        "fail_max_count": 0,
        "created_at": "2025-02-10 21:52:56",
        "updated_at": "2026-07-17 22:00:21"
      },
      {
        "id": 25,
        "shop_id": 15,
        "title": "测试事件名称",
        "url": "https://your-domain.com/api/test/test/webhook1",
        "status": 1,
        "is_auth": 1,
        "secret_key": "YOUR_WEBHOOK_SECRET",
        "fail_max_count": 0,
        "created_at": "2024-03-16 14:59:06",
        "updated_at": "2026-07-17 22:00:35"
      }
    ],
    "total": 22,
    "pageSize": 2,
    "totalPage": 11
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | webhook 订阅数组 |
| `data.list[].id` | int | webhook 订阅 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | 事件名称 |
| `data.list[].url` | string | Webhook URL（接收推送的地址） |
| `data.list[].status` | int | webhook 订阅状态：1开启，2关闭 |
| `data.list[].is_auth` | int | webhook 推送是否验签：1开启，2关闭 |
| `data.list[].secret_key` | string | 密钥（开启验签时生成） |
| `data.list[].fail_max_count` | int | 执行次数（webhook 发送失败后，继续重新发送次数） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. 列表接口返回订阅基础信息，绑定的**事件类型**通过 [webhook-订阅-详细](./info.md) 获取。
2. `pageNum`、`pageSize` 为选填参数：不传时默认 `pageNum=1`、`pageSize=20`。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-webhook/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
