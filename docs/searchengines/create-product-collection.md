# 搜索引擎-商品搜索表-创建

> 路径：`POST /api/skill/addons-searchengines/create-product-collection`
> 创建**商品搜索表**（typesense collection）。搜索引擎的文本搜索，不同的语言分词不同，因此需要**每个语言对应一张表**。创建时需选择语言、勾选商品规格属性和附加属性（用于侧栏属性过滤）。

## 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `language_codes` | array | 是 | 语言简码（如 `["fr"]`），每个语言创建一个搜索表 |
| `variant_options` | array | 是 | 商品规格。如果是第一次创建，则通过 [搜索引擎-商品规格列表](./get-variant-options.md) 进行勾选规格；如果是第二次创建其他语言的商品搜索表，则通过 [搜索引擎-商品搜索表-默认勾选规格](./get-collection-default-variant-options.md) 得到商品规格值直接使用即可 |
| `additional_attrs` | array | 是 | 商品附加属性。如果是第一次创建，则通过 [搜索引擎-商品附加属性列表](./get-addition-attrs.md) 进行勾选；如果是第二次创建其他语言的商品搜索表，则通过 [搜索引擎-商品搜索表-默认勾选附加属性](./get-collection-default-addition-attrs.md) 得到商品附加属性值直接使用即可 |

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
| `data` | array | 返回数据，创建成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. **每个语言一张搜索表**：语言简码传多个时，会为每个语言分别创建一张搜索表（如 `COLLECTION_NAME_FROM_LIST`）；同时会确保默认语言搜索表（`COLLECTION_NAME_FROM_LIST`）存在（不存在时自动创建）。
2. **表结构创建后不可编辑**：只能将搜索表删除然后重新创建，删除后表及数据全部删除需重新同步。因此创建表结构尽量一次性配好。
3. **多语言表结构必须一致**：创建新语言的搜索表时，勾选的规格属性和附加属性需与原来的保持一致（用默认勾选接口获取）。
4. 创建后可通过 [搜索引擎-商品搜索表-列表](./list-collections.md) 查看表结构，通过 [搜索引擎-数据同步](./add-sync-task.md) 同步商品数据。
5. 创建商品图搜索表（图片搜索用）见 [搜索引擎-商品图搜索表-创建](./create-upload-image-collection.md)。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-searchengines/create-product-collection' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "language_codes": [
    "fr"
  ],
  "variant_options": [
    "color",
    "size"
  ],
  "additional_attrs": [
    "Thickness",
    "Length",
    "Sleeve",
    "Fit Type",
    "Elasticity",
    "Season",
    "Decoration",
    "Pattern Type",
    "Nickline",
    "Pattern",
    "Style"
  ]
}'
```
