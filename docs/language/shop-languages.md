# 插件：多语言-店铺已配置语言

> 路径：`GET /api/skill/addons-language/get-languages`
> 获取店铺当前已配置的语言列表。修改语言时：先通过本接口获取当前已配置语言 → 在 [插件：多语言-所有语言](./all-languages.md) 中增选 → 通过 [插件：多语言-店铺保存语言](./save-language.md) 全量保存。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 369,
                "shop_id": 15,
                "full_code": "zh-CN",
                "origin_name": "简体中文",
                "chinese_name": "简体中文",
                "code": "cn",
                "position": 1,
                "created_at": "2025-04-01 15:45:46",
                "updated_at": "2025-12-20 09:13:29",
                "english_name": "Simplified Chinese"
            },
            {
                "id": 363,
                "shop_id": 15,
                "full_code": "en-US",
                "origin_name": "English",
                "chinese_name": "英语",
                "code": "en",
                "position": 2,
                "created_at": "2025-03-12 13:08:28",
                "updated_at": "2026-04-24 16:51:51",
                "english_name": "English"
            },
            {
                "id": 393,
                "shop_id": 15,
                "full_code": "fr-FR",
                "origin_name": "Français",
                "chinese_name": "法语",
                "code": "fr",
                "position": 3,
                "english_name": "French"
            },
            {
                "id": 370,
                "shop_id": 15,
                "full_code": "ja-JP",
                "origin_name": "日本語",
                "chinese_name": "日语",
                "code": "ja",
                "position": 4,
                "english_name": "Japanese"
            },
            {
                "shop_id": 15,
                "full_code": "de-DE",
                "origin_name": "Deutsch",
                "chinese_name": "德语",
                "code": "de",
                "position": 5,
                "english_name": "German"
            },
            {
                "shop_id": 15,
                "full_code": "zh-TW",
                "origin_name": "繁體中文",
                "chinese_name": "繁体中文",
                "code": "tw",
                "position": 6,
                "english_name": "Traditional Chinese"
            },
            {
                "shop_id": 15,
                "full_code": "it-IT",
                "origin_name": "Italiano",
                "chinese_name": "意大利语",
                "code": "it",
                "position": 7,
                "english_name": "italian"
            },
            {
                "shop_id": 15,
                "full_code": "ar-SA",
                "origin_name": "العربية",
                "chinese_name": "阿拉伯语",
                "code": "ar",
                "position": 8,
                "english_name": "Arabic"
            },
            {
                "shop_id": 15,
                "full_code": "nl-NL",
                "origin_name": "Nederlands",
                "chinese_name": "荷兰语",
                "code": "nl",
                "position": 9,
                "english_name": "Dutch"
            }
        ],
        "shop_base_language_code": "en"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 语言数据 |
| `list` | Array[Object] | 已配置的语言列表 |
| `shop_base_language_code` | string | 店铺基础语言 code。即默认前端展示的语言 |
| `id` | int | 记录 ID |
| `shop_id` | int | 店铺 ID |
| `full_code` | string | 完整语言代码，如 `zh-CN`、`en-US` |
| `origin_name` | string | 语言原生名称 |
| `chinese_name` | string | 中文名称 |
| `english_name` | string | 英文名称 |
| `code` | string | 语言简码，如 `cn`、`en`、`fr`。与模板多语言文件 `site_lang_{code}.json` 中的 code 对应 |
| `position` | int | 排序位置 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 最后更新时间 |

## 注意
1. 修改语言前的起点：先通过本接口获取当前语言，再在 [插件：多语言-所有语言](./all-languages.md) 中增减
2. `code` 字段与模板 `locales` 文件夹下 `site_lang_{code}.json` 对应
3. 保存使用 [插件：多语言-店铺保存语言](./save-language.md)

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-language/get-languages' \
--header 'skill-access-token: {your-skill-access-token}'
```
