# 订单强化召回-消息模版-列表

> 路径：`GET /api/skill/addons-emailrecall/get-template-list`
> 获取订单强化召回的**消息模版列表**（分页），包含邮件和短信类型的消息模版。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
      {
        "id": 14,
        "shop_id": 15,
        "type": 1,
        "name": "12-13邮件",
        "email_subject": "you have a pending order, 1213",
        "email_body_html": "<table id=\"content_table\" ...>...</table>",
        "sms_body": null,
        "sms_component_info": [],
        "note": "",
        "created_at": "2023-12-13 09:34:18",
        "updated_at": "2023-12-13 09:34:18"
      }
    ],
    "total": 10,
    "pageSize": 2,
    "totalPage": 6
  },
  "message": "success"
}
```

> 说明：`email_body_html` 为完整 html 邮件模版，示例中省略。`sms_component_info` 短信类型时返回对象 `{sign_name, template_code}`，邮件类型时返回空数组。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.list` | array | 消息模版列表 |
| `data.list[].id` | int | 消息模版 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].type` | int | 消息类型：1邮件类型，2短信类型 |
| `data.list[].name` | string | 消息名称（后台识别记录用，不会出现在短信或邮件中） |
| `data.list[].email_subject` | string | 邮件标题（type 为 1 时有效） |
| `data.list[].email_body_html` | string | 邮件内容（html，type 为 1 时有效） |
| `data.list[].sms_body` | string/null | 短信内容（type 为 2 时有效，当前示例为 null） |
| `data.list[].sms_component_info` | array/object | 短信组件信息（type 为 2 时有效）：sign_name（短信签名）、template_code（模板 CODE） |
| `data.list[].note` | string | 备注说明 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. `type`：1邮件类型，2短信类型。
2. 查看单个模版详细使用 [订单强化召回-消息模版-详细](./message-template-info.md) 接口（按 template_id）。
3. 编辑模版时，建议先调用详细接口获取完整数据，修改后再通过 [订单强化召回-消息模版-保存](./message-template-save.md) 接口提交（全量更新）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-template-list?pageNum=1&pageSize=20' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
