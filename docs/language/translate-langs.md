# 插件：多语言-翻译语言列表

> 路径：`GET /api/skill/addons-language/get-translate-langs`
> 获取店铺当前已配置的翻译语言列表。该列表用于多语言数据编辑时的 UI 展示——根据返回的语言列表渲染多语言输入框，用户为每种语言填写对应的翻译内容。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "languages": [
            {
                "code": "cn",
                "full_code": "zh-CN",
                "origin_name": "简体中文",
                "chinese_name": "简体中文",
                "english_name": "Simplified Chinese"
            },
            {
                "code": "ja",
                "full_code": "ja-JP",
                "origin_name": "日本語",
                "chinese_name": "日语",
                "english_name": "Japanese"
            }
        ],
        "shop_lang_code": "en"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 翻译语言数据 |
| `languages` | Array[Object] | 翻译语言列表。内容受 `default_use_translate` 配置影响（开启时包含基础语言，关闭时不包含） |
| `shop_lang_code` | string | 店铺基础语言 code。此语言不需要翻译 |
| `code` | string | 语言简码，如 `cn`、`ja`。与模板 `locales` 中的 `site_lang_{code}.json` 对应，也用于 API 中 `lang_params` 的 key |
| `full_code` | string | 完整语言代码，如 `zh-CN`、`ja-JP` |
| `origin_name` | string | 语言原生名称 |
| `chinese_name` | string | 中文名称 |
| `english_name` | string | 英文名称 |

## 使用场景

在做以下内容的多语言数据编辑时，需调用本接口获取语言列表，渲染多语言输入框：

1. 商品的多语言名称、描述
2. 商品专辑的多语言名称、描述
3. 博客文章/专辑的多语言内容
4. 自定义页面的多语言内容
5. 模板装修中的多语言文案

## 注意
1. `languages` 是否包含店铺基础语言，取决于 [插件：多语言-获取配置](./config-get.md) 中 `default_use_translate` 的值：`1` 包含，`2` 不包含
2. `code` 字段用于 `lang_params` 中的 key，格式如 `{"en": "Hello", "cn": "你好"}`
3. 修改店铺语言后，翻译语言列表会自动同步变更

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-language/get-translate-langs' \
--header 'skill-access-token: {your-skill-access-token}'
```
