# 系统-自定义税费-详细

> 路径：`GET /api/skill/tax/get-custom-tax-info`
> 此接口用于获取指定自定义税费方案的详细信息

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 自定义税费方案 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "info": {
            "id": 23,
            "shop_id": 15,
            "title": "terry custom tax2",
            "product_count": 0,
            "country_state_count": 0,
            "created_at": "2026-06-01 13:56:01",
            "updated_at": "2026-06-01 13:57:37"
        }
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.info` | Object | 方案详情 |
| `data.info.id` | int | 自定义税费方案 ID |
| `data.info.shop_id` | int | 店铺 ID |
| `data.info.title` | string | 方案名称 |
| `data.info.product_count` | int | 关联的商品数量 |
| `data.info.country_state_count` | int | 已配置的国家/州数量 |
| `data.info.created_at` | string | 创建时间 |
| `data.info.updated_at` | string | 最后更新时间 |

## 注意
1. `id` 必填

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/tax/get-custom-tax-info?id=23' \
--header 'skill-access-token: {your-skill-access-token}'
```
