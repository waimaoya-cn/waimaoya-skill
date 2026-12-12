# 电商平台导流-平台-更新商品

> 路径：`POST /api/skill/addons-thirdbuy/update-platform-product`
> 更新平台下的商品关联，支持批量添加商品、批量删除商品。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `platform_id` | int | 是 | 平台 ID |
| `add_product_ids` | array | 是 | 需要添加关联的商品 ID 数组 |
| `del_product_ids` | array | 是 | 需要删除关联的商品 ID 数组（可为空数组） |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `platform_id` 为平台 ID，可通过 [电商平台导流-平台-列表](./platform-list.md) 获取。
2. `add_product_ids` 和 `del_product_ids` 可以同时传，也可以只传其中一个（另一个传空数组）。
3. 添加关联后，可在 [电商平台导流-平台-商品列表](./platform-product-list.md) 中查看，并进一步设置商品跳转链接、国家信息、优惠券。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/update-platform-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "platform_id": 80,
  "add_product_ids": [7143],
  "del_product_ids": [7148]
}'
```
