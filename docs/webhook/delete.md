# webhook-订阅-删除

> 路径：`POST /api/skill/addons-webhook/delete`
> 批量删除 webhook 订阅，通过 `ids` 数组指定要删除的订阅 ID 列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | webhook 订阅 ID 数组，如 `[2]`、`[2, 25]` |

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

1. `ids` 为 webhook 订阅 ID 数组，可通过 [webhook-订阅-列表](./list.md) 获取。
2. 删除后该订阅不再推送数据，如需恢复需重新通过 [webhook-订阅-保存](./save.md) 创建。
3. ⚠️ `ids` 缺失或非数组时返回错误码 `106201003`（webhook id is empty），请确保传入合法的 ID 数组。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-webhook/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [2]
}'
```
