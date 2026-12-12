# webhook-订阅-更新事件类型

> 路径：`POST /api/skill/addons-webhook/save-webhook-event-types`
> 更新 webhook 订阅绑定的事件类型。

> **注意**：更新是**全量更新**，需要先通过 [webhook-订阅-详细](./info.md) 查询当前绑定的事件类型，再提交完整的 `event_types` 数组。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `webhook_id` | int | 是 | webhook 订阅 ID |
| `event_types` | array | 是 | 事件类型 code 数组（通过 [webhook-订阅-事件类型下拉条](./event-type-select-list.md) 获取） |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意

1. `webhook_id` 为 webhook 订阅 ID，可通过 [webhook-订阅-列表](./list.md) 获取。
2. **更新是全量更新**：提交的 `event_types` 数组会整体替换该 webhook 原有的事件类型，请先通过 [webhook-订阅-详细](./info.md) 查询当前绑定的事件类型，在此基础上增删后提交完整数组。
3. `event_types` 为事件类型 code 数组（如 1=订单创建、4=订单支付成功、8=商品更新等），通过 [webhook-订阅-事件类型下拉条](./event-type-select-list.md) 获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-webhook/save-webhook-event-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "webhook_id": 26,
  "event_types": [11, 12, 8, 102, 6, 101, 2, 5]
}'
```
