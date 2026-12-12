# 商品组合购买-更新

> 路径：`POST /api/skill/addons-groupbuy/update`
> 更新指定商品搭配组合购买方案的名称。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 组合方案 ID |
| `title` | string | 是 | 组合方案名称，仅在商家端后台显示，不支持多语言 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 19,
        "shop_id": 15,
        "title": "56465461111",
        "created_at": "2026-07-31 10:20:08",
        "updated_at": "2026-07-31 10:20:29"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 组合方案 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 组合方案名称 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. 更新仅影响组合方案的名称，不影响该组合下已关联的商品。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-groupbuy/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id": 19, "title": "56465461111"}'
```
