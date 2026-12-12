# 订单强化召回-消息模版-下拉条列表

> 路径：`GET /api/skill/addons-emailrecall/get-template-arr`
> 获取订单强化召回的**消息模版下拉条列表**（所有已保存的消息模版，含类型），用于后台选择消息模版时展示。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | int | 否 | 模版类型筛选：1邮件类型，2短信类型。不传返回全部模版 |

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "id": 15,
      "name": "2121",
      "type": 2
    },
    {
      "id": 14,
      "name": "12-13邮件",
      "type": 1
    },
    {
      "id": 13,
      "name": "1213-短信",
      "type": 2
    },
    {
      "id": 12,
      "name": "terry test",
      "type": 1
    },
    {
      "id": 11,
      "name": "新创建消息名称",
      "type": 1
    },
    {
      "id": 7,
      "name": "20小时候发送的邮件",
      "type": 1
    },
    {
      "id": 6,
      "name": "国际短信-您有一封邮件，点击购买",
      "type": 2
    },
    {
      "id": 5,
      "name": "国际短信-阿里云短信",
      "type": 2
    },
    {
      "id": 4,
      "name": "20小时候发送的邮件 33",
      "type": 1
    },
    {
      "id": 3,
      "name": "10小时候发送的邮件",
      "type": 1
    }
  ],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 消息模版列表（下拉条数据） |
| `data[].id` | int | 消息模版 ID |
| `data[].name` | string | 消息模版名称 |
| `data[].type` | int | 消息模版类型：1邮件，2短信 |
| `message` | string | 提示信息 |

## 注意

1. 该接口返回的是**已保存的消息模版**（通过 [订单强化召回-消息模版-保存](./message-template-save.md) 创建），用于后台下拉条选择。
2. `type` 字段区分邮件（1）和短信（2）类型。
3. 模版详细内容通过 [订单强化召回-消息模版-详细](./message-template-info.md) 接口获取（按 id）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-template-arr' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
