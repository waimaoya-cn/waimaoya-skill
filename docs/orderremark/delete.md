# 订单结账备注-删除

> 路径：`POST /api/skill/addons-orderremark/delete`
> 批量删除订单结账备注方案，通过 `ids` 数组指定要删除的方案 ID 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | array | 是 | 备注方案 ID 数组，如 `[12]`、`[9, 12]` |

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
1. `ids` 为备注方案 ID 数组，可通过 [订单结账备注-列表](./list.md) 获取。
2. 删除后该备注方案不再显示在前台结账页面，如需恢复需重新通过 [订单结账备注-保存](./save.md) 创建。
3. `ids` 为空或非数组时返回 `code=105111003`；删除不存在的 ID 时返回 `code=105111004`。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-orderremark/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [12]
}'
```
