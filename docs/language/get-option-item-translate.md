# 插件：多语言-商品变体Option Items翻译-获取

> 路径：`GET /api/skill/addons-language/get-option-item-translate`
> 按语言分页获取店铺全部变体 Item（规格值，type=2）及其翻译。返回的 `name` 为规格值原始值，`language.lang_name` 为该语言下的翻译。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `lang_code` | string | 是 | 语言简码，如 `cn`、`en`。从 [插件：多语言-翻译语言列表](./translate-langs.md) 获取 |
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `numPerPage` | int | 否 | 每页条数，默认 30 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 8861,
                "shop_id": 15,
                "type": 2,
                "name": "6.29*6*1.77inches(15.98*15.24*4.50cm)",
                "created_at": "2026-07-18 13:47:10",
                "updated_at": "2026-07-18 13:47:10",
                "language": {
                    "id": 201,
                    "shop_id": 15,
                    "type": 2,
                    "lang_code": "cn",
                    "name": "6.29*6*1.77inches(15.98*15.24*4.50cm)",
                    "lang_name": "212121",
                    "created_at": 1786175958,
                    "updated_at": 1786175958
                }
            }
        ],
        "total": 4602,
        "pageSize": 10,
        "totalPage": 461
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.list` | Array | 变体 Item 列表 |
| `data.list[].id` | int | Item 记录 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].type` | int | 类型，恒为 `2`（Item） |
| `data.list[].name` | string | 规格值原始值（如 `Candy combination d`、`Necklace`） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 最后更新时间 |
| `data.list[].language` | object/null | 该语言下的翻译记录；未翻译时为 `null` |
| `data.list[].language.id` | int | 翻译记录 ID |
| `data.list[].language.lang_code` | string | 语言简码 |
| `data.list[].language.name` | string | 规格值（与 `name` 一致） |
| `data.list[].language.lang_name` | string | 翻译后的值 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `lang_code` 必填；接口按 `lang_code` 过滤，仅返回该语言的翻译。
2. 未翻译的 Item 其 `language` 为 `null`，翻译后可通过保存接口提交。
3. 保存使用 [插件：多语言-商品变体Option Items翻译-保存](./save-product-item-translate.md)。

## 请求示例

```bash
curl --location --request GET 'https://your-domain.com/apimanager666/api/skill/addons-language/get-option-item-translate?lang_code=cn&pageNum=1&numPerPage=10' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
