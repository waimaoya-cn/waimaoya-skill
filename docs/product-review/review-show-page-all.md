# 汇总页显示/隐藏

`POST /api/skill/product-review/change-show-in-review-page-all`

控制评论是否显示在前台商城评论汇总页。

## 请求

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_id` | int | ✅ | 评论 ID |
| `is_show_in_page_all` | int | ✅ | `1` 显示在汇总页 / `2` 隐藏 |

## 请求示例

```json
{
    "review_id": 392,
    "is_show_in_page_all": 1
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
# 显示在汇总页
'{"review_id":392,"is_show_in_page_all":1}' | node scripts/proxy/api-call.js POST /api/skill/product-review/change-show-in-review-page-all

# 隐藏
'{"review_id":392,"is_show_in_page_all":2}' | node scripts/proxy/api-call.js POST /api/skill/product-review/change-show-in-review-page-all
```

> 隐藏后该评论不在全部评论汇总页面展示。
