# bing-feed-删除

> 路径：`POST /api/skill/addons-bing/delete-feed`
> 批量删除 bing feed（按 ids 数组）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | feed ID 数组，如 `[173]` |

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
1. `ids` 支持批量删除，可传入多个 feed ID。
2. feed ID 可通过 [bing-feed-列表](./feed-list.md) 接口获取。
3. **错误码**：`ids` 为空或不是数组时返回 `102401003`（feed ids is empty or is not array）；删除失败时返回 `102401004`（feed delete fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-bing/delete-feed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [173]
}'
```
