# 订单强化召回-保存配置

> 路径：`POST /api/skill/addons-emailrecall/set`
> 保存订单强化召回插件的配置信息（开启状态、系统默认召回状态、短信商品标题最大长度）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `system_recall` | int | 是 | 原有邮件召回状态：1开启，2关闭。配置好强化召回邮件后，使用插件的召回营销即可，建议关闭系统默认的邮件召回功能 |
| `sms_product_title_length` | int | 是 | 召回消息标题的最大长度。如果使用短信，在短信中显示商品标题，可在此设置商品标题的最大长度，如果字符超过这个长度将会被截取。阿里云短信参数的最大值是 40，因此这里最大设置的值为 40 |

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，保存成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：建议先调用 [订单强化召回-获取配置](./get.md) 获取当前配置，修改后再提交，避免遗漏字段。
2. `system_recall`：配置好强化召回邮件后，建议关闭系统默认的邮件召回功能（传 2）。
3. `sms_product_title_length` 最大值为 40（阿里云短信参数最大值）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-emailrecall/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "system_recall": 2,
  "sms_product_title_length": 40
}'
```
