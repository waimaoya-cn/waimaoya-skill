# 插件：多语言-所有语言

> 路径：`GET /api/skill/addons-language/get-all-languages`
> 获取系统支持的全部语言（26 种），作为店铺可选择语言的数据源。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "base_languages": [
            {
                "chinese_name": "简体中文",
                "origin_name": "简体中文",
                "english_name": "Simplified Chinese",
                "full_code": "zh-CN",
                "currency_code": "CNY",
                "country_code": "CN",
                "browser_code": "zh-CN",
                "code": "cn"
            },
            {
                "chinese_name": "英语",
                "origin_name": "English",
                "english_name": "English",
                "full_code": "en-US",
                "currency_code": "USD",
                "country_code": "US",
                "browser_code": "en",
                "code": "en"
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
| `base_languages` | Array[Object] | 系统支持的全部语言列表 |
| `shop_base_language_code` | string | 当前店铺基础语言 code |
| `code` | string | 语言简码，如 `cn`、`en`。保存店铺语言时使用此值 |
| `chinese_name` | string | 中文名称 |
| `origin_name` | string | 语言原生名称 |
| `english_name` | string | 英文名称 |
| `full_code` | string | 完整语言代码，如 `zh-CN`、`en-US` |
| `currency_code` | string | 该语言对应的默认货币代码，如 `CNY`、`USD` |
| `country_code` | string | 该语言对应的国家代码，如 `CN`、`US` |
| `browser_code` | string | 浏览器语言标识码 |

## 注意
1. `code` 字段用于 [插件：多语言-店铺保存语言](./save-language.md) 的 `language_list` 中每项的 `code`
2. 系统当前支持 26 种语言
3. 完整配置流程：勾选语言 → 保存店铺语言 → 在已配置语言列表中验证

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-language/get-all-languages' \
--header 'skill-access-token: {your-skill-access-token}'
```
