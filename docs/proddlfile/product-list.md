# 商品说明文件下载-商品列表

> 路径：`GET /api/skill/addons-proddlfile/get-group-product-list`
> 查看某个下载文件关联了哪些商品。传入下载文件 id，返回它对应的商品列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 下载文件 id，通过 [商品说明文件下载-列表](./list.md) 获取 |
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 50 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 30,
                "shop_id": 15,
                "product_id": 7148,
                "product": {
                    "id": 7148,
                    "title": "Oktoberfest Carnival Party Nightclub Sexy TV & Movie Princess Dresses Halloween Costumes for Adult Women",
                    "status": 1,
                    "image": {
                        "id": 41503,
                        "product_id": 7148,
                        "src": "/product/15/image/2026/07/29/4c6a530670825dc34d795df51b1b39b3.png",
                        "width": 0,
                        "height": 0,
                        "ratio": "0.00",
                        "alt": "",
                        "position": 1,
                        "created_at": 1785303204,
                        "updated_at": 1785303204
                    }
                }
            },
            {
                "id": 29,
                "shop_id": 15,
                "product_id": 4197,
                "product": {
                    "id": 4197,
                    "title": "Dance dress",
                    "status": 1,
                    "image": {
                        "id": 27841,
                        "product_id": 4197,
                        "src": "/common/15/image/2025/10/12/9b8869fd8705d52facb154f8eaf3731a.png",
                        "width": 960,
                        "height": 1088,
                        "ratio": "0.88",
                        "alt": "",
                        "position": 1,
                        "created_at": 1760245156,
                        "updated_at": 1760671633
                    }
                }
            }
        ],
        "total": 2,
        "pageSize": 50,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.list` | Array | 关联的商品列表 |
| `data.list[].id` | int | 关联关系 id |
| `data.list[].shop_id` | int | 店铺 id |
| `data.list[].product_id` | int | 商品 id |
| `data.list[].product` | Object | 商品信息 |
| `data.list[].product.id` | int | 商品 id |
| `data.list[].product.title` | String | 商品标题 |
| `data.list[].product.status` | int | 商品状态，`1` 正常 |
| `data.list[].product.image` | Object | 商品主图信息 |
| `data.list[].product.image.id` | int | 图片 id |
| `data.list[].product.image.product_id` | int | 图片所属商品 id |
| `data.list[].product.image.src` | String | 图片地址（相对路径或完整 URL） |
| `data.list[].product.image.width` | int | 图片宽度 |
| `data.list[].product.image.height` | int | 图片高度 |
| `data.list[].product.image.ratio` | String | 图片宽高比 |
| `data.list[].product.image.alt` | String | 图片 alt 文字 |
| `data.list[].product.image.position` | int | 图片位置 |
| `data.list[].product.image.created_at` | int | 创建时间（时间戳） |
| `data.list[].product.image.updated_at` | int | 更新时间（时间戳） |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `id`：下载文件 id，通过 [商品说明文件下载-列表](./list.md) 获取。
2. 这里返回的商品 id（`data.list[].product_id`），可以用在：
   - [商品说明文件下载-更新商品](./add-and-delete-product.md) 的 `del_product_ids` 参数（要删除哪些商品关联）
   - [商品说明文件下载-删除商品](./delete-product.md) 的 `product_id` 参数

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-proddlfile/get-group-product-list?pageNum=1&pageSize=50&id=12' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
