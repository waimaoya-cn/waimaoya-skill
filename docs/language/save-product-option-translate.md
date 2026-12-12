# 插件：多语言-保存商品变体Option翻译

> 路径：`POST /api/skill/addons-language/save-option-translate`
> 保存商品变体 Option 的多语言翻译。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `variant_option_langs` | Object | 是 | Option 翻译数据。结构与获取接口的 `product_options_translate` 一致 |
| `lang_code` | string | 否 | 语言简码 |
| `translate` | Object | 否 | 翻译键值对。key = Option 原始值（如 `Color`、`Size`），value = 翻译文本 |

#### variant_option_langs 结构

外层 key 为语言简码（如 `cn`、`ja`），value 为对象，包含：

| 字段 | 类型 | 说明 |
|------|------|------|
| `lang_code` | string | 语言简码 |
| `translate` | Object | 翻译键值对。key = Option 原始值（如 `Color`、`Size`），value = 翻译文本 |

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
1. 数据来源：从 [插件：多语言-获取商品翻译](./get-product-translate-data.md) 的 `product_options_data` + `product_options_translate` 比对后得出
2. 结构与获取接口的 `product_options_translate` 完全一致，无需转换
3. 支持部分更新：只传入需要修改的语言即可
4. `translate` 对象中，value 为空字符串表示该 Option 尚未翻译
5. 商品翻译四个 API 组合使用：获取 → 主体保存 / Option 保存 / Item 保存
6. 请求体采用“按语言简码为 key 的对象结构”或“数组结构（每项含 `lang_code` + `translate`）”均可，实测两种结构都能成功保存并被获取接口读回。

## 请求示例

### 请求体 JSON

```json
{
    "variant_option_langs": {
        "cn": {
            "lang_code": "cn",
            "translate": {
                "Size": "尺码",
                "Color": "颜色"
            }
        },
        "ja": {
            "lang_code": "ja",
            "translate": {
                "Size": "サイズ",
                "Color": "カラー"
            }
        }
    }
}
```

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/save-option-translate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"variant_option_langs":{"cn":{"lang_code":"cn","translate":{"Size":"尺码","Color":"颜色"}},"ja":{"lang_code":"ja","translate":{"Size":"サイズ","Color":"カラー"}}}}'
```
