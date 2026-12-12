# B2C商品询盘-列表

> 路径：`GET /api/skill/addons-b2cinquire/list`
> 获取 B2C 商品询盘的分页列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始 |
| `pageSize` | int | 否 | 每页条数 |
| `status` | int | 否 | 处理状态：`1` 未处理，`2` 已处理 |
| `is_deleted` | int | 否 | 软删除筛选：`2` 获取正常询盘列表，`1` 获取回收站列表；缺省为 `2` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 82,
                "shop_id": 15,
                "status": 1,
                "customer_id": 539,
                "product_ids": ["7044"],
                "name": "234234234",
                "email": "customer@example.com",
                "phone": "6842323123",
                "message": "21",
                "remark": "",
                "created_at": "2026-05-27 14:00:25",
                "updated_at": "2026-05-27 14:00:25",
                "is_deleted": 2,
                "deleted_at": 0
            }
        ],
        "total": 73,
        "pageSize": 20,
        "totalPage": 4
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | array | 询盘列表 |
| `data.list[].id` | int | 询盘记录 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].status` | int | 处理状态：`1` 未处理，`2` 已处理 |
| `data.list[].customer_id` | int | 顾客 ID |
| `data.list[].product_ids` | array | 询盘中顾客加入询盘的商品 ID 列表 |
| `data.list[].name` | string | 顾客姓名 |
| `data.list[].email` | string | 顾客邮箱 |
| `data.list[].phone` | string | 顾客电话 |
| `data.list[].message` | string | 顾客留言信息 |
| `data.list[].remark` | string | 商家后台备注信息 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].is_deleted` | int | 软删除标记：`1` 已软删除，`2` 未删除 |
| `data.list[].deleted_at` | int | 软删除时间戳（0 表示未删除） |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |

## 注意

无特殊注意事项。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-b2cinquire/list?pageNum=1&pageSize=20&status=1&is_deleted=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
