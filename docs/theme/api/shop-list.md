# 店铺模版-列表

> 路径：`GET /api/skill/theme/get-shop-theme-list`
> 获取当前店铺所有店铺模板列表。每个店铺模板是系统模板的独立副本。

> 返回的 `preview_url` 是原始模版预览入口，不包含缓存绕过凭证，不能直接作为 Codex 装修验收地址。每次检查前运行 `node scripts/theme/preview-url.js --path=/ --theme-id=<该模版ID>`，并核对实际页面 active 与本次 key。下方示例保留真实 API 字段格式。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "id": 829,
            "shop_id": 15,
            "identity": "default_theme",
            "name": "默认模板",
            "img": "system/theme/waimaoya_default.png",
            "description": "默认模板",
            "is_default": 2,
            "updated_at": "2026-06-05 14:57:55",
            "created_at": "2026-06-05 14:57:55",
            "remote_id": 0,
            "preview_url": "https://your-domain.com?preview_theme_id=829"
        },
        {
            "id": 828,
            "shop_id": 15,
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
            },
            "is_default": 2,
            "updated_at": "2026-06-05 14:18:34",
            "created_at": "2026-06-05 14:18:34",
            "remote_id": 0,
            "preview_url": "https://your-domain.com?preview_theme_id=828"
        },
        {
            "id": 816,
            "shop_id": 15,
            "identity": "new_default_theme",
            "name": "terry-26-01-13 B2C New Mirox模版",
            "img": "/system/addons/new_default_theme.png",
            "description": "B2C New Mirox模版，重构后支持liquid模版开发的新模版",
            "is_default": 1,
            "updated_at": "2026-01-13 19:28:19",
            "created_at": "2026-01-08 12:51:06",
            "remote_id": 0,
            "preview_url": "https://your-domain.com?preview_theme_id=816"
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
| `data` | array | 店铺模板列表 |
| `id` | int | 店铺模板 ID |
| `shop_id` | int | 店铺 ID |
| `identity` | string | 对应的系统模板唯一标识。同一个 `identity` 可能在列表中出现多次（同一系统模板添加了多个店铺模板） |
| `name` | string / Object | 店铺模板名称。可能为纯字符串，也可能为多语言对象 `{name, lang_params}` |
| `img` | string | 模板缩略图路径。完整 URL = `public_url` + `img`，其中 `public_url` 从 [得到网站基础URL](../../shop-info/site_base_url.md)获取 |
| `description` | string / Object | 模板描述。可能为纯字符串，也可能为多语言对象 `{name, lang_params}` |
| `is_default` | int | 是否为当前启用的默认模板（即当前已发布的模版、前台生效模版）。`1` = 是（一个店铺只能有一个默认模板），`2` = 否 |
| `preview_url` | string | 模板预览 URL，可直接在浏览器中打开预览 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 最后更新时间 |
| `remote_id` | int | 远程 ID，用于数据同步 |
| `name` | string | 默认语言的名称/描述 |
| `lang_params` | object | 各语言的翻译，key 为语言代码（如 `en`、`tw`），value 为对应翻译文本 |

#### name / description 多语言对象结构

当 `name` 或 `description` 为 JSON 对象时，结构如下：

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言的名称/描述 |
| `lang_params` | object | 各语言的翻译，key 为语言代码（如 `en`、`tw`），value 为对应翻译文本 |

## 与系统模板列表的区别

| 接口 | 说明 |
|------|------|
| [系统模版-列表](./system-list.md) | 返回平台支持的所有系统模板（原始资源） |
| 本接口 | 返回已添加到当前店铺的店铺模板（系统模板的实例副本） |

## 注意
1. 同一个 `identity` 可能出现多次——一个系统模板可被多次添加到店铺，生成多个店铺模板
2. `is_default = 1` 表示该店铺模板为当前启用的默认模板，一个店铺只有一个默认模板
3. 模板 `img` 完整 URL 通过 `public_url` + `img` 拼接，`public_url` 从 [得到网站基础URL](../../shop-info/site_base_url.md) 获取
4. `name` 和 `description` 可能为纯字符串或包含多语言的对象，需做类型判断

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/theme/get-shop-theme-list' \
--header 'skill-access-token: {your-skill-access-token}'
```
