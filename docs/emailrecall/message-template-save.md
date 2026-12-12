# 订单强化召回-消息模版-保存

> 路径：`POST /api/skill/addons-emailrecall/save-template`
> 创建或编辑订单强化召回的**消息模版**（全量更新）。消息模版分为**邮件类型**和**短信类型**，不同 type 提交的字段不同。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 消息模版 ID（编辑时必填；新建时传 0） |
| `type` | int | 是 | 消息类型：1邮件类型，2短信类型 |
| `name` | string | 是 | 消息名称，后台识别记录用，不会出现在短信或邮件中 |
| `note` | string | 否 | 备注说明 |
| `email_subject` | string | 条件必填 | 邮件标题（当 type 值为 1 的时候有效） |
| `email_body_html` | string | 条件必填 | 邮件内容（当 type 值为 1 的时候有效，html + liquid 语法）。**邮件内容中必须包含变量 `{{ order.track_image }}`**（用于追踪邮件打开状态），否则保存会失败，提示 `message template save fail | 邮件消息类型，模板内容里面必须有变量 {{ order.track_image }}` |
| `sms_component_info` | object | 条件必填 | 短信组件信息（当 type 值为 2 的时候有效）。**必填且不能为空**，否则保存失败，提示 `message template save fail | sms_component_info is empty or is not array` |
| `sms_component_info.sign_name` | string | 条件必填 | 短信签名（当 type 值为 2 的时候有效）：需要在阿里云开通短信服务（https://www.aliyun.com/product/sms），创建短信签名，审核通过后，将签名复制到这里 |
| `sms_component_info.template_code` | string | 条件必填 | 模板 CODE（当 type 值为 2 的时候有效）：需要在阿里云开通短信服务，创建短信模板，审核通过后，将模板 CODE 值复制到这里 |

## 返回示例

### 邮件类型返回

```json
{
  "code": 200,
  "data": {
    "id": 15,
    "shop_id": 15,
    "type": 1,
    "name": "12-13 next",
    "email_subject": "you have a pending order 1213-22",
    "email_body_html": "<table id=\"content_table\" ...>...</table>",
    "sms_body": null,
    "sms_component_info": "",
    "note": "",
    "created_at": "2023-12-13 09:34:52",
    "updated_at": "2023-12-13 09:34:52"
  },
  "message": "success"
}
```

### 短信类型返回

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

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的消息模版数据（与提交内容一致） |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：编辑时建议先调用 [订单强化召回-消息模版-详细](./message-template-info.md) 获取完整数据，修改后再提交，避免遗漏字段。
2. **type 与字段联动**：type 为 1（邮件）时提交 `email_subject` + `email_body_html`；type 为 2（短信）时提交 `sms_component_info`（sign_name + template_code）。短信类型保存的是**阿里云短信组件配置**，短信内容由阿里云模板管理。
3. **邮件类型**：邮件模版内容可以使用 [订单强化召回-消息模版-默认邮件模版](./message-email-default-theme.md) 和 [订单强化召回-消息模版-系统示例邮件模版列表](./message-system-example-email-theme.md)；邮件模版中使用的变量可参看 [订单强化召回-消息模版-邮件变量](./message-email-vars.md)。
4. **短信类型**：短信模版内容可以使用 [订单强化召回-消息模版-默认短信模版](./message-sms-default-theme.md)；短信模版中使用的变量可参看 [订单强化召回-消息模版-短信变量](./message-sms-vars.md)。
5. 创建消息时可以从 [订单强化召回-消息模版-系统示例邮件模版列表](./message-system-example-email-theme.md) 选择一个示例模版。
6. **错误码**：保存失败时返回的业务错误码为 `105401011`，返回格式 `{"code":105401011,"data":[],"message":"message template save fail | ..."}`。

## 请求示例

### 示例 1：保存邮件类型的消息

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-emailrecall/save-template' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 15,
  "type": 1,
  "name": "12-13 next",
  "note": "",
  "email_subject": "you have a pending order 1213-22",
  "email_body_html": "<table id=\"content_table\" ...>...</table>"
}'
```

### 示例 2：保存短信类型的消息

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-emailrecall/save-template' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 15,
  "type": 2,
  "name": "2121",
  "note": "32131",
  "sms_component_info": {
    "sign_name": "3123",
    "template_code": "3212"
  }
}'
```
