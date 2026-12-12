# facebook-feed-删除

> 路径：`POST /api/skill/addons-facebook/delete-feed`
> 批量删除 facebook feed，通过 `ids` 数组指定要删除的 feed ID 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array[int] | 是 | feed ID 数组，如 `[6]`、`[6, 224]` |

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
1. `ids` 为 feed ID 数组，可通过 [facebook-feed-列表](./feed-list.md) 获取。
2. 删除后该 feed 将不再生成/更新，如需恢复需重新通过 [facebook-feed-保存](./feed-save.md) 创建。
3. `ids` 缺失或非数组时返回错误码 `102201003`（feed ids is empty or is not array），请确保传入合法的 feed ID 数组。
4. 删除的 feed ID 必须真实存在，传入不存在的 ID 时接口返回删除失败错误（`feed delete fail`）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-facebook/delete-feed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [6]
}'
```
