# 插件：多语言-保存博客文章翻译

> 路径：`POST /api/skill/addons-language/save-blog-article-translate`
> 保存博客文章的多语言翻译。支持分批保存：每个语言的数据包含该语言的全部 6 个翻译字段，但只需传入本次要保存的语言即可，其他语言可后续再保存。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `article_id` | string/int | 是 | 博客文章 ID |
| `blog_article_translate` | Array[Object] | 是 | 翻译数据列表。可分批保存，每个语言内部需传齐全部 6 个字段，但值可为空 |
| `lang_code` | string | 是 | 语言简码。从 [插件：多语言-翻译语言列表](./translate-langs.md) 的 `code` 获取 |
| `title` | string | 是 | 翻译后的文章标题，无内容传空字符串 `""` |
| `summary_html` | string | 是 | 翻译后的摘要（支持 HTML），无内容传空字符串 `""` |
| `body_html` | string | 是 | 翻译后的正文（支持 HTML），无内容传空字符串 `""` |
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
1. 编辑前：先通过 [插件：多语言-获取博客文章翻译](./get-blog-article-translate.md) 获取已有翻译，修改后提交
2. `blog_article_translate` 可分批保存：一次只传部分语言，其他语言后续再保存
3. 每个语言内部需传齐全部 6 个字段（结构必须完整），但字段值可为空字符串
4. 通过 `lang_code` 匹配语言，不需要传 `id`
5. 无内容的字段传空字符串 `""`，不要传 `null`

## 请求示例

### 请求体 JSON

```json
{
    "article_id": "481",
    "blog_article_translate": [
        {
            "lang_code": "cn",
            "title": "2026年独立站十大跨境电商SaaS平台",
            "summary_html": "",
            "body_html": "<h2>2026年跨境SaaS电商的崛起</h2>...",
            "meta_title": "2026年十大跨境电商SaaS平台",
            "meta_keywords": "跨境电商SaaS，DTC平台对比",
            "meta_description": "探索2026年适用于独立站的10大跨境电商SaaS平台。"
        },
        {
            "lang_code": "ja",
            "title": "2026年版クロスボーダーEC SaaSプラットフォーム",
            "summary_html": "",
            "body_html": "<h2>2026年におけるクロスボーダーSaaS</h2>...",
            "meta_title": "2026年版クロスボーダーEC SaaSプラットフォームトップ10",
            "meta_keywords": "越境EC SaaS、DTCプラットフォーム比較",
            "meta_description": "2026年における越境EC SaaSプラットフォーム・トップ10。"
        }
    ]
}
```

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/save-blog-article-translate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"article_id":"481","blog_article_translate":[{"lang_code":"cn","title":"标题","summary_html":"","body_html":"<p>正文</p>","meta_title":"SEO标题","meta_keywords":"关键词","meta_description":"描述"}]}'
```
