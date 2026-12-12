# 搜索引擎-商品搜索表-删除

> 路径：`POST /api/skill/addons-searchengines/delete-collection`
> 删除搜索引擎插件的**商品搜索表**（collection）。删除后该搜索表及其中的数据将被移除，如需重新使用需再次创建。

## 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `collectionName` | string | 是 | 商品搜索表名称，通过 [搜索引擎-商品搜索表-列表](./list-collections.md) 返回的 `name` 字段得到（即搜索表名称，如 `COLLECTION_NAME_FROM_LIST`，不是 fields 数组中的字段名） |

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
| `data` | array | 返回数据，删除成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. `collectionName` 参数通过 [搜索引擎-商品搜索表-列表](./list-collections.md) 接口返回的 `name` 字段获取（如 `COLLECTION_NAME_FROM_LIST`）。
2. 删除搜索表为**不可逆操作**，删除后该表的数据将移除，需通过 [搜索引擎-商品搜索表-创建](./create-product-collection.md) 重新创建，并通过 [搜索引擎-数据同步](./add-sync-task.md) 重新同步数据。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-searchengines/delete-collection' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "collectionName": "COLLECTION_NAME_FROM_LIST"
}'
```
