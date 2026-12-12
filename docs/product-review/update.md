# 商品评论-更新

> 路径：`POST /api/skill/product-review/update-review`
> 此接口用于更新指定评论

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 评论 ID |
| `product_id` | int | 否 | 商品 ID。不传时系统自动沿用评论所属商品 |
| `review_content` | string | 是 | 评论内容 |
| `star` | int | 是 | 评星，取值范围 1~5 |
| `images` | Array[Object] | 是 | 评论图片数组。详见下方 images 子项字段说明。图片需先调用 [图片-上传图片](../base-images/upload.md) 上传获取 `src` 路径，无图片时传空数组 `[]` |

#### images 子项字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `src` | string | 是 | 图片路径。需先调用 [图片-上传图片](../base-images/upload.md) 上传图片获取 |
| `width` | int | 否 | 图片宽度（px） |
| `height` | int | 否 | 图片高度（px） |
| `ratio` | number | 否 | 图片宽高比 |
| `person_name` | string | 是 | 评论人名称 |
| `likes_count` | int | 是 | 点赞数，无值时传 `0` |
| `reviewed_at` | string | 是 | 评论时间，格式如 `2026-05-21 10:30:00` |
| `verified_purchase` | int | 是 | 是否显示 Verified Purchase 标志。`1` = 显示，`2` = 不显示 |
| `status` | int | 是 | 发布状态。`1` = 发布，`2` = 不发布 |
| `email` | string | 是 | 评论人邮箱，无值时传空字符串 `""` |
| `reply_content` | string | 是 | 回复内容，无值时传空字符串 `""` |
| `replyed_at` | string | 是 | 回复时间，格式如 `2026-05-21 10:30:00`，无值时传空字符串 `""` |
| `is_feature` | int | 是 | 是否精选评论。`1` = 精选，`2` = 普通评论 |
| `language_code` | string | 是 | 语言简码，无值时传空字符串 `""` |
| `src` | string | 条件 | 图片路径。需先调用 [图片-上传图片](../base-images/upload.md) 上传图片获取 |
| `width` | int | 条件 | 图片宽度（px） |
| `height` | int | 条件 | 图片高度（px） |
| `ratio` | number | 条件 | 图片宽高比 |

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. **此接口为全量更新**，更新前建议先调用 [商品评论-详细](./info.md) 获取当前完整的评论数据，在此基础上修改需要变更的字段后，再传入全部字段进行保存
2. 除 `product_id` 外所有字段均为必填，没有值的字段填写空值（如 `""` 或 `[]`），不可省略
3. `star` 取值范围 1~5
4. `images` 为图片对象数组，每个对象中 `src` 必填，`width`、`height`、`ratio` 为选填。`src` 需先调用 [图片-上传图片](../base-images/upload.md) 上传图片获取路径

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-review/update-review' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 392,
    "product_id": 7046,
    "review_content": "This product exceeded my expectations! Great quality and fast shipping.",
    "star": 5,
    "images": [
        {
            "src": "/customer_upload/15/image/2026/05/26/d415117a015cf7cf85f38fe6f62e81d4.png",
            "width": 123,
            "height": 120,
            "ratio": 1.03
        },
        {
            "src": "/customer_upload/15/image/2026/05/26/6da29c9b10bd1b4d5c299e2e80845bbe.png",
            "width": 1008,
            "height": 870,
            "ratio": 1.16
        }
    ],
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
}'
```
