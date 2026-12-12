# 消息通知-邮件模版-获取多语言邮件模版

> 路径：`GET /api/skill/addons-notice/get-lang-emails`
> 获取指定邮件类型和分类下的多语言邮件模版列表。每个 `type` + `category` 组合可以有多份不同语言的模版。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | int | 是 | 邮件类型 ID，对应 [消息通知-邮件类型](./types.md) 中的 `type` |
| `category` | int | 是 | 邮件分类 ID，对应 [消息通知-邮件分类](./categorys.md) 中的 `type` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "lang_emails": [
            {
                "id": 3916,
                "shop_id": 15,
                "status": 1,
                "lang_code": "cn",
                "type": 11,
                "category": 2,
                "subject": "感谢你的询盘",
                "body_html": "<table>...</table>",
                "note": "",
                "created_at": "2026-07-07 16:07:44",
                "updated_at": "2026-07-07 16:07:44"
            }
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.lang_emails` | array | 多语言模版列表，空数组表示尚无多语言模版 |
| `data.lang_emails[].id` | int | 多语言模版记录 ID，[消息通知-邮件模版-保存多语言邮件模版](./theme-save-languages.md) 时用于更新，[消息通知-邮件模版-删除多语言邮件模版](./theme-delete-languages.md) 时用于指定删除目标 |
| `data.lang_emails[].lang_code` | string | 语言代码，如 `cn`、`tw`、`en` 等 |
| `data.lang_emails[].subject` | string | 邮件主题（该语言版本） |
| `data.lang_emails[].body_html` | string | 邮件 HTML 正文（该语言版本） |

## 注意
1. 此接口返回的是指定 `type` + `category` 组合下的**多语言版本**模版，不包括默认语言模版（`lang_code = "default"`）
2. 默认语言模版通过 [消息通知-邮件模版-详细](./theme-info.md) 获取
3. 保存时通过 `id` 区分：`id` 为空则新建，`id` 有值则更新

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-notice/get-lang-emails?type=11&category=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 使用流程

1. 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取当前店铺可用的语言列表
2. 调用本接口获取已有的多语言模版
3. 遍历语言列表，判断每种 `lang_code` 是否已存在：
   - **已存在** → 取该行 `id`，调用 [消息通知-邮件模版-保存多语言邮件模版](./theme-save-languages.md) 进行更新
   - **不存在** → `id` 传空字符串（`""`），调用 [消息通知-邮件模版-保存多语言邮件模版](./theme-save-languages.md) 进行创建
   - **需删除** → 取该行 `id`，调用 [消息通知-邮件模版-删除多语言邮件模版](./theme-delete-languages.md) 进行删除

## 补充说明（实测/建议）
1. > ⚠️ 多参数查询用 `--query` 文件（Windows 下 URL 里的 `&` 会被 shell 拆断）。