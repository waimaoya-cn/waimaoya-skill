# 商品评论汇总-评论菜单-删除

> 路径：`POST /api/skill/addons-prodreview/delete`
> 批量删除评论菜单，通过 `ids` 数组指定要删除的评论菜单 ID 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 评论菜单 ID 数组，如 `[11]`、`[17, 18]` |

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
1. `ids` 为评论菜单 ID 数组，可通过 [商品评论汇总-评论菜单-列表](./list.md) 获取。
2. 删除后菜单不再显示，如需恢复需重新通过 [商品评论汇总-评论菜单-保存](./save.md) 添加。
3. **错误码**：`ids` 为空或不是数组时返回 `108002005`（prodview ids empty or not array）；删除失败时返回 `108002006`（prodview delete fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodreview/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [11]
}'
```
