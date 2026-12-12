# 系统-基础税费-保存

> 路径：`POST /api/skill/tax/save-base-tax`
> 此接口用于设置某个国家的税费（税率），支持设置全国默认税率以及省/州级别的独立税率

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `country_code` | string | 是 | 国家简码，从 [得到国家和省列表](../shop-info/country_list.md)  获取 |
| `country_tax` | number | 是 | 该国家的默认税率（可小数）。如果未对省/州单独设置税率，将使用此默认税率 |
| `country_taxs` | Array[Object] | 否 | 该国家各州/省的税率列表。可对不同的省/州设置不同的税率 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `country_taxs[].state_code` | string | ✅ | 省/州简码，从 [得到国家和省列表](../shop-info/country_list.md)  返回的 `provinces` 中获取 |
| `country_taxs[].tax` | number | ✅ | 该省/州对应的税率 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. `country_code` 和 `country_tax` 为必填
2. 国家简码和省份简码从 [得到国家和省列表](../shop-info/country_list.md) 获取
3. `country_tax` 为全国默认税率：如果某省/州未在 `country_taxs` 中单独设置税率，则采用此默认税率
4. `country_taxs` 用于对不同省/州设置独立税率，其优先级高于 `country_tax`

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/tax/save-base-tax' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "country_code": "US",
    "country_tax": "8",
    "country_taxs": [
        {"state_code": "AL", "tax": 6.34},
        {"state_code": "AK", "tax": 5.34},
        {"state_code": "CA", "tax": 2.34}
    ]
}'
```

## 补充说明（实测/建议）
1. > 建议先调 [详情](./base-info.md) 获取现有数据，在此基础上修改后提交。
2. > ⚠️ `country_tax` 为兜底默认税率。`country_taxs` 中未设置的省/州将使用 `country_tax`。`country_taxs` 中的税率优先级更高。