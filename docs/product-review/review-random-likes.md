# 随机点赞

`POST /api/skill/product-review/review-random-likes`

为指定评论在范围内随机生成点赞数，每条独立随机。

## 请求

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_ids` | int[] | ✅ | 评论 ID 数组 |
| `min_likes_count` | int | ✅ | 随机点赞最小值 |
| `max_likes_count` | int | ✅ | 随机点赞最大值 |

`min_likes_count` 必须 ≤ `max_likes_count`。每条评论独立生成随机值。

## 请求示例

```json
{
    "review_ids": [392, 391],
    "min_likes_count": 2,
    "max_likes_count": 20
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
'{"review_ids":[392,391],"min_likes_count":2,"max_likes_count":20}' | node scripts/proxy/api-call.js POST /api/skill/product-review/review-random-likes
```
