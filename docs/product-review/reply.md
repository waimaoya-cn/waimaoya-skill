# 商品评论-回复

> 路径：`POST /api/skill/product-review/reply-review`
> 此接口用于对指定评论进行商家回复

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_id` | int | 是 | 评论 ID |
| `reply_content` | string | 是 | 回复内容 |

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
1. `review_id` 和 `reply_content` 均为必填

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-review/reply-review' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "review_id": 392,
    "reply_content": "good, thank you"
}'
```
