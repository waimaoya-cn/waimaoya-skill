# 限时促销-详细

> 路径：`GET /api/skill/addons-seckill/info`
> 根据活动 ID 获取单个限时促销活动的完整详情（含活动配置、商品列表、变体促销信息）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 限时促销活动 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "seckill": {
      "id": 57,
      "shop_id": 15,
      "name": "1111",
      "status": 2,
      "begin_at": "2024-05-23 11:14:23",
      "end_at": "2026-05-16 09:26:59",
      "is_long_time": 2,
      "seckill_type": 1,
      "product_type": 2,
      "product_value": [403],
      "product_sort": 1,
      "banner_image": "https://niches.minimog.co/cdn/shop/files/1_170581bd-e53b-49ba-9e94-296528342965.jpg?v=1623056097&width=2000",
      "banner_image_show_type": 2,
      "banner_text_status": 1,
      "banner_text_title": {
        "name": "FLASH SALE",
        "lang_params": {
          "cn": "FLASH SALE（中文）"
        }
      },
      "banner_text_color_type": 2,
      "banner_text_color_value": {
        "timeType": 2,
        "text_color": "#ffffff",
        "countdown_background_color": "#ffffff",
        "countdown_text_color": "#FF5151",
        "underpainting_color1": "#FA4F6C",
        "underpainting_color2": "#F89A56"
      },
      "sale_bar_status": 1,
      "sale_bar_show_type": 1,
      "sale_bar_color_value": {
        "color_type": 1,
        "sale_bar_background": "#F5F5F5",
        "sale_bar_color_1": "#F89A56",
        "sale_bar_color_2": "#FA4F6C",
        "sale_bar_text_color": "#212B36",
        "left_top_tag_background1": "#FA4F6C",
        "left_top_tag_background2": "#F67057",
        "left_top_tag_color": "#ffffff"
      },
      "product_detail_color_type": 2,
      "product_detail_color_value": {
        "timeType": 1,
        "text_color": "rgba(242, 15, 15, 1)",
        "underpainting_color1": "rgba(234, 239, 230, 1)",
        "underpainting_color2": "rgba(17, 241, 110, 1)",
        "countdown_background_color": "rgba(239, 62, 17, 1)",
        "countdown_text_color": "rgba(255, 255, 255, 1)"
      },
      "product_detail_title": {
        "name": "FLASH SALE",
        "lang_params": {
          "cn": "FLASH SALE 中文"
        }
      },
      "product_detail_sale_bar_status": 1,
      "product_detail_sale_bar_show_type": 1,
      "product_detail_sale_bar_color_value": {
        "color_type": 2,
        "sale_bar_background": "rgba(198, 16, 28, 1)",
        "sale_bar_color_1": "rgba(230, 209, 52, 1)",
        "sale_bar_color_2": "rgba(122, 24, 235, 1)"
      },
      "created_at": "2024-05-23 11:19:50",
      "updated_at": "2026-08-03 12:21:29"
    },
    "products": [
      {
        "product_id": 7056,
        "seckill_id": 57,
        "variants": [
          {
            "id": 2718,
            "shop_id": 15,
            "seckill_id": 57,
            "product_id": 7056,
            "variant_id": 48974,
            "discount_value": "33.00",
            "price": "19.99",
            "compare_at_price": "29.99",
            "special_price": "20.09",
            "default_sale_count": 2,
            "stock_type": 1,
            "stock_qty_count": 0,
            "created_at": 1785730890,
            "updated_at": 1785730890,
            "variant": {
              "id": 48974,
              "shop_id": 15,
              "product_id": 7056,
              "title": "",
              "price": "19.99",
              "compare_at_price": "29.99",
              "sku": "child-dress-002",
              "qty": 999,
              "weight": "0.50",
              "weight_unit": "kg",
              "sale_count": 0
            }
          }
        ],
        "product": {
          "id": 7056,
          "title": "child dress in summer",
          "image": {
            "id": 41007,
            "product_id": 7056,
            "src": "/product/15/image/2026/06/13/9336172f89e15cfa440fa744e6ecacec.webp",
            "width": 0,
            "height": 0,
            "ratio": "0.00",
            "alt": "child dress in summer",
            "position": 1
          }
        }
      }
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 活动详情 |
| `data.seckill` | object | 活动配置信息（字段与 [限时促销-列表](./list.md) 的 list 元素一致） |
| `data.seckill.id` | int | 活动 ID |
| `data.products` | array | 活动商品数组 |
| `data.products[].product_id` | int | 商品 ID |
| `data.products[].seckill_id` | int | 限时促销活动 ID |
| `data.products[].variants` | array | 商品的变体促销信息数组 |
| `data.products[].variants[].id` | int | 促销变体记录 ID |
| `data.products[].variants[].variant_id` | int | 变体 ID |
| `data.products[].variants[].discount_value` | string | 折扣值（含义取决于 seckill_type，详见 [限时促销-字段说明](./field.md)） |
| `data.products[].variants[].price` | string | 商品原价 |
| `data.products[].variants[].compare_at_price` | string | 划线价格 |
| `data.products[].variants[].special_price` | string | 促销价格 |
| `data.products[].variants[].default_sale_count` | int | 默认销量 |
| `data.products[].variants[].stock_type` | int | 库存类型：1同商品库存，2自定义库存 |
| `data.products[].variants[].stock_qty_count` | int | 自定义库存数量 |
| `data.products[].variants[].created_at` | int | 创建时间（时间戳） |
| `data.products[].variants[].updated_at` | int | 更新时间（时间戳） |
| `data.products[].variants[].variant` | object | 变体信息（title/sku/qty/weight 等） |
| `data.products[].product` | object | 商品信息（id/title/image） |
| `message` | string | 提示信息 |

## 注意

1. `id` 必须为已存在的活动 ID，可通过 [限时促销-列表](./list.md) 获取。
2. 详细接口返回的数据结构可作为 [限时促销-保存](./save.md) 请求体的参考（含 product_variants 数据）。
3. 商品没有划线价格（compare_at_price）时无法参与限时促销。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-seckill/info?id=57' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
