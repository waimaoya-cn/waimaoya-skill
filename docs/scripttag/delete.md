# 自定义代码-删除

> 路径：`POST /api/skill/addons-scripttag/delete`
> 批量删除自定义代码，通过 `ids` 数组指定要删除的自定义代码 ID 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 自定义代码 ID 数组，如 `[13]`、`[2, 4]` |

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
1. `ids` 为自定义代码 ID 数组，可通过 [自定义代码-列表](./list.md) 获取。
2. 删除后代码将不再注入商城页面，如需恢复需重新通过 [自定义代码-保存](./save.md) 添加。
3. **错误码**：`ids` 为空或不是数组时返回 `102500003`（scriptTag ids is empty or not array）；删除失败时返回 `102500004`（scriptTag delete fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-scripttag/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [13]
}'
```
