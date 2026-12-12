# 电商平台导流-更新优惠券

> 路径：`POST /api/skill/addons-thirdbuy/update-product-coupon-code`
> 更新单个平台商品记录的优惠券码。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 平台商品记录 ID（[电商平台导流-平台-商品列表](./platform-product-list.md) 返回的 list[].id） |
| `coupon_code` | string | 是 | 优惠券码 |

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
1. `id` 为平台商品记录 ID（不是商品 ID），可通过 [电商平台导流-平台-商品列表](./platform-product-list.md) 获取。
2. 如需批量更新多个商品的优惠券，请使用 [电商平台导流-批量更新优惠券](./update-coupon-mutil.md)。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/update-product-coupon-code' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 266,
  "coupon_code": "321321312312"
}'
```
