# 商品组合购买-删除商品

> 路径：`POST /api/skill/addons-groupbuy/unbind-group-product`
> 解除商品搭配组合购买与商品的关联关系，从组合中移除指定商品。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_id` | int | 是 | 组合方案 ID |
| `product_id` | int | 是 | 要移除的商品 ID（单个）。通过 [商品组合购买-商品列表](./product-list.md) 获取 |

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
1. 该 API 每次移除一个商品（`product_id` 为单个值）。
2. `group_id` 为组合方案 ID（int）。
3. 如需同时添加和删除商品，建议使用 [商品组合购买-更新商品](./add-and-delete-product.md)，支持一次请求同时操作。
4. 操作后可通过 [商品组合购买-商品列表](./product-list.md) 确认组合的商品列表。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-groupbuy/unbind-group-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"group_id": 19, "product_id": 7141}'
```
