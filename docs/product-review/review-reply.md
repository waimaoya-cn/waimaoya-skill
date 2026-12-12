# 回复评论

`POST /api/skill/product-review/reply-review`

商家对指定评论进行回复。

## 请求

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_id` | int | ✅ | 评论 ID |
| `reply_content` | string | ✅ | 回复内容 |

## 请求示例

```json
{
    "review_id": 392,
    "reply_content": "Thank you for your review! We appreciate it."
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
node scripts/proxy/api-call.js POST /api/skill/product-review/reply-review --data temp/body.json
# temp/body.json: {"review_id":392,"reply_content":"感谢您的评价！"}
```
