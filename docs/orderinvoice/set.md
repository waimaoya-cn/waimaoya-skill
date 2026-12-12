# 订单发票invoice-保存配置

> 路径：`POST /api/skill/addons-orderinvoice/set`
> 保存订单发票 invoice 插件的配置信息（开启状态、商家信息）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `company_name` | string | 是 | 公司名称 |
| `company_email` | string | 是 | 公司邮箱 |
| `company_address` | string | 是 | 公司详细地址 |
| `company_zip` | string | 是 | 邮编 |
| `company_country_code` | string | 是 | 国家简码 |
| `company_state_code` | string | 是 | 省简码 |
| `company_city` | string | 是 | 城市 |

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

1. 本接口为**全量更新**：建议先调用 [订单发票invoice-获取配置](./get.md) 获取当前配置，修改后再提交，避免遗漏字段。
2. 商家信息用于发票模版中的 **BILL FROM**（开票方）部分。
3. 本接口 8 个字段均为必填。缺省字段时接口会将对应配置写入 null（如 company_address、company_zip、company_country_code、company_state_code、company_city 会被清空），请务必传全全部 8 个字段。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-orderinvoice/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "company_name": "Global Commerce Ltd.",
  "company_email": "customer@example.com",
  "company_address": "123 Future Avenue, Business District",
  "company_zip": "10001",
  "company_country_code": "US",
  "company_state_code": "NY",
  "company_city": "New York"
}'
```
