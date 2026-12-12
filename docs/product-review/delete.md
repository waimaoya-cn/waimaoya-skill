# 商品评论-删除

> 路径：`POST /api/skill/product-review/delete-review`
> 此接口用于批量删除评论

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_ids` | Array[int] | 是 | 评论 ID 数组，支持批量删除 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. `review_ids` 为必填参数，评论 ID 可通过 [商品评论-列表](./list.md) 获取
2. 删除操作不可逆，请谨慎操作

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-review/delete-review' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"review_ids": [424]}'
```
