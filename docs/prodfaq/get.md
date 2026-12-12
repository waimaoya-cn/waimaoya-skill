# 商品常见问答-获取配置

> 路径：`GET /api/skill/addons-prodfaq/get`
> 获取商品常见问答插件的全局配置信息。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "status": 1,
        "style": 1,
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
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.status` | int | 插件开启状态。`1` 开启，`2` 关闭 |
| `data.style` | int | 风格颜色。`1` 使用默认颜色，`2` 自定义颜色 |
| `data.style_color` | Object | 自定义风格颜色，仅当 `style=2` 时有效 |
| `data.style_color.primary_color` | String | 主要风格颜色（十六进制颜色值） |
| `data.style_color.question_background` | String | 问题栏背景色（十六进制颜色值） |
| `data.style_color.answer_background` | String | 回答栏背景色（十六进制颜色值） |
| `data.style_color.question_color` | String | 问题栏文字颜色（十六进制颜色值） |
| `data.style_color.answer_color` | String | 回答栏文字颜色（十六进制颜色值） |
| `data.style_color.border_color` | String | 边框颜色（十六进制颜色值） |
| `data.faq_type` | int | FAQ 样式，共 6 种，可填写 `1` `2` `3` `4` `5` `6` |
| `data.title` | Object | TAB 名称，支持多语言 |
| `data.title.name` | String | TAB 名称默认文字 |
| `data.title.lang_params` | Object | 多语言参数。语言代码参考 [店铺支持的多语言列表](../shop-info/languages.md) |
| `data.first_is_expand` | int | 默认展开第一个回答。`1` 展开，`2` 不展开 |

## FAQ 样式（faq_type）说明

FAQ 样式类似于手风琴，点击其中一个弹开，其他的收起。系统提供了 6 种样式，整体结构类似，但 UI 细节有差异。可填写的值为 `1` 到 `6` 之间的整数。

## 注意
1. 本 API 与 [商品常见问答-保存配置](./set.md) 配对使用：先通过本 API 获取配置，修改后调用保存配置 API 保存。
2. `style_color` 中的颜色值仅在 `style=2`（自定义颜色）时生效。
3. `faq_type` 值范围为 `1`～`6`，超出范围可能导致显示异常。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodfaq/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
