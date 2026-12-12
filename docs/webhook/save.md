# webhook-订阅-保存

> 路径：`POST /api/skill/addons-webhook/save`
> 新增或更新 webhook 订阅。携带 `id` 为更新已有订阅，不带 `id` 为新增订阅。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | webhook 订阅 ID，**更新时必传**，新增时无需传递 |
| `status` | int | 是 | webhook 订阅状态：1开启，2关闭 |
| `is_auth` | int | 是 | webhook 推送是否验签：1开启，2关闭 |
| `url` | string | 是 | Webhook URL（接收推送的地址） |
| `title` | string | 是 | 事件名称 |
| `fail_max_count` | int | 是 | 执行次数（webhook 发送失败后，继续重新发送次数） |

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
    "updated_at": "2026-07-17 22:00:21"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的 webhook 订阅完整数据 |
| `data.id` | int | webhook 订阅 ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

data 字段说明与 [webhook-订阅-详细](./info.md) 的 data 字段一致（不含 types）。

## 注意

1. `status`、`is_auth`、`url`、`title`、`fail_max_count` 均为必填。
2. 开启验签（`is_auth=1`）后，需要通过 [webhook-订阅-生成密钥](./generate-secret-key.md) 生成密钥（secret_key），推送数据时将包含签名 `access_key`。
3. 保存订阅后，需要通过 [webhook-订阅-更新事件类型](./update-event-types.md) 绑定事件类型，webhook 才会生效。
4. 更新时建议先通过 [webhook-订阅-详细](./info.md) 获取订阅完整数据，在此基础上修改后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-webhook/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "is_auth": 1,
  "url": "https://your-domain.com/api/test/test/webhook2",
  "title": "contacts",
  "fail_max_count": 0,
  "id": 26
}'
```
