# 商品评论-随机点赞

> 路径：`POST /api/skill/product-review/review-random-likes`
> 此接口用于批量修改评论的点赞数，在指定范围内随机生成点赞数

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_ids` | Array[int] | 是 | 评论 ID 数组 |
| `min_likes_count` | int | 是 | 随机点赞最小值 |
| `max_likes_count` | int | 是 | 随机点赞最大值 |

对于每条评论，系统会在 `min_likes_count` 和 `max_likes_count` 区间内随机生成一个数字作为该评论的点赞数。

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
1. 三个参数均为必填
2. `min_likes_count` 必须小于等于 `max_likes_count`
3. 每条评论的点赞数独立随机生成，并非所有评论使用同一个随机值

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-review/review-random-likes' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "review_ids": [392, 391],
    "min_likes_count": 2,
    "max_likes_count": 20
}'
```
