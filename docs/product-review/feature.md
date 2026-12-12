# 商品评论-精选评论

> 路径：`POST /api/skill/product-review/change-review-feature`
> 此接口用于修改评论的精选状态

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_id` | int | 是 | 评论 ID |
| `is_feature` | int | 是 | 精选状态。`1` = 精选评论，`2` = 普通评论 |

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
1. `review_id` 和 `is_feature` 均为必填
2. 精选评论可在前台优先展示

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-review/change-review-feature' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "review_id": 392,
    "is_feature": 1
}'
```
