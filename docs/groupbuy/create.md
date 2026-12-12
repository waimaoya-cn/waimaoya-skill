# 商品组合购买-创建

> 路径：`POST /api/skill/addons-groupbuy/create`
> 创建一个新的商品搭配组合购买方案。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title` | string | 是 | 组合方案名称，仅在商家端后台显示，不支持多语言 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "title": "搭配方案A",
        "created_at": "2026-08-08 13:17:30",
        "updated_at": "2026-08-08 13:17:30",
        "id": 21
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 新创建的组合方案 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 组合方案名称 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. 创建后返回的 `id` 可用于后续添加商品到该组合。
2. 通过 [商品组合购买-更新商品](./add-and-delete-product.md) 向组合中添加商品。
3. 组合方案一般不超过 5 个商品，最好维持在 4 个以内。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-groupbuy/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"title": "搭配方案A"}'
```
