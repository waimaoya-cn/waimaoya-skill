# 系统-自定义税费-国家税费-列表

> 路径：`GET /api/skill/tax/get-custom-tax-country-taxs`
> 此接口用于获取指定自定义税费方案已配置的国家/省税率列表

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `tax_custom_id` | int | 是 | 自定义税费方案 ID |
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页记录数 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "tax_list": [
            {
                "id": 80,
                "shop_id": 15,
                "tax_custom_id": 20,
                "type": 1,
                "country_code": "GB",
                "state_code": "",
                "tax": "2.60",
                "created_at": "2026-06-01 15:54:55",
                "updated_at": "2026-06-01 15:59:19"
            },
            {
                "id": 81,
                "shop_id": 15,
                "tax_custom_id": 20,
                "type": 1,
                "country_code": "US",
                "state_code": "",
                "tax": "2.90",
                "created_at": "2026-06-01 15:54:55",
                "updated_at": "2026-06-01 15:59:19"
            },
            {
                "id": 82,
                "shop_id": 15,
                "tax_custom_id": 20,
                "type": 2,
                "country_code": "US",
                "state_code": "AS",
                "tax": "2.34",
                "created_at": "2026-06-01 15:54:55",
                "updated_at": "2026-06-01 15:59:19"
            }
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
| `data.tax_list` | Array[Object] | 国家/省税率列表 |
| `data.tax_list[].id` | int | 记录 ID |
| `data.tax_list[].shop_id` | int | 店铺 ID |
| `data.tax_list[].tax_custom_id` | int | 所属自定义税费方案 ID |
| `data.tax_list[].type` | int | 类型。`1` = 国家默认税率，`2` = 省/州税率 |
| `data.tax_list[].country_code` | string | 国家简码 |
| `data.tax_list[].state_code` | string | 省/州简码。`type=1` 时为空字符串 |
| `data.tax_list[].tax` | string | 税率值 |
| `data.tax_list[].created_at` | string | 创建时间 |
| `data.tax_list[].updated_at` | string | 最后更新时间 |

## 注意
1. `tax_custom_id` 必填，`pageNum` 和 `pageSize` 选填（分页用）
2. `type=1` 表示国家默认税率（`state_code` 为空），`type=2` 表示省/州级别税率

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/tax/get-custom-tax-country-taxs?tax_custom_id=20' \
--header 'skill-access-token: {your-skill-access-token}'
```
