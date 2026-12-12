# WaiMaoYa-插件-商品组-商品列表

> 路径：`GET /api/skill/addons-prodgroup/get-group-product-list`
> 获取指定商品组下已关联的商品列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_id` | int | 是 | 商品组 ID |
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页大小，默认 `20` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 25,
                "shop_id": 15,
                "product_id": 7139,
                "title": {
                    "name": "67",
                    "lang_params": []
                },
                "product": {
                    "id": 7139,
                    "title": "多规格-空图片测试-1785254131732",
                    "status": 1,
                    "image": {
                        "id": 41459,
                        "product_id": 7139,
                        "src": "https://sc04.alicdn.com/kf/H2c88b4b0abdf49719cd04e5c69250218a.png",
                        "width": 0,
                        "height": 0,
                        "ratio": "0.00",
                        "alt": "",
                        "position": 1,
                        "created_at": 1785250952,
                        "updated_at": 1785250952
                    }
                }
            }
        ],
        "total": 5,
        "pageSize": 20,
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
| `data.list` | Array | 商品列表 |
| `data.list[].id` | int | 关联记录 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].product_id` | int | 商品 ID |
| `data.list[].title` | Object | 该商品在商品组中的自定义简短标题，支持多语言格式。`name` 为默认值，`lang_params` 为各语言翻译。若为空 `[]` 表示未设置 |
| `data.list[].product` | Object | 关联的商品信息 |
| `data.list[].product.id` | int | 商品 ID |
| `data.list[].product.title` | String | 商品名称 |
| `data.list[].product.status` | int | 商品状态。`1` 上架，`2` 下架 |
| `data.list[].product.image` | Object | 商品主图信息 |
| `data.list[].product.image.id` | int | 图片 ID |
| `data.list[].product.image.src` | String | 图片路径。完整路径可能为相对路径或完整 URL |
| `data.list[].product.image.alt` | String | 图片 alt 文本 |
| `data.list[].product.image.position` | int | 图片排序位置 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页大小 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `product.image.src` 可能为完整 URL（如 `https://sc04.alicdn.com/...`）或相对路径（如 `/product/15/image/...`）。相对路径需拼接 `base_image_url` 使用。如果路径以 `http` 开头则已经是完整 URL，无需拼接。`base_image_url` 通过 [获取店铺基本信息](../shop-info/init.md) 获取。
2. `title` 用于前台商城商品详情页展示商品组内各商品的简短标题。若为 `[]` 表示未设置自定义标题。
3. 可通过 [商品组-自定义商品选项名称](./custom-title.md) 设置商品在商品组中的自定义标题。
4. 向商品组添加商品使用 [商品组-添加商品](./add-product.md)，删除商品使用 [商品组-删除商品](./delete-product.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodgroup/get-group-product-list?group_id=8&pageNum=1&pageSize=20' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
