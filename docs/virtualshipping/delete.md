# 虚拟物流-删除

> 路径：`POST /api/skill/addons-virtualshipping/delete`
> 批量删除虚拟物流节点，通过 `ids` 数组指定要删除的节点 ID 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 虚拟物流节点 ID 数组，如 `[10]`、`[2, 5]` |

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
1. `ids` 为必填参数，传入要删除的虚拟物流节点 ID 数组，支持批量删除。
2. 删除节点后，前台订单详情页将不再显示该节点的虚拟物流信息。
3. 当订单发货后，将显示真实物流追踪信息，虚拟物流信息全部隐藏。
4. 删除操作不可恢复，请确认要删除的节点 ID 后再提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-virtualshipping/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"ids":[10]}'
```
