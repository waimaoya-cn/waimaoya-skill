# 信任徽章-删除

> 路径：`POST /api/skill/addons-securepay/trust-badge-delete`
> 删除信任徽章（按 ids 批量删除）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 徽章 ID 数组，如 `[4]` |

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
| `data` | array | 返回数据，删除成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. ids 支持批量删除，可传入多个徽章 ID。
2. ids 缺失或非数组时返回错误码 105300003（payment ids empty or not array）；传入不存在的 ID 时静默忽略，仍返回 200。
3. 徽章 ID 可通过 [信任徽章-列表](./trust-badge-list.md) 接口获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-securepay/trust-badge-delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [4]
}'
```
