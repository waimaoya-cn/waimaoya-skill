# 商品说明文件下载-更新商品

> 路径：`POST /api/skill/addons-proddlfile/update-group-product`
> 调整某个下载文件关联的商品：可以增加商品（让更多商品显示这个下载文件），也可以删除商品（取消某些商品的关联）。增加和删除可以同时进行。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 下载文件 id，通过 [商品说明文件下载-列表](./list.md) 获取 |
| `add_product_ids` | Array | 否 | 要增加关联的商品 id 数组，商品 id 通过 [商品-列表](../products/api/product-list.md) 获取 |
| `del_product_ids` | Array | 否 | 要取消关联的商品 id 数组，商品 id 通过 [商品说明文件下载-商品列表](./product-list.md) 获取 |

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
| `data` | Array | 更新成功时返回空数组 `[]` |

## 注意
1. `id`：下载文件 id，通过 [商品说明文件下载-列表](./list.md) 获取。
2. `add_product_ids`：要增加关联的商品 id 数组，商品 id 通过 [商品-列表](../products/api/product-list.md) 获取。
3. `del_product_ids`：要取消关联的商品 id 数组，商品 id 通过 [商品说明文件下载-商品列表](./product-list.md) 获取。
4. 增加和删除可以同时进行，也可以只传其中一个参数（比如只想增加就只传 `add_product_ids`）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-proddlfile/update-group-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 12,
    "add_product_ids": [
        7148,
        7149,
        7143
    ],
    "del_product_ids": [
        7147
    ]
}'
```
