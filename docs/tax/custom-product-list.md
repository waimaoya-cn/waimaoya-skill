# 系统-自定义税费-商品-列表

> 路径：`GET /api/skill/tax/get-custom-tax-products`
> 此接口用于获取指定自定义税费方案所关联的商品列表

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `tax_custom_id` | int | 是 | 自定义税费方案 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 35,
                "shop_id": 15,
                "tax_custom_id": 21,
                "product_id": 7048,
                "created_at": "2026-06-01 13:17:09",
                "updated_at": "2026-06-01 13:17:09",
                "product": {
                    "id": 7048,
                    "title": "Diamond Lumine复制",
                    "status": 1,
                    "image": {
                        "id": 40994,
                        "product_id": 7048,
                        "src": "/product/15/image/2026/05/23/f400e162bee9a7c1afee3eb83265ff67.png",
                        "width": 1000,
                        "height": 1000,
                        "ratio": "1.00",
                        "alt": "",
                        "position": 1,
                        "created_at": 1779929342,
                        "updated_at": 1779929342
                    }
                }
            }
        ],
        "total": 3,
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
| `message` | string | 执行结果的文字描述 |
| `data.list` | Array[Object] | 关联商品列表 |
| `data.list[].id` | int | 关联记录 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].tax_custom_id` | int | 所属自定义税费方案 ID |
| `data.list[].product_id` | int | 商品 ID |
| `data.list[].product` | Object | 商品基本信息 |
| `data.list[].product.id` | int | 商品 ID |
| `data.list[].product.title` | string | 商品标题 |
| `data.list[].product.status` | int | 商品状态。`1` = 上架，`2` = 下架 |
| `data.list[].product.image` | Object | 商品主图信息 |
| `data.list[].product.image.src` | string | 图片相对路径。完整 URL = `attachment_url` + 此路径，`attachment_url` 从 [得到网站基础URL](../shop-info/site_base_url.md) 获取 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 最后更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页记录数 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `tax_custom_id` 必填
2. `product.image.src` 为图片相对路径，完整图片 URL 需拼接：先通过 [得到网站基础URL](../shop-info/site_base_url.md) 获取 `attachment_url`，再使用 `attachment_url + product.image.src` 得到完整图片地址

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/tax/get-custom-tax-products?tax_custom_id=21' \
--header 'skill-access-token: {your-skill-access-token}'
```
