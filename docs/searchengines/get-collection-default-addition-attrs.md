# 搜索引擎-商品搜索表-默认勾选附加属性

> 路径：`GET /api/skill/addons-searchengines/get-collection-default-addition-attrs`
> 获取上一次创建商品搜索表时**勾选的商品附加属性**。waimaoya 是多语言商城系统，一个语言对应一个 typesense collection（搜索表）。多个搜索表结构要统一，因此通过该 API 记录前面创建搜索表勾选的商品附加属性，当下次创建新语言的搜索表时，可通过这里得到上一次创建搜索表使用的商品附加属性。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "default_selected": [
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
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.default_selected` | array | 上次创建搜索表勾选的商品附加属性列表 |
| `message` | string | 提示信息 |

## 注意

1. **多语言表结构统一**：再次创建其他语言的商品搜索表时，应使用本接口返回的附加属性字段，保持表结构与之前一致（详见 [搜索引擎-商品搜索表-创建](./create-product-collection.md)）。
2. 第一次创建搜索表时，通过 [搜索引擎-商品附加属性列表](./get-addition-attrs.md) 勾选附加属性；第二次创建其他语言搜索表时，通过本接口直接使用。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-searchengines/get-collection-default-addition-attrs' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
