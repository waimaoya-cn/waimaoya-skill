# 网站首页SEO-获取

> 路径：`GET /api/skill/addons-siteseo/get`
> 获取网站首页的 SEO 信息，包括标题、描述、关键词，包括：meta title，meta keywords，meta description，以及当前站点 URL。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "url": "https://your-domain.com",
        "seo": {
            "seo_title": "优质鞋服箱包在线选购 | 时尚潮流尽在此111",
            "seo_description": "Discover premium footwear, apparel, and bags...",
            "seo_keywords": "鞋子, 帽子, 箱包, 电商独立站, 首页, Google SEO, 运营, 核心关键词"
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.url` | string | 当前站点 URL |
| `data.seo.seo_title` | string | 首页 SEO 标题（用于 `<title>` 标签） |
| `data.seo.seo_description` | string | 首页 SEO 描述（用于 `<meta name="description">`） |
| `data.seo.seo_keywords` | string | 首页 SEO 关键词（用于 `<meta name="keywords">`） |

## 注意
1. `seo_keywords` 以英文逗号 `,` 分隔多个关键词
2. SEO 标题和描述应注意长度控制，建议标题 ≤160 字符，描述 ≤500 字符

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-siteseo/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
