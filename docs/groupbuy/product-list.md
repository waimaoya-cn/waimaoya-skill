# 商品组合购买-商品列表

> 路径：`GET /api/skill/addons-groupbuy/get-group-product-list`
> 获取指定组合购买方案下已关联的商品列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_id` | int | 是 | 组合方案 ID |
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页大小，默认 `20` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 51,
                "shop_id": 15,
                "product_id": 7143,
                "product": {
                    "id": 7143,
                    "title": "2026 New Style Halloween Cosplay Justice League Wonder Woman Style Polyester Dress Costume-Greek Goddess Role Play Outfit",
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
| `data.list` | array[object] | 商品列表 |
| `data.list[].id` | int | 关联记录 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].product_id` | int | 商品 ID |
| `data.list[].product` | object | 关联的商品信息 |
| `data.list[].product.id` | int | 商品 ID |
| `data.list[].product.title` | string | 商品名称 |
| `data.list[].product.status` | int | 商品上下架状态。`1` 上架，`2` 下架 |
| `data.list[].product.image` | object | 商品主图信息 |
| `data.list[].product.image.src` | string | 图片路径。如果以 `http` 开头则为完整 URL；否则需拼接 `base_image_url`。`base_image_url` 通过 [获取店铺基本信息](../shop-info/init.md) 获取 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页大小 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `product.image.src` 可能为完整 URL（如 `https://sc04.alicdn.com/...`）或相对路径（如 `/product/15/image/...`）。相对路径需拼接 `base_image_url` 使用。如果路径以 `http` 开头则已经是完整 URL，无需拼接。`base_image_url` 通过 [获取店铺基本信息](../shop-info/init.md) 获取。
2. 组合方案一般不超过 5 个商品，最好维持在 4 个以内。
3. 向组合添加商品使用 [商品组合购买-更新商品](./add-and-delete-product.md)。
4. `group_id` 必填（缺失返回 `code=107602003`）；`pageNum`、`pageSize` 选填，默认 `pageNum=1`、`pageSize=20`。
5. 返回结果中的 `data.list[].id` 为商品与组合的关联记录 ID，`data.list[].product_id` 才是商品 ID。示例数据仅供参考，实际返回以调用时数据为准。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-groupbuy/get-group-product-list?group_id=19&pageNum=1&pageSize=10' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
