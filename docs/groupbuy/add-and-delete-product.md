# 商品组合购买-更新商品

> 路径：`POST /api/skill/addons-groupbuy/update-group-product`
> 更新组合购买方案下的商品关系，支持同时添加和删除商品。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_id` | int | 是 | 组合方案 ID |
| `add_product_ids` | array[int] | 否 | 要添加的商品 ID 列表。`product_id` 可通过 [商品-列表](../products/api/product-list.md) 搜索获取 |
| `del_product_ids` | array[int] | 否 | 要删除的商品 ID 列表。`product_id` 可通过 [商品组合购买-商品列表](./product-list.md) 获取 |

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
| `message` | string | 执行结果的文字描述 |
| `data` | array | 空数组 |

## 注意
1. 该 API 支持在一次请求中同时添加和删除商品，`add_product_ids` 和 `del_product_ids` 可同时传入。
2. `group_id` 为组合方案 ID（int），通过 [商品组合购买-列表](./list.md) 获取。
3. `add_product_ids` 中的商品 ID 通过 [商品-列表](../products/api/product-list.md) 搜索获取。
4. `del_product_ids` 中的商品 ID 通过 [商品组合购买-商品列表](./product-list.md) 返回值中的 `product_id` 字段获取。
5. 单独解除商品与组合的关系，可使用 [商品组合购买-删除商品](./delete-product.md)。
6. 组合内商品一般不超过 5 个，建议维持在 4 个以内。
7. **一个商品只能属于一个组合方案**：添加已属于其他组合的商品时，会从原组合移入当前组合。
8. `add_product_ids` 与 `del_product_ids` 中的商品 ID 必须真实存在，存在不存在的 ID 时接口返回错误（`groupby update products fail`）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-groupbuy/update-group-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"group_id": 19, "add_product_ids": [7141], "del_product_ids": [7143]}'
```

## 补充说明（实测/建议）
1. 组合内商品一般不超过 5 个，建议维持在 4 个以内。
2. - ⚠️ **一个商品只能属于一个组合**：把商品添加到新组合时，会自动从原组合移出（实测确认）。
3. - 组合内商品建议 ≤4-5 个（官方建议 4 个以内），否则前台详情页篇幅过大。