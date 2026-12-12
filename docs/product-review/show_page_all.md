# 商品评论 - 设置是否在汇总页显示

> 路径：`POST /api/skill/product-review/change-show-in-review-page-all`
> 此接口用于控制评论是否显示在全部评论汇总页面(前台商城，评论汇总页面，将所有商品的评论进行汇总一起展示)

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `review_id` | int | 是 | 评论 ID |
| `is_show_in_page_all` | int | 是 | `1` = 展示到评论汇总页面，`2` = 隐藏 |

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
1. `review_id` 和 `is_show_in_page_all` 均为必填
2. 设置为隐藏后该评论将不会在全部评论汇总页面显示

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-review/change-show-in-review-page-all' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "review_id": 392,
    "is_show_in_page_all": 1
}'
```
