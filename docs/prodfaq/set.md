# 商品常见问答-保存配置

> 路径：`POST /api/skill/addons-prodfaq/set`
> 保存商品常见问答插件的全局配置。与获取配置 API 配对使用。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开启状态。`1` 开启，`2` 关闭 |
| `style` | int | 是 | 风格颜色。`1` 使用默认颜色，`2` 自定义颜色 |
| `style_color` | Object | 否 | 自定义风格颜色，仅当 `style=2` 时有效 |
| `faq_type` | int | 是 | FAQ 样式，共 6 种，可填写 `1` `2` `3` `4` `5` `6` |
| `title` | Object | 是 | TAB 名称，支持多语言 |
| `first_is_expand` | int | 是 | 默认展开第一个回答。`1` 展开，`2` 不展开 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `style_color.primary_color` | String | 否 | 主要风格颜色（十六进制颜色值，如 `#19CB1B`） |
| `style_color.question_background` | String | 否 | 问题栏背景色（十六进制颜色值） |
| `style_color.answer_background` | String | 否 | 回答栏背景色（十六进制颜色值） |
| `style_color.question_color` | String | 否 | 问题栏文字颜色（十六进制颜色值） |
| `style_color.answer_color` | String | 否 | 回答栏文字颜色（十六进制颜色值） |
| `style_color.border_color` | String | 否 | 边框颜色（十六进制颜色值） |
| `title.name` | String | 是 | TAB 名称默认文字 |
| `title.lang_params` | Object | 是 | 多语言参数。语言代码参考 [店铺支持的多语言列表](../shop-info/languages.md) |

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
| `data` | Array | 返回数据（保存成功时为空数组） |
| `message` | String | 执行结果的文字描述 |

## FAQ 样式（faq_type）说明

FAQ 样式类似于手风琴，点击其中一个弹开，其他的收起。系统提供了 6 种样式，整体结构类似，但 UI 细节有差异。可填写的值为 `1` 到 `6` 之间的整数。

## 注意
1. 本 API 与 [商品常见问答-获取配置](./get.md) 配对使用：先通过获取配置 API 得到当前配置，修改后调用本 API 保存。
2. `style_color` 中的颜色值仅在 `style=2`（自定义颜色）时生效；`style=1` 时可以省略或传空对象。
3. `faq_type` 值范围为 `1`～`6`。
4. `title.lang_params` 中的语言代码请使用 [店铺支持的多语言列表](../shop-info/languages.md) 中返回的代码。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodfaq/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "style": 2,
    "style_color": {
        "primary_color": "#19CB1B",
        "question_background": "#561717",
        "answer_background": "#BECD10",
        "question_color": "#D7B714",
        "answer_color": "#174D2E",
        "border_color": "#E74409"
    },
    "faq_type": 3,
    "title": {
        "name": "product quection",
        "lang_params": {
            "cn": "常见问答",
            "en": "Frequently Asked Questions"
        }
    },
    "first_is_expand": 1
}'
```
