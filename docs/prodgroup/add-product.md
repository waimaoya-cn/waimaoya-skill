# WaiMaoYa-插件-商品组-更新商品

> 路径：`POST /api/skill/addons-prodgroup/update-group-product`
> 更新商品组下的商品关系，支持同时添加和删除商品。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_id` | int | 是 | 商品组 ID |
| `add_product_ids` | Array(int) | 否 | 要添加的商品 ID 列表。`product_id` 可通过 [商品-列表](../products/api/product-list.md) 搜索获取 |
| `del_product_ids` | Array(int) | 否 | 要删除的商品 ID 列表。`product_id` 可通过 [商品组-商品列表](./product-list.md) 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 空数组 |

## 注意
1. **商品组与商品的关系**：商品组和商品是一对多的关系，一个商品组可以添加多个商品，但一个商品只能出现在一个商品组中。如果商品 A 已存在于商品组 X，通过本 API 将商品 A 添加到商品组 Y 时，商品 A 与商品组 X 的关联关系将被自动删除。
2. 该 API 支持在一次请求中同时添加和删除商品，`add_product_ids` 和 `del_product_ids` 可同时传入。
3. `add_product_ids` 中的商品 ID 通过 [商品-列表](../products/api/product-list.md) 搜索获取；`del_product_ids` 中的商品 ID 通过 [商品组-商品列表](./product-list.md) 返回值中的 `product_id` 字段获取。
4. 添加商品后，该商品默认没有自定义简短标题，可通过 [商品组-自定义商品选项名称](./custom-title.md) 设置。
5. 单独解除商品与商品组的关系，也可使用 [商品组-删除商品](./delete-product.md)。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodgroup/update-group-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"group_id": 8, "add_product_ids": [7130], "del_product_ids": [7139]}'
```
