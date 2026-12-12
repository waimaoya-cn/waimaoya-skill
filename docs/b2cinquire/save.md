# B2C商品询盘-保存

> 路径：`POST /api/skill/addons-b2cinquire/save`
> 创建或更新 B2C 商品询盘记录。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 更新时必填 | 询盘记录 ID。更新时传入，创建时不传或传空 |
| `product_ids` | array | 是 | 询盘商品 ID 列表 |
| `customer_id` | int | 是 | 顾客 ID |
| `name` | string | 是 | 顾客姓名 |
| `email` | string | 是 | 顾客邮箱 |
| `phone` | string | 是 | 顾客电话 |
| `message` | string | 是 | 顾客留言信息 |
| `status` | int | 是 | 处理状态：`1` 未处理，`2` 已处理 |
| `remark` | string | 否 | 商家备注信息 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 83,
        "shop_id": 15,
        "status": 1,
        "customer_id": 558,
        "product_ids": ["7077"],
        "name": "Terry zhao",
        "email": "customer@example.com",
        "phone": "8632132",
        "message": "333333333333333333333",
        "remark": "",
        "created_at": "2026-07-09 17:19:52",
        "updated_at": "2026-07-09 17:19:52",
        "is_deleted": 2,
        "deleted_at": 0
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 询盘记录 ID |
| `data.status` | int | 处理状态 |
| `data.product_ids` | array | 询盘商品 ID 列表 |
| `data.name` | string | 顾客姓名 |
| `data.email` | string | 顾客邮箱 |
| `data.phone` | string | 顾客电话 |
| `data.message` | string | 顾客留言 |
| `data.remark` | string | 商家备注 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意

1. `remark` 为商家后台备注字段，用于内部记录跟进信息
2. `status` 由 `1`（未处理）改为 `2`（已处理）即完成询盘处理

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-b2cinquire/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": "83",
    "product_ids": ["7077"],
    "customer_id": 558,
    "name": "Terry zhao",
    "email": "customer@example.com",
    "phone": "8632132",
    "message": "333333333333333333333",
    "status": 1,
    "remark": ""
}'
```
