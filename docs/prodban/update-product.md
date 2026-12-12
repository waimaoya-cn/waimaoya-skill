# 商品禁售-更新商品

> 路径：`POST /api/skill/addons-prodban/update-prodban-products`
> 批量添加/移除禁售方案关联的商品。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `prodban_id` | int | 是 | 禁售方案 ID，如 `15` |
| `add_product_ids` | array[int] | 否 | 需要添加到方案的商品 ID 数组，如 `[7148, 7147, 7146]`；不需要添加时传空数组 `[]` |
| `del_product_ids` | array[int] | 否 | 需要从方案移除的商品 ID 数组；不需要移除时传空数组 `[]` |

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
| `code` | int | 返回码，200 表示成功 |
| `message` | string | 返回信息 |
| `data` | array | 返回数据，成功时为空数组 |

## 注意

- 接口地址中的 `update-prodban-products` 为实际接口路径；骨架文件名为 `waimaoya-skill-api-addons-prodban-update-product.md`，文档标题与接口对应关系以此文档为准
- 该接口为增量更新：add_product_ids 添加商品、del_product_ids 移除商品，不会影响方案中其他已关联的商品
- add_product_ids 与 del_product_ids 中的商品 ID 必须真实存在，存在不存在的 ID 时接口返回错误（`prodban update products fail`）
- 商品 ID 可从「商品列表」接口返回的 product_id 获取
- 只有方案关联了商品后，前台订单结账页才能通过订单商品匹配到该方案并执行禁售逻辑

## 请求示例

```bash
curl --location --request POST 'https://your-domain.com/apimanager666/api/skill/addons-prodban/update-prodban-products' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "prodban_id": "15",
  "add_product_ids": [7148, 7147, 7146],
  "del_product_ids": []
}'
```
