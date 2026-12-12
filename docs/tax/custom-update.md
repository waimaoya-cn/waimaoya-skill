# 系统-自定义税费-更新

> 路径：`POST /api/skill/tax/update-custom-tax`
> 此接口用于修改自定义税费方案的名称

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 自定义税费方案 ID |
| `title` | string | 是 | 新的方案名称 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 23,
        "shop_id": 15,
        "title": "terry custom tax2",
        "product_count": 0,
        "country_state_count": 0,
        "created_at": "2026-06-01 13:56:01",
        "updated_at": "2026-06-01 13:57:37"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Object | 更新后的方案信息 |
| `data.id` | int | 自定义税费方案 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 方案名称 |
| `data.product_count` | int | 关联的商品数量 |
| `data.country_state_count` | int | 已配置的国家/州数量 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 最后更新时间 |

## 注意
1. `id` 和 `title` 均为必填
2. 此接口仅修改方案名称，不涉及税率配置

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/tax/update-custom-tax' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 23,
    "title": "terry custom tax2"
}'
```
