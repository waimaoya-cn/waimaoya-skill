# 系统-自定义税费-列表

> 路径：`GET /api/skill/tax/get-custom-tax-list`
> 此接口用于获取店铺的所有自定义税费方案列表

## 请求参数

无请求参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 23,
                "shop_id": 15,
                "title": "terry custom tax2",
                "product_count": 0,
                "country_state_count": 0,
                "created_at": "2026-06-01 13:56:01",
                "updated_at": "2026-06-01 13:57:37"
            }
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | Array[Object] | 自定义税费方案列表 |
| `data.list[].id` | int | 方案 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | 方案名称 |
| `data.list[].product_count` | int | 关联的商品数量 |
| `data.list[].country_state_count` | int | 已配置的国家/州数量 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 最后更新时间 |

## 注意
1. 无请求参数，直接返回所有自定义税费方案

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/tax/get-custom-tax-list' \
--header 'skill-access-token: {your-skill-access-token}'
```
