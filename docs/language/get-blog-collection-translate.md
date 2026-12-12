# 插件：多语言-获取博客专辑翻译

> 路径：`GET /api/skill/addons-language/get-blog-collection-translate`
> 获取博客专辑的原始数据（`collection_data`）以及各语言的翻译数据（`collection_tranlate`）。用于多语言编辑页面——展示基础语言内容，同时加载各语言的已有翻译供修改。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `collection_id` | int | 是 | 博客专辑 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "collection_data": {
            "title": "blog article title",
            "body_html": "blog article description",
            "meta_title": "blog article title",
            "meta_keywords": "blog article",
            "meta_description": "blog article description"
        },
        "collection_tranlate": [
            {
                "id": 70,
                "shop_id": 15,
                "collection_id": 126,
                "lang_code": "cn",
                "title": "博客文章标题",
                "body_html": "博客文章描述",
                "meta_title": "博客文章标题",
                "meta_keywords": "博客文章",
                "meta_description": "博客文章描述",
                "created_at": "2026-06-07 18:05:43",
                "updated_at": "2026-06-07 18:05:43"
            }
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 博客专辑翻译数据 |
| `collection_data` | Object | 专辑的默认/基础语言数据 |
| `collection_tranlate` | Array[Object] | 专辑各语言的翻译数据 |
| `title` | string | 专辑标题 |
| `body_html` | string | 专辑描述（HTML 格式） |
| `meta_title` | string | SEO 标题 |
| `meta_keywords` | string | SEO 关键词 |
| `meta_description` | string | SEO 描述 |
| `id` | int | 翻译记录 ID |
| `shop_id` | int | 店铺 ID |
| `collection_id` | int | 专辑 ID |
| `lang_code` | string | 语言简码。与 [插件：多语言-翻译语言列表](./translate-langs.md) 的 `code` 对应 |
| `title` | string | 翻译后标题 |
| `body_html` | string | 翻译后描述（HTML 格式） |
| `meta_title` | string | 翻译后 SEO 标题 |
| `meta_keywords` | string | 翻译后 SEO 关键词 |
| `meta_description` | string | 翻译后 SEO 描述 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 最后更新时间 |

## 涉及的翻译字段

博客专辑多语言翻译涉及以下 5 个字段：

| 字段 | 说明 |
|------|------|
| `title` | 专辑标题 |
| `body_html` | 专辑描述（支持 HTML） |
| `meta_title` | SEO 标题 |
| `meta_keywords` | SEO 关键词 |
| `meta_description` | SEO 描述 |

## 注意
1. `collection_tranlate` 中可能不含某些语言的翻译（语言刚添加或未编辑），UI 应对缺失语言提供空输入框
2. 修改翻译时，通过 `lang_code` 与保存接口对应，不需要传 `id`
3. 编辑完整流程：翻译语言列表 → 本接口获取翻译数据 → 回填 UI → 保存翻译

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-language/get-blog-collection-translate?collection_id=126' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. 获取指定博客专辑的原始数据（`collection_data`）和各语言翻译数据（`collection_tranlate`）。用于多语言编辑——展示基础内容，同时加载各语言的已有翻译供修改。编辑前建议先通过 [多语言-翻译语言列表](./translate-langs.md) 确认翻译语言。