# Blog Collection Get Article List API 文档

> 路径：`POST /api/skill/blog-collection/get-collect-article-list`
> 此接口为**查询**接口，用于获取指定博客专辑下的文章列表

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `collection_id` | int | 是 | 博客专辑 ID |
| `pageNum` | int | 否 | 第几页，不填写则默认第 1 页 |
| `pageSize` | int | 否 | 每页的数据个数，不填写则使用系统默认值 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 815,
                "shop_id": 15,
                "article_id": 473,
                "position": null,
                "article": {
                    "id": 473,
                    "shop_id": 15,
                    "user_id": 0,
                    "author": "yu zhang",
                    "handle": "waimaoya-article-3-m49fsg6u",
                    "title": "封面在顶部",
                    "summary_html": "",
                    "body_html": "<p>waimaoya article 3</p>",
                    "meta_title": "封面在顶部",
                    "meta_keywords": "",
                    "meta_description": "waimaoya article 3",
                    "meta_is_edit": 1,
                    "translate_type": 3,
                    "image": "/blog_article/15/image/2026/02/08/...",
                    "width": 1024,
                    "height": 1024,
                    "ratio": "1.00",
                    "is_published": 1,
                    "published_at": 1770560348,
                    "created_at": 1778492400,
                    "updated_at": 1778493462,
                    "remote_id": "",
                    "product_id": 0,
                    "product_ids": "",
                    "description_json_status": 2,
                    "description_json": "",
                    "image_show_type": 1,
                    "template_type": ""
                }
            }
        ],
        "total": 20,
        "pageSize": 20,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 返回数据 |
| `total` | int | 文章总数 |
| `pageSize` | int | 每页的数据个数 |
| `totalPage` | int | 总页数 |
| `list` | array[object] | 文章列表 |
| `id` | int | 关联记录 ID |
| `shop_id` | int | 店铺 ID |
| `article_id` | int | 文章 ID |
| `position` | int/null | 文章在专辑中的排序位置。`null` 表示未设置排序 |
| `article` | object | 文章详情对象 |
| `id` | int | 文章 ID |
| `title` | string | 文章标题 |
| `author` | string | 作者名称 |
| `handle` | string | 文章 URL handle |
| `is_published` | int | 发布状态。`1` 已发布，`2` 未发布 |
| `image` | string | 封面图 URL |
| `image_show_type` | int | 封面图展示方式。`1` 顶部，`2` 底部，`3` 不显示 |
| `template_type` | string | 模板布局样式 |
| `published_at` | int | 发布时间（时间戳） |
| `created_at` | int | 创建时间（时间戳） |
| `updated_at` | int | 更新时间（时间戳） |

> 说明：`article` 对象还包含 `body_html`、`summary_html`、`meta_*`、`image`、`ratio`、`product_id` 等更多字段，上表仅列出常用字段。

## 注意
1. `collection_id` 为必填
2. `pageNum` 和 `pageSize` 为选填，用于分页
3. `position` 为 `null` 表示该文章在专辑中未设置排序位置
4. 请求参数通过 URL 查询字符串传递（GET 或 POST 均可）
5. 列表按 `position` 从大到小排序（置顶文章排在最前，未设置 `position` 的排在最后）

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-collection/get-collect-article-list?collection_id=127&pageNum=1&pageSize=20' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```
