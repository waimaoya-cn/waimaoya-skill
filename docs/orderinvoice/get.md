# 订单发票invoice-获取配置

> 路径：`GET /api/skill/addons-orderinvoice/get`
> 获取订单发票 invoice 插件的配置信息（开启状态、商家信息）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "company_name": "Global Commerce Ltd.",
    "company_email": "customer@example.com",
    "company_address": "123 Future Avenue, Business District",
    "company_zip": "10001",
    "company_country_code": "US",
    "company_state_code": "NY",
    "company_city": "New York"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.company_name` | string | 公司名称 |
| `data.company_email` | string | 公司邮箱 |
| `data.company_address` | string | 公司详细地址 |
| `data.company_zip` | string | 邮编 |
| `data.company_country_code` | string | 国家简码 |
| `data.company_state_code` | string | 省简码 |
| `data.company_city` | string | 城市 |
| `message` | string | 提示信息 |

## 注意

1. 商家信息用于发票模版中的 **BILL FROM**（开票方）部分。
2. 保存配置使用 [订单发票invoice-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-orderinvoice/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
