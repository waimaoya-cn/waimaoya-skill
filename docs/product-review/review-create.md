# 创建评论

`POST /api/skill/product-review/add-review`

为指定商品添加评论。图片需先通过 [上传图片](../base-images/upload.md) 上传获取路径。

## 请求

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_id` | string/int | ✅ | 商品 ID |
| `product_handle` | string | 否 | 商品 handle（可选，与 `product_id` 二选一） |
| `review_content` | string | ✅ | 评论内容 |
| `star` | int | ✅ | 评星，1~5 |
| `person_name` | string | ✅ | 评论人名称 |
| `images` | object[] | 否 | 图片数组，见下方 |
| `likes_count` | int | 否 | 点赞数 |
| `verified_purchase` | int | 否 | `1` 显示 Verified Purchase / `2` 不显示 |
| `reviewed_at` | string | 否 | 评论时间 `YYYY-MM-DD HH:mm:ss` |
| `status` | int | 否 | `1` 发布（默认）/ `2` 不发布 |
| `email` | string | 否 | 评论人邮箱 |
| `reply_content` | string | 否 | 回复内容 |
| `replyed_at` | string | 否 | 回复时间 |
| `language_code` | string | 否 | 语言简码如 `en` `cn` |
| `is_feature` | int | 否 | `1` 精选 / `2` 普通（默认） |

**images[] 子项：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `src` | string | ✅ | 图片路径 |
| `width` | int | 否 | 宽度（px） |
| `height` | int | 否 | 高度（px） |
| `ratio` | float | 否 | 宽高比 |

## 请求示例

```json
{
    "product_id": "7046",
    "review_content": "This product exceeded my expectations! Great quality and fast shipping.",
    "star": 5,
    "images": [
        {
            "src": "/customer_upload/15/image/2026/05/26/d415117a015cf7cf85f38fe6f62e81d4.png",
            "width": 123,
            "height": 120,
            "ratio": 1.03
        }
    ],
    "person_name": "John Doe",
    "likes_count": 42,
    "verified_purchase": 1,
    "reviewed_at": "2026-05-21 10:30:00",
    "status": 1,
    "email": "customer@example.com",
    "reply_content": "reply xxxxx",
    "replyed_at": "2026-05-22 10:30:00",
    "is_feature": 1,
    "language_code": "en"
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
'{"product_id":"7046","review_content":"Great product!","star":5,"person_name":"John"}' | node scripts/proxy/api-call.js POST /api/skill/product-review/add-review
```

> `images[].src` 需先调用 [上传图片](../base-images/upload.md) 获取 。
