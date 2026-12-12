# 弹窗公告-删除

> 路径：`POST /api/skill/addons-popup/delete`
> 批量删除弹窗公告，通过 `ids` 数组指定要删除的弹窗公告 ID 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 弹窗公告 ID 数组，如 `[87]`、`[85, 88]` |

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
| `data` | array | 空数组，删除成功 |
| `message` | string | 提示信息 |

## 注意
1. `ids` 为必填参数，传入要删除的弹窗公告 ID 数组，支持批量删除。
2. 删除后，前台商城将不再展示该弹窗公告。
3. **错误码**：`ids` 为空或不是数组时返回 `105001003`（popup ids is empty or not array）；删除失败时返回 `105001004`（popup delete fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-popup/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [87]
}'
```
