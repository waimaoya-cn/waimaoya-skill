# 搜索引擎-商品搜索表-默认勾选规格

> 路径：`GET /api/skill/addons-searchengines/get-collection-default-variant-options`
> 获取上一次创建商品搜索表时**勾选的商品规格字段**。waimaoya 是多语言商城系统，一个语言对应一个 typesense collection（搜索表），如 `COLLECTION_NAME_FROM_LIST`、`COLLECTION_NAME_FROM_LIST`。多个搜索表结构要统一，因此通过该 API 记录前面创建搜索表勾选的商品规格，当下次创建新语言的搜索表时，可通过这里得到上一次创建搜索表使用的商品规格。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "default_selected": [
      "color",
      "size"
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.default_selected` | array | 上次创建搜索表勾选的商品规格字段列表 |
| `message` | string | 提示信息 |

## 注意

1. **多语言表结构统一**：再次创建其他语言的商品搜索表时，应使用本接口返回的规格字段，保持表结构与之前一致（详见 [搜索引擎-商品搜索表-创建](./create-product-collection.md)）。
2. 第一次创建搜索表时，通过 [搜索引擎-商品规格列表](./get-variant-options.md) 勾选规格；第二次创建其他语言搜索表时，通过本接口直接使用。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/get-collection-default-variant-options' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
