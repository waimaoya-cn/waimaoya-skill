# Blog Collection Update Article API 文档

> 路径：`POST /api/skill/blog-collection/update-collect-article`

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `collection_id` | int | 是 | 博客专辑 ID |
| `add_article_ids` | array[int] | 否 | 要添加的文章 ID 数组 |
| `del_article_ids` | array[int] | 否 | 要移除的文章 ID 数组 |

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
1. `collection_id` 为必填，指定要操作的博客专辑
2. `add_article_ids` 和 `del_article_ids` 均为选填，可只填其一或同时填写
3. 若同时填写：先执行添加，再执行移除
4. 添加已存在的文章不会重复添加
5. 添加和移除的文章 ID 必须真实存在（属于当前店铺的文章），存在不存在的 ID 时接口返回错误

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-collection/update-collect-article' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "collection_id": 127,
    "add_article_ids": [281, 282, 283],
    "del_article_ids": []
}'
```
