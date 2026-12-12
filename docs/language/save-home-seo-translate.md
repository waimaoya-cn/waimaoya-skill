# 插件：多语言-保存首页seo翻译

> 路径：`POST /api/skill/addons-language/set-site-seo-translate`
> 保存首页 SEO Meta 信息的多语言翻译。`site_seo_translate` 每项包含 `lang_code`、`title`、`keywords`、`description`。支持分批保存，可部分更新。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `site_seo_translate` | Array[Object] | 是 | 翻译数据列表。可分批保存，每项含 4 个字段 |
| `lang_code` | string | 是 | 语言简码。从 [插件：多语言-翻译语言列表](./translate-langs.md) 的 `code` 获取 |
| `title` | string | 是 | 翻译后的 SEO 标题，无内容传空字符串 `""` |
| `keywords` | string | 是 | 翻译后的 SEO 关键词，无内容传空字符串 `""` |
| `description` | string | 是 | 翻译后的 SEO 描述，无内容传空字符串 `""` |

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
1. 编辑前：先通过  [插件：多语言-获取首页seo翻译](./get-home-seo-translate.md) 获取已有翻译
2. `site_seo_translate` 可分批保存：一次只传部分语言，其他语言后续再保存
3. 每个语言内部结构完整：`lang_code` + `title` + `keywords` + `description`
4. 无内容的字段传空字符串 `""`，不要传 `null`

## 请求示例

### 请求体 JSON

```json
{
    "site_seo_translate": [
        {
            "lang_code": "cn",
            "title": "主页 SEO 标题",
            "description": "SEO 关键词示例",
            "keywords": "主页 SEO 描述示例"
        },
        {
            "lang_code": "ja",
            "title": "高品質の靴・服・バッグをオンラインで選ぶ",
            "keywords": "靴、帽子、バッグ",
            "description": "プレミアムなフットウェア..."
        }
    ]
}
```

### cURL

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/set-site-seo-translate' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"site_seo_translate":[{"lang_code":"cn","title":"首页标题","keywords":"关键词","description":"描述"},{"lang_code":"ja","title":"タイトル","keywords":"キーワード","description":"説明"}]}'
```
