# 精选评论

`POST /api/skill/product-review/change-review-feature`

设置评论为精选（前台优先展示）或取消精选。

## 请求

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_id` | int | ✅ | 评论 ID |
| `is_feature` | int | ✅ | `1` 精选 / `2` 普通 |

## 请求示例

```json
{
    "review_id": 392,
    "is_feature": 1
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
# 设为精选
'{"review_id":392,"is_feature":1}' | node scripts/proxy/api-call.js POST /api/skill/product-review/change-review-feature

# 取消精选
'{"review_id":392,"is_feature":2}' | node scripts/proxy/api-call.js POST /api/skill/product-review/change-review-feature
```
