# 订单-创建

> 路径：`POST /api/skill/order/create-order`
> 此接口用于在后台手动创建一个新订单。

## 请求参数

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order.first_name` | string | 是 | 收货人名字 |
| `order.last_name` | string | 是 | 收货人姓氏 |
| `order.phone` | string | 是 | 收货人电话 |
| `order.email` | string | 是 | 收货人邮箱 |
| `order.country_code` | string | 是 | 国家简码，从 [得到国家和省列表](../shop-info/country_list.md)  获取 |
| `order.province_code` | string | 是 | 省/州简码 |
| `order.city` | string | 是 | 城市 |
| `order.address_1` | string | 是 | 详细地址行 1 |
| `order.address_2` | string | 是 | 详细地址行 2 |
| `order.zip` | string | 是 | 邮政编码 |
| `order.items` | Array[Object] | 是 | 订单商品列表 |
| `order.discount_amount` | number | 否 | 折扣金额 |
| `order.shipping_method_name` | string | 否 | 货运方式名称 |
| `order.shipping_amount` | number | 否 | 运费金额 |
| `order.tags` | Array[string] | 否 | 订单标签，可传入多个 |
| `order.note` | string | 否 | 订单备注 |
| `order.items[].product_id` | int | 是 | 商品 ID |
| `order.items[].variant_id` | int | 是 | 规格变体 ID |
| `order.items[].qty` | int | 是 | 购买数量 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "order_id": 6422,
        "order_number": "ORDER_NUMBER_FROM_API"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.order_id` | int | 新创建的订单 ID |
| `data.order_number` | string | 新创建的订单编号 |

## 注意
1. `items` 中 `qty` 为 int 类型
2. 折扣金额 `discount_amount` 为非必填项，不传则无折扣
3. `tags` 为订单标签数组，可传入多个标签值
4. `shipping_method_name` 和 `shipping_amount` 为非必填项，用于指定货运方式和运费
5. 创建成功后通过 `order_id` 或 `order_number` 可调用 [订单-详细](./info.md) 查看完整订单信息

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/order/create-order' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "order": {
        "first_name": "张",
        "last_name": "三",
        "phone": "+358 13133333333",
        "address_1": "宝安区宝民一路宝通大厦6楼",
        "address_2": "",
        "city": "深圳市",
        "country_code": "CN",
        "province_code": "GD",
        "email": "customer@example.com",
        "zip": "518101",
        "items": [
            {
                "product_id": 7040,
                "variant_id": 48944,
                "qty": 1
            },
            {
                "product_id": 7034,
                "variant_id": 48930,
                "qty": 2
            }
        ],
        "discount_amount": 11,
        "shipping_method_name": "Shipping",
        "shipping_amount": 33,
        "tags": [
            "china",
            "age"
        ],
        "note": "order remark"
    }
}'
```
