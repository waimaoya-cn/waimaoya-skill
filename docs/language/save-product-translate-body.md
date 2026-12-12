# 插件：多语言 - 保存商品翻译（主体）

> 路径：`POST /api/skill/addons-language/save-product-translate`
> 保存商品主体字段的多语言翻译。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_id` | string/int | 是 | 商品 ID |
| `product_translate` | Array[Object] | 是 | 翻译数据列表。可以只传入本次要保存的语言，其他语言可后续分批保存。每个语言内部需传齐全部 8 个翻译字段，但字段值可为空字符串 |
| `lang_code` | string | 是 | 语言简码，如 `cn`、`en`。从 [插件：多语言-翻译语言列表](./translate-langs.md) 的 `code` 获取 |
| `title` | string | 是 | 翻译后的商品标题，无内容传空字符串 `""` |
| `sub_title` | string | 是 | 翻译后的副标题，无内容传空字符串 `""` |
| `body_html` | string | 是 | 翻译后的商品描述（支持 HTML），无内容传空字符串 `""` |
| `meta_title` | string | 是 | 翻译后的 SEO 标题，无内容传空字符串 `""` |
| `meta_keywords` | string | 是 | 翻译后的 SEO 关键词，无内容传空字符串 `""` |
| `meta_description` | string | 是 | 翻译后的 SEO 描述，无内容传空字符串 `""` |
| `feed_title` | string | 是 | 翻译后的 Feed 标题，无内容传空字符串 `""` |
| `feed_description` | string | 是 | 翻译后的 Feed 描述，无内容传空字符串 `""` |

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
1. 本接口仅保存商品主体翻译，Option 和 Item 翻译需分别调用 [插件：多语言-保存商品变体Option翻译](./save-product-option-translate.md) 和 [插件：多语言-保存商品变体item翻译](./save-product-item-translate.md)
2. 数据来源：从 [插件：多语言-获取商品翻译](./get-product-translate-data.md) 的 `product_data` + `product_translate` 比对后得出
3. `product_translate` 可分批保存：一次只传部分语言
4. 每个语言内部需传齐全部 8 个字段，无内容的字段传空字符串 `""`

## 请求示例

### 请求体 JSON

```json
{
    "product_id": "7046",
    "product_translate": [
        {
            "lang_code": "cn",
            "title": "钻石印章戒指，金戒指珠宝",
            "sub_title": "",
            "body_html": "<p>经典条纹T恤的现代演绎，采用宽松且微短款的设计。</p>",
            "feed_title": "",
            "feed_description": "",
            "meta_title": "钻石印章戒指，黄金戒指珠宝",
            "meta_keywords": "",
            "meta_description": ""
        },
        {
            "lang_code": "ja",
            "title": "ダイヤモンドシグネットリング",
            "sub_title": "",
            "body_html": "<p>クラシックなストライプTシャツをモダンに解釈した。</p>",
            "feed_title": "",
            "feed_description": "",
            "meta_title": "ダイヤモンドシグネットリング",
            "meta_keywords": "",
            "meta_description": ""
        }
    ]
}
```

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/save-product-translate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"product_id":"7046","product_translate":[{"lang_code":"cn","title":"钻石印章戒指","sub_title":"","body_html":"<p>经典条纹T恤...</p>","feed_title":"","feed_description":"","meta_title":"钻石印章戒指","meta_keywords":"","meta_description":""},{"lang_code":"ja","title":"ダイヤモンドシグネットリング","sub_title":"","body_html":"<p>クラシックなストライプ...</p>","feed_title":"","feed_description":"","meta_title":"ダイヤモンドシグネットリング","meta_keywords":"","meta_description":""}]}'
```
