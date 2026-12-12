# 电商平台导流-获取配置

> 路径：`GET /api/skill/addons-thirdbuy/get`
> 获取电商平台导流插件的配置信息（展示方式、弹窗模式、跳转模式等）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "show_type": 1,
    "popup_type": 1,
    "popup_no_url_text": {
      "text": "There is no returnable platform",
      "lang_params": {
        "cn": "11111"
      }
    },
    "redirect_type": 2
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.show_type` | int | 展示方式：1默认模式，2弹窗模式 |
| `data.popup_type` | int | 弹窗模式：1默认，2强制（show_type=2 时有效） |
| `data.popup_no_url_text` | object | 强制模式的缺省文字，多语言字段（text + lang_params），show_type=2 且 popup_type=2 时有效 |
| `data.popup_no_url_text.text` | string | 缺省文字默认语言内容 |
| `data.popup_no_url_text.lang_params` | object | 多语言参数，key 为语言代码，如 `cn` |
| `data.redirect_type` | int | 跳转模式：1当前页面跳转，2浏览器新 tab 跳转 |
| `message` | string | 提示信息 |

## 注意
1. 多语言字段的语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
2. 保存配置使用 [电商平台导流-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-thirdbuy/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
