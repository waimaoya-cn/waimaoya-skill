# 店铺支持的多语言列表

> 路径：`POST /api/skill/base/get-shop-languages`
> 此接口用于**获取店铺支持的多语言信息**，包括默认语言和已开启的语言列表

## 请求参数

无需传递请求参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_base_language_code": "en",
        "shop_language_list": [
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
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `shop_base_language_code` | string | 店铺的默认语言简码 |
| `shop_language_list` | array | 店铺支持的多语言列表（即后台多语言插件已开启的语言） |
| `code` | string | 语言简码（如 `cn`、`en`、`ja`） |
| `chinese_name` | string | 语言中文名称 |
| `origin_name` | string | 语言原生名称 |
| `english_name` | string | 语言英文名称 |
| `full_code` | string | 语言完整代码（如 `zh-CN`、`en-US`） |
| `currency_code` | string | 该语言对应的默认货币代码 |
| `country_code` | string | 该语言对应的国家代码 |
| `browser_code` | string | 浏览器语言代码 |

## 注意
1. 无需传递任何请求参数
2. 返回的语言列表为后台多语言插件已开启的语言，非系统支持的全部语言
3. `shop_base_language_code` 为店铺默认语言，其他 API 中的 `default` 字段值即该语言的文本

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/base/get-shop-languages' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```
