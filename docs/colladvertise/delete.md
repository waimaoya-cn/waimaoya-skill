# 专辑商品广告-删除

> 路径：`POST /api/skill/addons-colladvertise/delete`
> 批量删除专辑商品广告。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `ids` | Array[int] | 是 | 要删除的广告 ID 数组，支持批量删除 |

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
| `data` | array | 返回数据，删除成功后为空数组 |
| `message` | string | 提示信息 |

## 注意
1. `ids` 为广告 ID 数组，可同时传入多个 ID 实现批量删除。
2. 删除后不可恢复，请谨慎操作。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-colladvertise/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "ids": [9]
}'
```
