# 商品组合购买-列表

> 路径：`GET /api/skill/addons-groupbuy/list`
> 获取商品搭配组合购买方案列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title` | string | 否 | 组合方案名称，模糊搜索 |
| `created_at_begin` | string | 否 | 创建时间起始，格式 `YYYY-MM-DD` |
| `created_at_end` | string | 否 | 创建时间截止，格式 `YYYY-MM-DD` |
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页大小，默认 `20` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 8,
                "shop_id": 15,
                "title": "yy4y23",
                "created_at": "2024-09-04 11:43:25",
                "updated_at": "2024-09-04 11:43:25"
            }
        ],
        "total": 4,
        "pageSize": 20,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | array[object] | 组合购买方案列表 |
| `data.list[].id` | int | 组合方案 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | 组合方案名称，仅在商家端后台显示 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页大小 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `created_at_begin` 和 `created_at_end` 支持 `YYYY-MM-DD` 格式的日期区间筛选。
2. 组合方案一般不超过 5 个商品，最好维持在 4 个以内，否则在前台商品详情页将占据很大的显示篇幅。
3. 查看组合详细信息和商品列表使用 [商品组合购买-详情](./info.md) 和 [商品组合购买-商品列表](./product-list.md)。
4. `created_at_begin` 与 `created_at_end` 可单独或组合使用（分别作为创建时间的下界/上界过滤）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-groupbuy/list?title=yy&created_at_begin=2023-01-01&created_at_end=2026-11-11&pageNum=1&pageSize=20' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
