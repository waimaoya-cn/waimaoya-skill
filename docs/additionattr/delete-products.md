# 商品自定义属性-删除商品

> 路径：`POST /api/skill/addons-additionattr/unbind-group-product`
> 删除「商品自定义属性」插件的自定义属性组绑定的单个商品。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_id` | int | 是 | 自定义属性组 id，从：[商品自定义属性-下拉条列表](./select-list.md) 或者 [商品自定义属性-列表](./list.md) 获取 id |
| `product_id` | int | 是 | 删除的商品 id，需要从 API：[商品自定义属性-商品列表](./products.md)，得到商品 id |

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
| `data` | array | 删除成功时返回空数组 `[]` |

## 注意

1. `group_id`：自定义属性组 id，从：[商品自定义属性-下拉条列表](./select-list.md) 或者 [商品自定义属性-列表](./list.md) 获取 id。
2. `product_id`：删除的商品 id，需要从 API：[商品自定义属性-商品列表](./products.md)，得到商品 id。
3. 该接口一次只能删除一个商品，如需批量删除，请使用 [商品自定义属性-更新商品](./add-and-delete-products.md) 接口的 `del_product_ids` 参数。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-additionattr/unbind-group-product' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"group_id":76,"product_id":7139}'
```
