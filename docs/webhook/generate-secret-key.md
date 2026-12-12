# webhook-订阅-生成密钥

> 路径：`POST /api/skill/addons-webhook/generate-secret-key`
> 为指定的 webhook 订阅生成密钥（secret_key），用于推送数据验签。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | webhook 订阅 ID |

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

1. `id` 为 webhook 订阅 ID，可通过 [webhook-订阅-列表](./list.md) 获取。
2. 生成密钥后，可通过 [webhook-订阅-详细](./info.md) 查看 `secret_key` 字段。
3. 开启验签（`is_auth=1`）后，推送数据时将包含签名 `access_key`，接收方需保存相同的密钥用于验签（验签逻辑见 [插件：webhook](../webhook.md) 的"Webhook-验签"章节）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-webhook/generate-secret-key' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 26
}'
```
