# 系统模版-列表

> 路径：`GET /api/skill/theme/get-addons-theme-list`
> 获取平台支持的所有系统模板列表。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "identity": "default_theme",
            "name": "默认模板",
            "description": "默认模板",
            "img": "system/theme/waimaoya_default.png"
        },
        {
            "id": 205,
            "addons_id": 28,
            "identity": "platform_theme",
            "name": {
                "name": "综合站模板-默认",
                "lang_params": {
                    "en": "综合站模板-en",
                    "tw": "综合站模板-tw"
                }
            },
            "img": "/system/addons/platform_theme.png",
            "description": {
                "name": "综合站模板",
                "lang_params": {
                    "en": "",
                    "tw": ""
                }
            }
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 主题列表 |
| `id` | int | 主题记录 ID（系统默认模板无此字段） |
| `addons_id` | int | 插件 ID（系统默认模板无此字段） |
| `identity` | string | 模板唯一标识 key。 |
| `name` | string / Object | 模板名称。可能为纯字符串，也可能为多语言对象 `{name, lang_params}` |
| `img` | string | 模板缩略图路径。完整 URL = `public_url` + `img`，其中 `public_url` 从 [得到网站基础URL](../../shop-info/site_base_url.md) 获取 |
| `description` | string / Object | 模板描述。可能为纯字符串，也可能为多语言对象 `{name, lang_params}` |
| `name` | string | 默认语言的名称/描述 |
| `lang_params` | object | 各语言的翻译，key 为语言代码（如 `en`、`tw`），value 为对应翻译文本 |

#### name / description 多语言对象结构

当 `name` 或 `description` 为 JSON 对象时，结构如下：

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言的名称/描述 |
| `lang_params` | object | 各语言的翻译，key 为语言代码（如 `en`、`tw`），value 为对应翻译文本 |

## 注意
1. 系统默认模板（`default_theme`）无 `id` 和 `addons_id` 字段
2. `img` 完整 URL 通过 `public_url` + `img` 拼接，`public_url` 从 [得到网站基础URL](../../shop-info/site_base_url.md) 获取
3. `identity` 字段是模板的唯一标识
4. `name` 和 `description` 可能为纯字符串或包含多语言的对象，需做类型判断

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/theme/get-addons-theme-list' \
--header 'skill-access-token: {your-skill-access-token}'
```
