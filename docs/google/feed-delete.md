# google feed-删除

> 路径：`POST /api/skill/addons-google/delete-feed`
> 批量删除 Google Merchant Center（GMC）feed，通过 `ids` 数组指定要删除的 feed ID 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | feed ID 数组，如 `[193]`、`[193, 220]` |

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
1. `ids` 为 feed ID 数组，可通过 [google feed-列表](./feed-list.md) 获取。
2. 删除后该 feed 将不再生成/更新，如需恢复需重新通过 [google feed-保存](./feed-save.md) 创建。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-google/delete-feed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [193]
}'
```
