# Product Collection Update Product API 文档

> 路径：`POST /api/skill/product-collection/update-collect-product`
> 此接口用于**更新手动专辑中的商品**，支持批量添加和批量删除

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `collection_id` | int | 是 | 专辑 ID |
| `add_product_ids` | Array[int] | 条件必填 | 新增到专辑的商品 ID 数组。与 `del_product_ids` 至少填写一个 |
| `del_product_ids` | Array[int] | 条件必填 | 从专辑中删除的商品 ID 数组。与 `add_product_ids` 至少填写一个 |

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
1. `collection_id` 为必填
2. `add_product_ids` 和 `del_product_ids` 至少填写一个，可以同时填写
3. 此接口仅适用于手动专辑（`type=1`），自动专辑的商品由规则匹配，无需手动操作

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-collection/update-collect-product?collection_id=364' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "collection_id": "364",
    "add_product_ids": [4799, 4800, 4801],
    "del_product_ids": [4805, 4907, 4906]
}'
```

### 仅添加商品

```bash
curl --location --request POST '{your-site-url}/api/skill/product-collection/update-collect-product?collection_id=364' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "collection_id": "364",
    "add_product_ids": [4799, 4800, 4801]
}'
```

### 仅删除商品

```bash
curl --location --request POST '{your-site-url}/api/skill/product-collection/update-collect-product?collection_id=364' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "collection_id": "364",
    "del_product_ids": [4805, 4907]
}'
```
