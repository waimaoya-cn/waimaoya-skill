# 商品收藏-获取顾客收藏商品列表

> 路径：`GET /api/skill/addons-prodfavorite/get-customer-favorite-products`
> 获取指定顾客的收藏商品列表，按收藏夹分组展示。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `customer_id` | int | 是 | 顾客 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "products": {
            "favorites": [
                {
                    "id": 97,
                    "shop_id": 15,
                    "session_id": "110870eb1d82a09cc8e797449c2a4af7",
                    "customer_id": 558,
                    "name": "favorites 123",
                    "created_at": "2026-07-08 15:02:22",
                    "updated_at": "2026-07-08 15:02:22",
                    "products": [
                        {
                            "favorite_id": 97,
                            "product_id": 7077,
                            "info": {
                                "id": 7077,
                                "handle": "cotton-shirt-wholesale-from-china-factory",
                                "title": "Cotton Shirt Wholesale from China Factory",
                                "sub_title": "",
                                "price": "29.99",
                                "compare_at_price": "69.99",
                                "image": {
                                    "id": 41065,
                                    "product_id": 7077,
                                    "src": "/product/15/image/2026/06/16/08391e7f2db8d5fccf83195d3a52a511.jpg",
                                    "width": 1200,
                                    "height": 1600,
                                    "ratio": "0.75",
                                    "alt": "",
                                    "position": 1,
                                    "created_at": 1781612059,
                                    "updated_at": 1781612059
                                },
                                "url": "https://your-domain.com/products/cotton-shirt"
                            }
                        }
                    ]
                }
            ],
            "favorite_count": 1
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
| `data.products.favorites` | array | 收藏夹列表 |
| `data.products.favorites[].id` | int | 收藏夹 ID |
| `data.products.favorites[].name` | string | 收藏夹名称 |
| `data.products.favorites[].customer_id` | int | 顾客 ID |
| `data.products.favorites[].products` | array | 该收藏夹下的商品列表 |
| `data.products.favorites[].products[].product_id` | int | 商品 ID |
| `data.products.favorites[].products[].info` | object | 商品详细信息 |
| `data.products.favorites[].products[].info.id` | int | 商品 ID |
| `data.products.favorites[].products[].info.handle` | string | 商品 URL handle |
| `data.products.favorites[].products[].info.title` | string | 商品标题 |
| `data.products.favorites[].products[].info.price` | string | 当前价格 |
| `data.products.favorites[].products[].info.compare_at_price` | string | 原价（划线价） |
| `data.products.favorites[].products[].info.image` | object | 商品主图（含 `src`、`width`、`height` 等） |
| `data.products.favorites[].products[].info.url` | string | 商品前端访问 URL |
| `data.products.favorite_count` | int | 收藏夹总数 |

## 注意
1. `customer_id` 必填；不传时接口返回 `code=200` 且 `data=[]`（空数组）。
2. 本接口按收藏夹分组返回该顾客的全部收藏商品，不支持分页参数。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodfavorite/get-customer-favorite-products?customer_id=558' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. > ⚠️ 多参数查询用 `--query` 文件（Windows 下 URL 里的 `&` 会被 shell 拆断）。
2. > ⚠️ 注意**双层嵌套**：数据在 `data.products.favorites`（不是 `data.favorites`），总数在 `data.products.favorite_count`。