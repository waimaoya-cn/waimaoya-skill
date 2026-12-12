# 系统-自定义税费-商品-更新

> 路径：`POST /api/skill/tax/update-custom-tax-products`
> 此接口用于批量添加或移除自定义税费方案关联的商品

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `tax_custom_id` | int | 是 | 自定义税费方案 ID |
| `add_product_ids` | Array[int] | 否 | 要新增关联的商品 ID 数组。不需要新增时传空数组 `[]` |
| `del_product_ids` | Array[int] | 否 | 要移除关联的商品 ID 数组。不需要移除时传空数组 `[]` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "repeatCount": 3
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.repeatCount` | int | 重复关联的商品数量。即添加的商品中，有几个原本已关联到其他自定义税费方案，被移除后重新关联到本方案 |

## 注意
1. `tax_custom_id` 必填
2. `add_product_ids` 和 `del_product_ids` 均为数组，支持批量操作；不需要时传空数组 `[]`
3. 可同时新增和删除商品，例如从方案中移除某些商品的同时加入新商品

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/tax/update-custom-tax-products' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "tax_custom_id": 21,
    "add_product_ids": [7038, 7037],
    "del_product_ids": [7046, 7042]
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 一个商品只能属于一个自定义方案。如果要添加到本方案的商品已关联其他方案，系统会自动从旧方案移除后加入本方案。