# 插件：多语言-保存博客专辑翻译

> 路径：`POST /api/skill/addons-language/save-blog-collection-translate`
> 保存博客专辑的多语言翻译。支持分批保存：每个语言的数据包含该语言的全部 5 个翻译字段，但只需传入本次要保存的语言即可，其他语言可后续再保存。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `collection_id` | string/int | 是 | 博客专辑 ID |
| `collection_translate` | Array[Object] | 是 | 翻译数据列表。可分批保存，每个语言内部需传齐全部 5 个字段，但值可为空 |
| `lang_code` | string | 是 | 语言简码。从 [插件：多语言-翻译语言列表](./translate-langs.md) 的 `code` 获取 |
| `title` | string | 是 | 翻译后的专辑标题，无内容传空字符串 `""` |
| `body_html` | string | 是 | 翻译后的专辑描述（支持 HTML），无内容传空字符串 `""` |
| `meta_title` | string | 是 | 翻译后的 SEO 标题，无内容传空字符串 `""` |
| `meta_keywords` | string | 是 | 翻译后的 SEO 关键词，无内容传空字符串 `""` |
| `meta_description` | string | 是 | 翻译后的 SEO 描述，无内容传空字符串 `""` |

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
1. 编辑前：先通过 [插件：多语言-获取博客专辑翻译](./get-blog-collection-translate.md) 获取已有翻译，修改后提交
2. `collection_translate` 可分批保存：一次只传部分语言，其他语言后续再保存
3. 每个语言内部需传齐全部 5 个字段（结构必须完整），但字段值可为空字符串
4. 通过 `lang_code` 匹配语言，不需要传 `id`
5. 无内容的字段传空字符串 `""`，不要传 `null`

## 请求示例

### 请求体 JSON

```json
{
    "collection_id": "126",
    "collection_translate": [
        {
            "lang_code": "cn",
            "title": "博客文章标题",
            "body_html": "博客文章描述",
            "meta_title": "博客文章标题",
            "meta_keywords": "博客文章",
            "meta_description": "博客文章描述"
        },
        {
            "lang_code": "ja",
            "title": "ブログ記事タイトル",
            "body_html": "ブログ記事の説明",
            "meta_title": "ブログ記事タイトル",
            "meta_keywords": "ブログ記事",
            "meta_description": "ブログ記事の説明"
        }
    ]
}
```

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/save-blog-collection-translate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"collection_id":"126","collection_translate":[{"lang_code":"cn","title":"标题","body_html":"描述","meta_title":"SEO标题","meta_keywords":"关键词","meta_description":"描述"}]}'
```
