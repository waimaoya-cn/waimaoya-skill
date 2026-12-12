# 系统-自定义税费-创建

> 路径：`POST /api/skill/tax/create-custom-tax`
> 此接口用于创建自定义税费方案。创建后可通过其他接口为方案添加国家/地区的税率配置

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title` | string | 是 | 自定义税费方案名称 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 23,
        "shop_id": 15,
        "title": "terry custom tax1",
        "created_at": "2026-06-01 13:56:01",
        "updated_at": "2026-06-01 13:56:01"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Object | 创建的自定义税费方案信息 |
| `data.id` | int | 自定义税费方案 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 方案名称 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 最后更新时间 |

## 注意
1. `title` 必填，为自定义税费方案的名称

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/tax/create-custom-tax' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "title": "terry custom tax1"
}'
```
