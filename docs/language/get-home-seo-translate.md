# 插件：多语言-获取首页seo翻译

> 路径：`GET /api/skill/addons-language/get-site-seo-translate`
> 获取首页 SEO Meta 信息的多语言翻译数据。`default` 为首页原始 SEO 数据（基础语言），`translate` 为各语言的翻译数据。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "default": {
            "title": "优质鞋服箱包在线选购 | 时尚潮流尽在此",
            "description": "Discover premium footwear, apparel, and bags...",
            "keywords": "鞋子, 帽子, 箱包, 电商独立站..."
        },
        "translate": [
            {
                "lang_code": "cn",
                "title": "主页 SEO 标题",
                "description": "SEO 关键词示例",
                "keywords": "主页 SEO 描述示例"
            },
            {
                "lang_code": "ja",
                "title": "高品質の靴・服・バッグをオンラインで選ぶ",
                "keywords": "靴、帽子、バッグ...",
                "description": "プレミアムなフットウェア..."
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
| `data` | Object | 首页 SEO 翻译数据 |
| `default` | Object | 首页原始 SEO 数据（基础语言） |
| `translate` | Array[Object] | 各语言的翻译数据 |
| `title` | string | 首页 SEO 标题 |
| `description` | string | 首页 SEO 描述 |
| `keywords` | string | 首页 SEO 关键词 |
| `lang_code` | string | 语言简码。与 [插件：多语言-翻译语言列表](./translate-langs.md) 的 `code` 对应 |
| `title` | string | 翻译后的 SEO 标题 |
| `description` | string | 翻译后的 SEO 描述 |
| `keywords` | string | 翻译后的 SEO 关键词 |

## 注意
1. 首页 SEO 只有一个（非多对象），不需要传 ID 参数
2. `translate` 中可能不含某些语言的翻译，字段为空字符串表示该语言下未设置
3. 修改翻译后通过 [插件：多语言-保存首页seo翻译](./save-home-seo-translate.md) 保存

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-language/get-site-seo-translate' \
--header 'skill-access-token: {your-skill-access-token}'
```
