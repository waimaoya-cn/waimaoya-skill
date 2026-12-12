# 订单强化召回-消息模版-详细

> 路径：`GET /api/skill/addons-emailrecall/get-template-info`
> 获取订单强化召回**单个消息模版**的详细信息（按模版 ID）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `template_id` | int | 是 | 消息模版 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 15,
    "shop_id": 15,
    "type": 2,
    "name": "2121",
    "email_subject": "",
    "email_body_html": "",
    "sms_body": null,
    "sms_component_info": {
      "sign_name": "3123",
      "template_code": "3212"
    },
    "note": "32131",
    "created_at": "2023-12-13 09:34:52",
    "updated_at": "2026-08-07 12:24:19"
  },
  "message": "success"
}
```

> 说明：`email_body_html` 为完整 html 邮件模版，示例中省略。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 消息模版详细信息 |
| `data.id` | int | 消息模版 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.type` | int | 消息类型：1邮件类型，2短信类型 |
| `data.name` | string | 消息名称（后台识别记录用，不会出现在短信或邮件中） |
| `data.email_subject` | string | 邮件标题（type 为 1 时有效） |
| `data.email_body_html` | string | 邮件内容（html，type 为 1 时有效） |
| `data.sms_body` | string/null | 短信内容（type 为 2 时有效） |
| `data.sms_component_info` | array/object | 短信组件信息（type 为 2 时有效）：sign_name（短信签名）、template_code（模板 CODE） |
| `data.note` | string | 备注说明 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. `template_id` 为消息模版 ID，可通过 [订单强化召回-消息模版-列表](./message-template-list.md) 或 [订单强化召回-消息模版-下拉条列表](./message-template-select-list.md) 接口获取。
2. 编辑模版时，建议先调用本接口获取完整数据，修改后再通过 [订单强化召回-消息模版-保存](./message-template-save.md) 接口提交（全量更新）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-template-info?template_id=15' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
