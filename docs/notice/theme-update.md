# 消息通知-邮件模版-更新

> 路径：`POST /api/skill/addons-notice/update`
> 更新指定邮件模版的内容。提交的字段会覆盖现有值。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 邮件模版 ID，通过 [消息通知-邮件模版-列表](./theme-list.md) 获取 |
| `subject` | string | 是 | 邮件主题（支持 Liquid 模板变量） |
| `body_html` | string | 是 | 邮件 HTML 正文（支持 Liquid 模板变量） |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 3910,
        "shop_id": 15,
        "status": 2,
        "lang_code": "default",
        "type": 14,
        "category": 2,
        "subject": "Newsletter",
        "body_html": "<table>...</table>",
        "note": "客户邮件订阅（Newsletter）成功后，会给客户发送一封已订阅的邮件",
        "created_at": "2026-07-07 15:49:30",
        "updated_at": "2026-07-07 15:55:06"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 邮件模版 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态：`1` 开启，`2` 关闭 |
| `data.lang_code` | string | 语言代码 |
| `data.type` | int | 邮件类型 ID |
| `data.category` | int | 邮件分类 ID |
| `data.subject` | string | 邮件主题 |
| `data.body_html` | string | 邮件 HTML 正文 |
| `data.note` | string | 备注说明 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. 提交前应先通过 [消息通知-邮件模版-详细](./theme-info.md) 拿到完整数据，在此基础上修改
2. `body_html` 中的 Liquid 模板变量应使用该模版 `liquid_variables` 中列出的变量，使用不存在的变量会导致渲染失败
3. 本接口只更新 `subject`、`body_html` 两个字段，`type`、`category`、`status`、`lang_code` 等其他字段不接受也不需提交

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-notice/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 3910,
    "subject": "Newsletter",
    "body_html": "<table>...</table>"
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 先调用 [邮件模版-详细](./theme-info.md) 获取完整数据，在此之上修改，再提交。