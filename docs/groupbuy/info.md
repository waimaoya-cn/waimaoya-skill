# 商品组合购买-详情

> 路径：`GET /api/skill/addons-groupbuy/info`
> 获取指定商品搭配组合购买方案的详细信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 组合方案 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 5,
        "shop_id": 15,
        "title": "yyy",
        "created_at": "2024-09-04 11:43:18",
        "updated_at": "2024-09-04 11:43:18"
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
| `data.title` | string | 组合方案名称，仅在商家端后台显示 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. 查看该组合方案下已关联的商品列表使用 [商品组合购买-商品列表](./product-list.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-groupbuy/info?id=5' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
