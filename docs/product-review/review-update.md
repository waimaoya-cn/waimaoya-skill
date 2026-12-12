# 更新评论

`POST /api/skill/product-review/update-review`

> ⚠️ **全量更新**——所有字段均为必填。建议先调用 [评论详情](./review-info.md) 获取完整数据，修改后再提交。

## 请求

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | ✅ | 评论 ID |
| `product_id` | string/int | ✅ | 商品 ID |
| `review_content` | string | ✅ | 评论内容 |
| `star` | int | ✅ | 1~5 |
| `person_name` | string | ✅ | 评论人名称 |
| `images` | object[] | ✅ | 图片数组，无图传 `[]` |
| `likes_count` | int | ✅ | 点赞数，无值传 `0` |
| `reviewed_at` | string | ✅ | 评论时间 `YYYY-MM-DD HH:mm:ss` |
| `verified_purchase` | int | ✅ | `1` 显示 / `2` 不显示 |
| `status` | int | ✅ | `1` 发布 / `2` 不发布 |
| `email` | string | ✅ | 邮箱，无值传 `""` |
| `reply_content` | string | ✅ | 回复，无值传 `""` |
| `replyed_at` | string | ✅ | 回复时间，无值传 `""` |
| `is_feature` | int | ✅ | `1` 精选 / `2` 普通 |
| `language_code` | string | ✅ | 语言简码，无值传 `""` |

## 请求示例

```json
{
    "id": 392,
    "product_id": 7046,
    "review_content": "Updated review content.",
    "star": 5,
    "images": [{"src":"/customer_upload/15/...png","width":123,"height":120,"ratio":1.03}],
    "person_name": "John Doe",
    "likes_count": 42,
    "reviewed_at": "2026-05-21 10:30:00",
    "verified_purchase": 1,
    "is_feature": 1,
    "status": 1,
    "email": "customer@example.com",
    "reply_content": "xxxxxx",
    "replyed_at": "2026-05-21 10:30:00",
    "language_code": ""
}
```

## 响应示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 用法

```bash
# 1) 先获取当前评论
node scripts/proxy/api-call.js GET "/api/skill/product-review/get-review-info?id=392"

# 2) 修改字段后全量提交
node scripts/proxy/api-call.js POST /api/skill/product-review/update-review '<JSON>'
```

> 所有字段必须全量提交。没有值的字段填空值（`""` 或 `[]`），不可省略。`images[].src` 需先通过 [上传图片](../base-images/upload.md) 获取。
