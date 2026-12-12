# 插件：多语言-店铺保存语言

> 路径：`POST /api/skill/addons-language/save-language`
> 全量保存店铺的语言配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `language_list` | Array[Object] | 是 | 语言列表。全量替换店铺当前的语言配置 |
| `code` | string | 是 | 语言简码。从 [插件：多语言-所有语言](./all-languages.md) 的 `code` 字段获取 |
| `chinese_name` | string | 是 | 中文名称 |
| `origin_name` | string | 是 | 语言原生名称 |
| `english_name` | string | 是 | 英文名称 |
| `full_code` | string | 是 | 完整语言代码，如 `zh-CN`、`en-US` |
| `position` | int | 是 | 排序位置。数值越小越靠前 |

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
1. 语言数据从 [插件：多语言-所有语言](./all-languages.md) 获取对应语言信息
2. 保存前先通过 [插件：多语言-店铺已配置语言](./shop-languages.md) 获取当前语言，在此基础上增删
3. 保存是全量替换：传入的 `language_list` 即为最终生效的语言列表
4. 保存后通过 [插件：多语言-店铺已配置语言](./shop-languages.md) 验证结果

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-language/save-language' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"language_list":[{"chinese_name":"简体中文","english_name":"Simplified Chinese","code":"cn","full_code":"zh-CN","origin_name":"简体中文","position":1},{"chinese_name":"英语","english_name":"English","code":"en","full_code":"en-US","origin_name":"English","position":2}]}'
```

## 补充说明（实测/建议）
1. 保存店铺配置的语言列表。⚠️ 全量替换。传入的 `language_list` 即为最终生效列表。
2. ⚠️ 全量替换：未包含的语言将被移除。
3. ⚠️ 全量替换——传入的 `language_list` 即为最终生效列表。未包含会被移除。