# 商品评论-发布

> 路径：`POST /api/skill/product-review/change-review-status`
> 此接口用于修改评论的发布状态

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_id` | int | 是 | 评论 ID |
| `status` | int | 是 | 发布状态。`1` = 发布评论（前台可见），`2` = 取消发布评论（前台不可见） |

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
1. `review_id` 和 `status` 均为必填
2. `status` 仅支持 `1`（发布）和 `2`（取消发布）
3. 取消发布后该评论在前台商城不可见

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-review/change-review-status' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "review_id": 392,
    "status": 2
}'
```
