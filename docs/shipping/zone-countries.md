# 系统物流-配送方案-已配置的国家列表

> 路径：`GET /api/skill/shipping/get-shipping-selected-country-and-provinces`
> 此接口用于创建或更新配送区域时，获取当前物流方案中已被配送区域占用的国家和省份列表。已被占用的国家和省份不可再被其他配送区域选择

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `shipping_id` | int | 是 | 物流方案 ID |
| `shipping_zone_id` | int | 否 | 配送区域 ID。创建配送区域时不需要填写；更新配送区域时必填 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "selectedCountryAndProvinces": [
            {
                "country": "AU",
                "province": [
                    "ACT",
                    "NSW",
                    "NT",
                    "QLD",
                    "SA",
                    "TAS",
                    "VIC",
                    "WA"
                ]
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
| `data` | object | 返回数据 |
| `data.selectedCountryAndProvinces` | array | 该配送区域已选的国家和省份列表 |
| `data.selectedCountryAndProvinces[].country` | string | 国家简码 |
| `data.selectedCountryAndProvinces[].province` | array | 该国家已选的省份代码数组。空数组 `[]` 表示选中该国家所有省份 |

## 注意
1. `shipping_id` 必填，`shipping_zone_id` 选填
2. 此接口用于创建或更新配送区域时，获取主站中已被配送区域占用的国家和省份列表。已被占用的国家和省份不可再被其他配送区域选择，避免国家和省份重复出现在多个 zone 中
3. `shipping_zone_id` 不传时返回该物流方案下所有已占用的国家和省份；传入时返回除该 zone 自身以外的已占用国家和省份（用于更新场景）

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/shipping/get-shipping-selected-country-and-provinces?shipping_id=51&shipping_zone_id=101' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. > ⚠️ 此接口返回的 `country` + `province[]` 表示**已被占用**，在你的新/更新配送方案中不可再选。如果重复选择，API 会返回 `code: 100501006`，`message: "shipping ZONE 创建失败 | country [XX] 已经被其他的shipping zone占用"`。