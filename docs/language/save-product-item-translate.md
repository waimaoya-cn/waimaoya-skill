# 插件：多语言-保存商品变体翻译

> 路径：`POST /api/skill/addons-language/save-option-item-translate`
> 保存商品变体 Item 的多语言翻译。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_option_items_translate` | Object | 是 | Item 翻译数据。结构与获取接口的 `product_option_items_translate` 一致 |
| `lang_code` | string | 否 | 语言简码 |
| `translate` | Object | 否 | 翻译键值对。key = Item 原始值（如 `Blue`、`XL`），value = 翻译文本 |

#### product_option_items_translate 结构

外层 key 为语言简码（如 `cn`、`ja`），value 为对象，包含：

| 字段 | 类型 | 说明 |
|------|------|------|
| `lang_code` | string | 语言简码 |
| `translate` | Object | 翻译键值对。key = Item 原始值（如 `Blue`、`XL`），value = 翻译文本 |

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
| `data` | Array | 成功时为空数组 `[]` |

## 注意
1. 数据来源：从 [插件：多语言-获取商品翻译](./get-product-translate-data.md) 的 `product_option_items_data` + `product_option_items_translate` 比对后得出
2. 结构与获取接口的 `product_option_items_translate` 完全一致，无需转换
3. 支持部分更新：只传入需要修改的语言即可
4. `translate` 对象中，value 为空字符串表示该 Item 尚未翻译
5. 商品翻译四个 API 组合使用：获取 → 主体保存 / Option 保存 / Item 保存
6. 保存后可通过 [插件：多语言-商品变体Option Items翻译-获取](./get-option-item-translate.md) 按语言查询验证翻译结果。

## 请求示例

### 请求体 JSON

```json
{
    "product_option_items_translate": {
        "cn": {
            "lang_code": "cn",
            "translate": {
                "Blue": "蓝色",
                "Black": "黑色",
                "Pink": "粉色",
                "M": "M",
                "L": "L",
                "XL": "XL"
            }
        },
        "ja": {
            "lang_code": "ja",
            "translate": {
                "Blue": "ブルー",
                "Black": "ブラック",
                "Pink": "ピンク",
                "M": "M",
                "L": "L",
                "XL": "XL"
            }
        }
    }
}
```

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/save-option-item-translate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"product_option_items_translate":{"cn":{"lang_code":"cn","translate":{"Blue":"蓝色","Black":"黑色","M":"M"}},"ja":{"lang_code":"ja","translate":{"Blue":"ブルー","Black":"ブラック","M":"M"}}}}'
```
