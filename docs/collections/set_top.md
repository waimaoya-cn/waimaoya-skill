# Product Collection Set Product Top API 文档

> 路径：`POST /api/skill/product-collection/set-product-top`
> 此接口用于**将专辑内的某个商品置顶**

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `collection_id` | int | 是 | 专辑 ID |
| `product_id` | int | 是 | 商品 ID |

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
| `data` | Array | 返回数据（成功时为空数组） |

## 注意
1. `collection_id` 和 `product_id` 均为必填
2. 该商品必须已经在专辑内，置顶后该商品排在专辑商品列表首位

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-collection/set-product-top' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "collection_id": "364",
    "product_id": 4908
}'
```
