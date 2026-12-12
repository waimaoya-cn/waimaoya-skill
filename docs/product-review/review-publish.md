# 发布/取消发布评论

`POST /api/skill/product-review/change-review-status`

控制评论在前台商城是否可见。

## 请求

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_id` | int | ✅ | 评论 ID |
| `status` | int | ✅ | `1` 发布（可见）/ `2` 取消发布（隐藏） |

## 请求示例

```json
{
    "review_id": 392,
    "status": 2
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
# 发布
'{"review_id":392,"status":1}' | node scripts/proxy/api-call.js POST /api/skill/product-review/change-review-status

# 取消发布
'{"review_id":392,"status":2}' | node scripts/proxy/api-call.js POST /api/skill/product-review/change-review-status
```

> `status` 仅支持 `1` 和 `2`。取消发布后前台不可见。
