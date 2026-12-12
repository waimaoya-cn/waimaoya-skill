# WaiMaoYa-插件-商品组-删除商品

> 路径：`POST /api/skill/addons-prodgroup/unbind-group-product`
> 解除商品组与商品的对应关系，从商品组中移除指定商品。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_id` | int | 是 | 商品组 ID |
| `product_id` | int | 是 | 要移除的商品 ID（单个）。可通过 [商品组-商品列表](./product-list.md) 获取 |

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
1. 该 API 每次移除一个商品（`product_id` 为单个值）。
2. 如需同时添加和删除商品，建议使用 [商品组-添加商品](./add-product.md)，支持一次请求同时操作添加和删除。
3. 操作后可通过 [商品组-商品列表](./product-list.md) 确认商品组的商品列表。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodgroup/unbind-group-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"group_id": 8, "product_id": 7130}'
```
