# 订单-收货地址-获取

> 路径：`GET /api/skill/order/get-shipping-address`
> 此接口用于获取指定订单的收货地址信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_id` | int | 是 | 订单 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shipping_address": {
            "id": 4307,
            "shop_id": 15,
            "order_id": 6416,
            "first_name": "张",
            "last_name": "三",
            "phone": "+358 13133333333",
            "company": "",
            "address_1": "宝安区宝民一路宝通大厦6楼",
            "address_2": "",
            "city": "深圳市",
            "country_code": "CN",
            "province_code": "GD",
            "zip": "518101",
            "created_at": "2026-06-02 14:58:38",
            "updated_at": "2026-06-02 15:38:18"
        },
        "email": "customer@example.com",
        "isCanChangeAddress": true
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.shipping_address` | Object | 收货地址详细信息 |
| `data.email` | string | 收货人邮箱 |
| `data.isCanChangeAddress` | bool | 是否可以修改收货地址 |
| `shipping_address.id` | int | 地址记录 ID |
| `shipping_address.shop_id` | int | 店铺 ID |
| `shipping_address.order_id` | int | 所属订单 ID |
| `shipping_address.first_name` | string | 收货人名字 |
| `shipping_address.last_name` | string | 收货人姓氏 |
| `shipping_address.phone` | string | 收货人电话 |
| `shipping_address.company` | string | 公司名称 |
| `shipping_address.address_1` | string | 地址行 1 |
| `shipping_address.address_2` | string | 地址行 2 |
| `shipping_address.city` | string | 城市 |
| `shipping_address.country_code` | string | 国家简码 |
| `shipping_address.province_code` | string | 省/州简码 |
| `shipping_address.zip` | string | 邮政编码 |
| `shipping_address.created_at` | string | 创建时间 |
| `shipping_address.updated_at` | string | 最后更新时间 |

## 注意
1. `isCanChangeAddress` 表示当前订单是否允许修改收货地址，前端可根据该值控制"修改地址"按钮的显隐
2. `country_code` 和 `province_code` 对应 [得到国家和省列表](../shop-info/country_list.md) 中的国家/省简码

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/order/get-shipping-address?order_id=6416' \
--header 'skill-access-token: {your-skill-access-token}'
```
