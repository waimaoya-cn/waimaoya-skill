# 搜索引擎-商品搜索表-多语言集合存在查询

> 路径：`POST /api/skill/addons-searchengines/get-collection-exist-languages`
> 查询**哪些语言的商品搜索表已创建**（按语言代码数组查询），以及默认语言搜索表是否已创建。

## 请求参数

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `language_codes` | array | 是 | 店铺支持的语言列表，通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "exist_language_codes": [
      "cn",
      "en"
    ],
    "is_default_exist": true
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.exist_language_codes` | array | 已创建搜索表的语言值，代表这些语言的搜索表已经创建了 |
| `data.is_default_exist` | bool | 商品搜索表-默认语言是否已创建：true 代表已经创建 |
| `message` | string | 提示信息 |

## 注意

1. `language_codes` 为店铺支持的语言列表（通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取）。
2. 查询结果可用于确认哪些语言需要创建搜索表（未创建的语言通过 [搜索引擎-商品搜索表-创建](./create-product-collection.md) 创建）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-searchengines/get-collection-exist-languages' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "language_codes": ["cn", "en", "fr", "ja", "de", "tw", "it", "ar", "nl"]
}'
```
