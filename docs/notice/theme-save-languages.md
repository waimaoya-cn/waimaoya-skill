# 消息通知-邮件模版-保存多语言邮件模版

> 路径：`POST /api/skill/addons-notice/lang-email-save`

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 模版记录 ID。传空字符串 `""` 表示新建，传已有记录 ID 表示更新。ID 值通过 [消息通知-邮件模版-获取多语言邮件模版](./theme-get-languages.md) 获取 |
| `lang_code` | string | 是 | 语言代码，如 `cn`、`tw`、`en` 等 |
| `type` | int | 是 | 邮件类型 ID，对应 [消息通知-邮件类型](./types.md) 中的 `type` |
| `category` | int | 是 | 邮件分类 ID，对应 [消息通知-邮件分类](./categorys.md) 中的 `type` |
| `subject` | string | 是 | 邮件主题（支持 Liquid 模板变量） |
| `body_html` | string | 是 | 邮件 HTML 正文（支持 Liquid 模板变量） |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "lang_code": "cn",
        "type": 11,
        "category": 2,
        "subject": "感谢你的询盘",
        "body_html": "<table>...</table>",
        "created_at": "2026-07-07 16:07:44",
        "updated_at": "2026-07-07 16:07:44",
        "id": 3916
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 模版记录 ID（新建时返回新生成的 ID，更新时返回原 ID） |
| `data.lang_code` | string | 语言代码 |
| `data.type` | int | 邮件类型 ID |
| `data.category` | int | 邮件分类 ID |
| `data.subject` | string | 邮件主题 |
| `data.body_html` | string | 邮件 HTML 正文 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. 调用前应先通过 [消息通知-邮件模版-获取多语言邮件模版](./theme-get-languages.md) 获取已有模版，判断每种语言是新建还是更新
2. `id` 为空字符串（`""`）时新建，有值时更新；传入不存在的 ID 可能导致错误
3. 同一 `type` + `category` + `lang_code` 组合不可重复创建
4. 修改 `subject` 和 `body_html` 时，需关注 Liquid 模板变量的兼容性

## 请求示例

### 新建多语言模版（id 为空）

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/lang-email-save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id":"","lang_code":"cn","type":11,"category":2,"subject":"感谢你的询盘","body_html":"<table>...</table>"}'
```

### 更新已有模版（id 有值）

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/lang-email-save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id":3916,"lang_code":"cn","type":11,"category":2,"subject":"感谢你的询盘-更新","body_html":"<table>...</table>"}'
```

## 使用流程

1. 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取当前店铺可用的语言列表
2. 通过 [消息通知-邮件模版-获取多语言邮件模版](./theme-get-languages.md) 获取当前邮件模版已有的多语言版本
3. 遍历语言列表，对每种 `lang_code` 判断是否在已有模版中存在：
   - **已存在** → 使用该行的 `id`，调用本接口进行**更新**
   - **不存在** → `id` 传空字符串（`""`），调用本接口进行**创建**

## 补充说明（实测/建议）
1. > ⚠️ `body_html` 内容长、含 HTML，**强烈建议用 `--data` 文件**（跨平台、零转义）。