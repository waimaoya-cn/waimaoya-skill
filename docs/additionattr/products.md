# 商品自定义属性-商品列表

> 路径：`GET /api/skill/addons-additionattr/get-group-product-list`
> 获取「商品自定义属性」插件的自定义属性组绑定的商品列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_id` | int | 是 | 自定义属性组 id，从 [商品自定义属性-下拉条列表](./select-list.md) 或者 [商品自定义属性-列表](./list.md) 获取 id |
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 118,
                "shop_id": 15,
                "product_id": 7141,
                "product": {
                    "id": 7141,
                    "title": "多规格-新主图-1785255555549",
                    "status": 1,
                    "image": {
                        "id": 41473,
                        "product_id": 7141,
                        "src": "/product/15/image/2026/07/29/f739bb0e11910145322683a13dc5ad9a.webp",
                        "width": 0,
                        "height": 0,
                        "ratio": "0.00",
                        "alt": "",
                        "position": 1,
                        "created_at": 1785255557,
                        "updated_at": 1785255557
                    }
                }
            },
            {
                "id": 117,
                "shop_id": 15,
                "product_id": 7142,
                "product": {
                    "id": 7142,
                    "title": "单规格-无images-1785254749700",
                    "status": 1,
                    "image": {
                        "id": 41472,
                        "product_id": 7142,
                        "src": "https://sc04.alicdn.com/kf/Hcb2e4aaaf0854f88b3fab71430154907U.jpg",
                        "width": 0,
                        "height": 0,
                        "ratio": "0.00",
                        "alt": "",
                        "position": 1,
                        "created_at": 1785254431,
                        "updated_at": 1785254431
                    }
                }
            },
            {
                "id": 116,
                "shop_id": 15,
                "product_id": 7143,
                "product": {
                    "id": 7143,
                    "title": "2026 New Style Halloween Cosplay Justice League Wonder Woman Style Polyester Dress Costume-Greek Goddess Role Play Outfit复制",
                    "status": 1,
                    "image": {
                        "id": 41475,
                        "product_id": 7143,
                        "src": "https://sc04.alicdn.com/kf/H7dd045a9a56e4ec9ad0cfa2137b7aa0e5.jpg",
                        "width": 0,
                        "height": 0,
                        "ratio": "0.00",
                        "alt": "",
                        "position": 1,
                        "created_at": 1785255811,
                        "updated_at": 1785255811
                    }
                }
            }
        ],
        "total": 3,
        "pageSize": 10,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | array | 绑定商品列表 |
| `data.list[].id` | int | 绑定关系 id |
| `data.list[].shop_id` | int | 店铺 id |
| `data.list[].product_id` | int | 商品 id |
| `data.list[].product` | object | 商品信息 |
| `data.list[].product.id` | int | 商品 id |
| `data.list[].product.title` | string | 商品标题 |
| `data.list[].product.status` | int | 商品状态，`1` 正常 |
| `data.list[].product.image` | object | 商品主图信息 |
| `data.list[].product.image.id` | int | 图片 id |
| `data.list[].product.image.product_id` | int | 图片所属商品 id |
| `data.list[].product.image.src` | string | 图片地址（相对路径或完整 URL） |
| `data.list[].product.image.width` | int | 图片宽度 |
| `data.list[].product.image.height` | int | 图片高度 |
| `data.list[].product.image.ratio` | string | 图片宽高比 |
| `data.list[].product.image.alt` | string | 图片 alt 文字 |
| `data.list[].product.image.position` | int | 图片位置 |
| `data.list[].product.image.created_at` | int | 创建时间（时间戳） |
| `data.list[].product.image.updated_at` | int | 更新时间（时间戳） |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |

## 注意

1. 返回的商品 id，可以用于 [商品自定义属性-更新商品](./add-and-delete-products.md) 的 `del_product_ids`、[商品自定义属性-删除商品](./delete-products.md) 的 `product_id` 参数。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-additionattr/get-group-product-list?group_id=76&pageNum=1&pageSize=10' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
