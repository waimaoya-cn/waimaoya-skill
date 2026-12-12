# 删除评论

`POST /api/skill/product-review/delete-review`

> ⚠️ 删除不可恢复。

## 请求

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_ids` | int[] | ✅ | 评论 ID 数组 |

## 请求示例

```json
{
    "review_ids": [394]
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
'{"review_ids":[394]}' | node scripts/proxy/api-call.js POST /api/skill/product-review/delete-review
```
