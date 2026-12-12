# 网站首页SEO-保存

> 路径：`POST /api/skill/addons-siteseo/set`
> 保存/更新网站首页的 SEO 信息, 包括：meta title，meta keywords，meta description

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `seo_title` | string | 是 | 首页 SEO 标题（用于 `<title>` 标签） |
| `seo_description` | string | 是 | 首页 SEO 描述（用于 `<meta name="description">`） |
| `seo_keywords` | string | 是 | 首页 SEO 关键词，英文逗号 `,` 分隔（用于 `<meta name="keywords">`） |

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
| `message` | string | 执行结果的文字描述 |
| `data` | array | 成功时为空数组 `[]` |

## 注意
1. `seo_keywords` 以英文逗号 `,` 分隔多个关键词
2. 建议 `seo_title` ≤ 160 字符，`seo_description` ≤ 500 字符，以获得最佳搜索引擎展示效果
3. 所有字段均为必填，不可为空
4. **按字段更新说明**：接口按字段更新，未提交的字段保持原值（不会清空），建议完整提交 `seo_title`、`seo_description`、`seo_keywords` 三个字段。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-siteseo/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "seo_title": "优质鞋服箱包在线选购 | 时尚潮流尽在此",
    "seo_description": "Discover premium footwear, apparel, and bags...",
    "seo_keywords": "鞋子, 帽子, 箱包, 电商独立站, 首页"
}'
```

## 补充说明（实测/建议）
1. 建议 `seo_title` ≤ 160 字符，`seo_description` ≤ 500 字符，以获得最佳搜索引擎展示效果
2. **按字段更新说明**：接口按字段更新，未提交的字段保持原值（不会清空），建议完整提交 `seo_title`、`seo_description`、`seo_keywords` 三个字段。
3. set 按字段更新：未提交的字段保持原值（实测确认不会清空）；仍建议完整提交三字段
4. 建议 `seo_title` ≤ 160 字符，`seo_description` ≤ 500 字符

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `seo_title` | string | 是 | 首页 SEO 标题（用于 `<title>` 标签），建议 ≤160 字符 |
| `seo_description` | string | 是 | 首页 SEO 描述（用于 `<meta name="description">`），建议 ≤500 字符 |