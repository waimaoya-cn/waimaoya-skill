# 商品评论-详细

> 路径：`GET /api/skill/product-review/get-review-info`
> 此接口用于获取指定评论的详情

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 评论 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 394,
        "shop_id": 15,
        "product_id": 7046,
        "language_code": "cn",
        "status": 1,
        "is_image_review": 1,
        "review_content": "werwer",
        "star": 5,
        "images": [
            {
                "src": "/customer_upload/15/image/2026/05/26/52b1a33205d0d949b1a669971bb32ad9.jpg",
                "width": 384,
                "height": 430,
                "ratio": 0.89
            }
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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 评论详情 |
| `id` | int | 评论 ID |
| `shop_id` | int | 店铺 ID |
| `product_id` | int | 商品 ID |
| `language_code` | string | 评论所属语言代码 |
| `status` | int | 评论状态。`1` = 审核通过（显示），`2` = 未审核（隐藏） |
| `is_image_review` | int | 是否含图片评论。`1` = 是，`2` = 否 |
| `review_content` | string | 评论内容 |
| `star` | int | 评星，取值 1~5 |
| `images` | Array[Object] | 评论图片数组（已解析），无图片时为空数组 |
| `person_name` | string | 评论人名称 |
| `email` | string | 评论人邮箱 |
| `country_code` | string | 国家代码 |
| `likes_count` | int | 点赞数 |
| `reviewed_at` | string | 评论时间 |
| `reply_content` | string | 商家回复内容，空字符串表示未回复 |
| `replyed_at` | string | 回复时间。`0` 表示未回复 |
| `verified_purchase` | int | 是否显示 Verified Purchase 标志。`1` = 显示，`2` = 不显示 |
| `is_show_in_page_all` | int | 是否显示在全部评论页。`1` = 是，`2` = 否 |
| `is_feature` | int | 是否精选评论。`1` = 是，`2` = 否 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |
| `src` | string | 图片路径 |
| `width` | int | 图片宽度（px） |
| `height` | int | 图片高度（px） |
| `ratio` | number | 图片宽高比 |

## 注意
1. `id` 为必填参数

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/product-review/get-review-info?id=394' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```
