# 订单-可发货商品列表

> 路径：`GET /api/skill/order/get-order-fulfill-product-list`
> 此接口用于获取指定订单中可发货的商品列表，用于发货操作前的商品确认。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_number` | string | 否 | 订单编号（`order_number` 和 `order_id` 至少有一个有值） |
| `order_id` | int | 否 | 订单 ID（`order_number` 和 `order_id` 至少有一个有值） |

> **查询优先级**：如果 `order_number` 有值，则优先通过 `order_number` 查询；如果 `order_number` 为空，则通过 `order_id` 查询。两者至少有一个必须有值。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "items": [
            {
                "id": 7801,
                "shop_id": 15,
                "order_id": 6414,
                "product_id": 7041,
                "variant_id": 48946,
                "spu": "",
                "sku": "denim-jacket-1",
                "variant_title": "M / Black",
                "product_title": "Denim Jacket Shirt",
                "image": "/product/15/image/2026/05/23/42faa31c715a3e62900d908b86e4087c.jpg?x-oss-process=image/resize,w_400/quality,q_90",
                "gram": "0.00",
                "base_price": "19.00",
                "curr_price": "19.00",
                "base_row_tax": "0.00",
                "curr_row_tax": "0.00",
                "addition_attr_base_price": "0.00",
                "addition_attr_curr_price": "0.00",
                "addition_attr": "",
                "glasses_custom_base_price": "0.00",
                "glasses_custom_curr_price": "0.00",
                "glasses_customized": "",
                "qty": 1,
                "curr_row_price": "19.00",
                "row_gram": "0.00",
                "base_row_price": "19.00",
                "is_reviewed": 2,
                "over_sold_count": 0,
                "created_at": "2026-06-02 14:09:02",
                "updated_at": "2026-06-02 14:18:29",
                "product_source_id": "",
                "variant_source_id": "",
                "source_type": 0
            },
            {
                "id": 7800,
                "shop_id": 15,
                "order_id": 6414,
                "product_id": 7047,
                "variant_id": 48962,
                "spu": "",
                "sku": "diamond-signet-ring-gold-rings-jewelry-0",
                "variant_title": "",
                "product_title": "Diamond signet ring, Gold rings jewelry复制",
                "image": "/product/15/image/2026/05/23/7f8a8ba65ddfb20c68fe55276d5e548c.jpg?x-oss-process=image/resize,w_400/quality,q_90",
                "gram": "0.00",
                "base_price": "79.00",
                "curr_price": "79.00",
                "base_row_tax": "0.00",
                "curr_row_tax": "0.00",
                "addition_attr_base_price": "0.00",
                "addition_attr_curr_price": "0.00",
                "addition_attr": "",
                "glasses_custom_base_price": "0.00",
                "glasses_custom_curr_price": "0.00",
                "glasses_customized": "",
                "qty": 1,
                "curr_row_price": "79.00",
                "row_gram": "0.00",
                "base_row_price": "79.00",
                "is_reviewed": 2,
                "over_sold_count": 0,
                "created_at": "2026-06-02 14:09:02",
                "updated_at": "2026-06-02 14:18:29",
                "product_source_id": "",
                "variant_source_id": "",
                "source_type": 0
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
| `message` | String | 执行结果的文字描述 |
| `data.items` | Array[Object] | 可发货的商品列表 |
| `~.id` | int | 订单商品记录 ID |
| `~.order_id` | int | 所属订单 ID |
| `~.product_id` | int | 商品 ID |
| `~.variant_id` | int | 规格变体 ID |
| `~.spu` | string | 商品 SPU |
| `~.sku` | string | 规格 SKU |
| `~.variant_title` | string | 规格变体名称 |
| `~.product_title` | string | 商品标题 |
| `~.image` | string | 商品图片。可能是相对路径或完整 URL。相对路径需拼接 `attachment_url`（从 [得到网站基础URL](../shop-info/site_base_url.md) 获取） |
| `~.gram` | number | 单品重量（克） |
| `~.base_price` | number | 单品单价（基础货币） |
| `~.curr_price` | number | 单品单价（当前货币） |
| `~.qty` | int | 购买数量 |
| `~.curr_row_price` | number | 行总金额（当前货币） |
| `~.base_row_price` | number | 行总金额（基础货币） |
| `~.base_row_tax` | number | 行税费（基础货币） |
| `~.curr_row_tax` | number | 行税费（当前货币） |
| `~.is_reviewed` | int | 是否已评价。`1` = 已评价，`2` = 未评价 |
| `~.over_sold_count` | int | 超卖个数 |
| `~.source_type` | int | 商品来源类型。`0` = 自建，`1` = 1688 |
| `~.product_source_id` | string | 商品来源 ID |
| `~.variant_source_id` | string | 规格来源 ID |

## 注意
1. 此接口通常用于发货前获取可选择的商品，与创建发货 API [订单-包裹-发货](./fulfill-dispatch.md) 配合使用
2. `order_number` 和 `order_id` 至少传递一个，`order_number` 优先

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/order/get-order-fulfill-product-list?order_number=ORDER_NUMBER_FROM_API' \
--header 'skill-access-token: {your-skill-access-token}'
```
