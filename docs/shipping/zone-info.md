# 系统物流-配送方案-详情

> 路径：`GET /api/skill/shipping/get-shipping-zone-info`
> 此接口用于获取指定配送区域（Zone）的详细信息，通常用于更新配送区域前获取当前数据

## 请求参数 (Query String)

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `shipping_id` | int | ✅ 必填 | 物流方案 ID |
| `shipping_zone_id` | int | ✅ 必填 | 配送区域 ID |

---

## 请求示例
## 请求示例

### cURL

```bash
curl --location --request GET '{your-site-url}/api/skill/shipping/get-shipping-zone-info?shipping_id=51&shipping_zone_id=100' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 返回示例

`code` 为 `200` 表示调用成功；`code` 不为 `200` 表示调用失败。


```json
{
    "code": 200,
    "data": {
        "shipping_zone": {
            "id": 100,
            "shop_id": 15,
            "shipping_id": 51,
            "name": "亚洲",
            "countries": [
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
            ],
            "type": 1,
            "weight_based_shipping_rates": [
                {
                    "start": 0,
                    "end": 1000,
                    "amount": "3.96"
                },
                {
                    "start": 1000,
                    "end": 5000,
                    "amount": "{weight} * 455 / 1000 + 24"
                }
            ],
            "price_based_shipping_rates": [],
            "qty_based_shipping_rates": {
                "is_free_shipping": 2,
                "fist_item": 0,
                "each_additional_item": 0,
                "is_over_qty_free_shipping": 2,
                "over_qty": 0
            },
            "created_at": "2026-06-01 09:12:38",
            "updated_at": "2026-06-01 10:27:59"
        }
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.shipping_zone` | object | 配送区域详情 |
| `data.shipping_zone.id` | int | 配送区域 ID |
| `data.shipping_zone.shop_id` | int | 店铺 ID |
| `data.shipping_zone.shipping_id` | int | 所属物流方案 ID |
| `data.shipping_zone.name` | string | 配送区域名称 |
| `data.shipping_zone.type` | int | 运费计算类型。`1` = 按重量，`2` = 按价格，`3` = 按数量 |
| `data.shipping_zone.countries` | array | 该区域覆盖的国家/省份列表 |
| `data.shipping_zone.countries[].country` | string | 国家简码 |
| `data.shipping_zone.countries[].province` | array | 省份代码数组 |
| `data.shipping_zone.weight_based_shipping_rates` | array | 按重量计费规则（`type=1` 时有值） |
| `data.shipping_zone.price_based_shipping_rates` | array | 按价格计费规则（`type=2` 时有值） |
| `data.shipping_zone.qty_based_shipping_rates` | object | 按数量计费规则（`type=3` 时使用） |

**错误码**：`shipping_id` 为空时返回 `100501001`（shipping id 为空）。
| `data.shipping_zone.created_at` | string | 创建时间 |
| `data.shipping_zone.updated_at` | string | 最后更新时间 |

---

## 注意

1. `shipping_id` 和 `shipping_zone_id` 均为必填
2. 通常用于更新配送区域前获取当前完整数据，修改后通过 [系统物流-配送方案-更新](./zone-update.md) 提交全量更新
