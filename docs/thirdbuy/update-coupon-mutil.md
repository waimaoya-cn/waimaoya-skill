# 电商平台导流-批量更新优惠券

> 路径：`POST /api/skill/addons-thirdbuy/update-mutil-product-coupon-code`
> 批量更新平台下商品的优惠券码，支持只更新勾选的商品或更新该平台的全部商品。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `platform_id` | int | 是 | 平台 ID |
| `type` | int | 是 | 选择商品的类型：1为当前勾选的商品，2为所有商品 |
| `coupon_code` | string | 是 | 优惠券码 |
| `product_ids` | array | 条件必填 | 当 type=1 时有效，这里是勾选的商品 ID 数组 |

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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `type=1`（当前勾选的商品）时，`product_ids` 必填，为商品 ID 数组。
2. `type=2`（所有商品）时，`product_ids` 无需传递（或传空数组）。
3. `platform_id` 为平台 ID，可通过 [电商平台导流-平台-列表](./platform-list.md) 获取。
4. 单个商品更新优惠券请使用 [电商平台导流-更新优惠券](./update-coupon.md)。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/update-mutil-product-coupon-code' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "platform_id": 80,
  "type": 1,
  "coupon_code": "4342432",
  "product_ids": [
    7143,
    7147
  ]
}'
```
