# 评论详情

`GET /api/skill/product-review/get-review-info`

获取指定评论完整详情，含图片和回复信息。

## 请求

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | ✅ | 评论 ID |

## 响应示例

```json
{
    "code": 200,
    "data": {
        "id": 394,
        "product_id": 7046,
        "language_code": "cn",
        "status": 1,
        "is_image_review": 1,
        "review_content": "werwer",
        "star": 5,
        "images": [
            { "src": "/customer_upload/15/...jpg", "width": 384, "height": 430, "ratio": 0.89 }
        ],
        "person_name": "Jessica L",
        "email": "customer@example.com",
        "country_code": "",
        "likes_count": 0,
        "reviewed_at": "2026-05-26 20:46:28",
        "reply_content": "",
        "replyed_at": 0,
        "verified_purchase": 1,
        "is_show_in_page_all": 1,
        "is_feature": 2,
        "created_at": "2026-05-26 20:46:28",
        "updated_at": "2026-05-26 20:46:28"
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 评论 ID |
| `product_id` | int | 商品 ID |
| `language_code` | string | 语言简码 |
| `status` | int | `1` 审核通过（显示）/ `2` 未审核（隐藏） |
| `is_image_review` | int | `1` 含图 / `2` 不含 |
| `review_content` | string | 评论内容 |
| `star` | int | 1~5 |
| `images` | object[] | 图片数组 `[{src, width, height, ratio}]` |
| `person_name` | string | 评论人 |
| `email` | string | 邮箱 |
| `likes_count` | int | 点赞数 |
| `reviewed_at` | string | 评论时间 |
| `reply_content` | string | 回复内容 |
| `replyed_at` | int/string | 回复时间，`0`=未回复 |
| `verified_purchase` | int | `1` 显示 / `2` 不显示 |
| `is_show_in_page_all` | int | `1` 显示在汇总页 / `2` 否 |
| `is_feature` | int | `1` 精选 / `2` 普通 |

## 用法

```bash
node scripts/proxy/api-call.js GET "/api/skill/product-review/get-review-info?id=394"
```
