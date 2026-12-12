# 指定商品的评论列表

`GET /api/skill/product-review/get-product-review-list`

获取指定商品的评论列表及评论汇总统计（平均星级、星级分布等）。

## 请求

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_id` | string/int | ✅ | 商品 ID |
| `pageNum` | int | 否 | 页码 |
| `pageSize` | int | 否 | 每页数 |
| `review_content` | string | 否 | 内容模糊搜索 |
| `star` | int | 否 | 星级筛选 |
| `status` | int | 否 | `1` 审核通过（显示）/ `2` 未审核（隐藏） |

## 响应示例

```json
{
    "code": 200,
    "data": {
        "product": {
            "id": 7046,
            "title": "Diamond signet ring, Gold rings jewelry",
            "handle": "diamond-signet-ring-gold-rings-jewelry-faoqu8hv",
            "image": {"id":40986,"src":"/product/15/...jpg","width":840,"height":1100,"ratio":"0.76"}
        },
        "review_summary": {
            "id": 107,
            "product_id": 7046,
            "review_count": 8,
            "review_published_count": 7,
            "review_published_image_count": 8,
            "review_unpublished_count": 1,
            "review_published_star": "5.00",
            "review_published_star_info": {"s1":0,"s2":0,"s3":0,"s4":0,"s5":7},
            "review_last_person": "John Doe"
        },
        "reviews": {
            "list": [],
            "total": 8,
            "pageSize": 10,
            "totalPage": 1
        },
        "show_as_percent": 1,
        "less_than_x_show_percent": 100
    },
    "message": "success"
}
```

## 返回字段

### product

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 商品 ID |
| `title` | string | 商品标题 |
| `handle` | string | URL handle |
| `image` | object | 首图信息 `{src, width, height, ratio, alt, position}` |

### review_summary

| 字段 | 类型 | 说明 |
|------|------|------|
| `review_count` | int | 总评论数 |
| `review_published_count` | int | 已发布数 |
| `review_published_image_count` | int | 含图评论数 |
| `review_unpublished_count` | int | 未发布数 |
| `review_published_star` | string | 平均星级 |
| `review_published_star_info` | object | `{s1,s2,s3,s4,s5}` 各星级数量 |
| `review_last_person` | string | 最近评论人 |

### reviews / show_as_percent / less_than_x_show_percent

`reviews` 为分页列表（同 [评论列表](./review-list.md)）。`show_as_percent`=`1` 时为百分比展示模式，低于 `less_than_x_show_percent` 条评论时启用。

## 用法

```bash
node scripts/proxy/api-call.js GET "/api/skill/product-review/get-product-review-list?product_id=7046"
```
