# 商品说明文件下载-删除商品

> 路径：`POST /api/skill/addons-proddlfile/unbind-group-product`
> 取消某个下载文件与单个商品的关联（一次只能解除一个商品）。如果需要批量解除，请用 [商品说明文件下载-更新商品](./add-and-delete-product.md) 接口。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 下载文件 id，通过 [商品说明文件下载-列表](./list.md) 获取 |
| `product_id` | int | 是 | 要取消关联的商品 id，通过 [商品说明文件下载-商品列表](./product-list.md) 获取 |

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
| `data` | Array | 删除成功时返回空数组 `[]` |

## 注意
1. `id`：下载文件 id，通过 [商品说明文件下载-列表](./list.md) 获取。
2. `product_id`：要取消关联的商品 id，通过 [商品说明文件下载-商品列表](./product-list.md) 获取。
3. 该接口一次只能解除一个商品；批量解除请使用 [商品说明文件下载-更新商品](./add-and-delete-product.md) 的 `del_product_ids` 参数。
4. `id` 或 `product_id` 缺失时返回错误码 `104901003`（collection id empty）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-proddlfile/unbind-group-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 12,
    "product_id": 7149
}'
```
