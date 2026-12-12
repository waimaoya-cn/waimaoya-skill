# Blog Collection Set Article Top API 文档

> 路径：`POST /api/skill/blog-collection/set-article-top`

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `collection_id` | int | 是 | 博客专辑 ID |
| `article_id` | int | 是 | 要置顶的文章 ID |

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
| `message` | string | 执行结果的文字描述 |
| `data` | array | 返回数据，目前为空数组 |

## 注意
1. `collection_id` 和 `article_id` 均为必填
2. 置顶后的文章将在专辑列表中排在最前
3. 取消置顶请使用 [博客专辑-取消置顶文章](./unset_top.md)

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-collection/set-article-top' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "collection_id": 127,
    "article_id": 283
}'
```
