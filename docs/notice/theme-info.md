# 消息通知-邮件模版-详细

> 路径：`GET /api/skill/addons-notice/info`
> 获取指定邮件模版的详细信息，包括完整的 HTML 内容、配置参数和可用的 Liquid 模板变量列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 邮件模版 ID，通过 [消息通知-邮件模版-列表](./theme-list.md) 接口获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "email": {
            "id": 3914,
            "shop_id": 15,
            "status": 1,
            "lang_code": "default",
            "type": 11,
            "category": 2,
            "subject": "Thank You for Your Inquiry",
            "body_html": "<table ...>...</table>",
            "note": "店铺顾客在询价页面提交留言信息，给商家网站邮箱发送的一封订单信息邮件",
            "created_at": "2026-07-07 15:50:01",
            "updated_at": "2026-07-07 15:50:01"
        },
        "liquid_variables": [
            "{{shop.name}}",
            "{{shop.email_accent_color}}",
            "{{shop.email_logo_url}}",
            "{{shop.email_logo_width}}",
            "{{shop.url}}",
            "{{shop.email}}",
            "{{shop.phone}}",
            "{{inquire_img}}"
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
| `data.email.id` | int | 邮件模版 ID |
| `data.email.shop_id` | int | 店铺 ID |
| `data.email.status` | int | 状态：`1` 启用，`2` 禁用 |
| `data.email.lang_code` | string | 语言代码，`default` 表示默认语言 |
| `data.email.type` | int | 邮件类型 ID，对应 [消息通知-邮件类型](./types.md) 中的 `type` |
| `data.email.category` | int | 邮件分类 ID，对应 [消息通知-邮件分类](./categorys.md) 中的 `type` |
| `data.email.subject` | string | 邮件主题（支持 Liquid 模板变量） |
| `data.email.body_html` | string | 邮件 HTML 正文（支持 Liquid 模板变量） |
| `data.email.note` | string | 备注说明 |
| `data.email.created_at` | string | 创建时间 |
| `data.email.updated_at` | string | 更新时间 |
| `data.liquid_variables` | array | 该模版可用到的 Liquid 模板变量列表 |

## 注意
1. 修改模版时，应使用 `liquid_variables` 中列出的变量，使用不存在的变量会导致渲染失败
2. `body_html` 内容较长，编辑时注意保持 HTML 结构和 Liquid 语法的完整性
3. 修改后的内容通过 [消息通知-邮件模版-更新](./theme-update.md) 接口提交更新

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-notice/info?id=3914' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
