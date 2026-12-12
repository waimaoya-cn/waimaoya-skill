# 博客文章-详细信息

> 路径：`POST /api/skill/blog-article/info`
> 此接口为**查询**接口，用于获取指定博客文章的详细信息。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 文章 ID |

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-article/info?id=474' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 474,
        "shop_id": 15,
        "user_id": 0,
        "author": "yu zhang",
        "handle": "waimaoya-article-3-bfdce56m",
        "title": "封面在顶部",
        "summary_html": "",
        "body_html": "<p>waimaoya article 3</p>",
        "meta_title": "封面在顶部",
        "meta_keywords": "",
        "meta_description": "waimaoya article 3",
        "meta_is_edit": 1,
        "translate_type": 3,
        "image": "/blog_article/15/image/2026/02/08/3443b7accccc9b7f1bb993b23e2f7bdd.webp",
        "width": 1024,
        "height": 1024,
        "ratio": "1.00",
        "is_published": 1,
        "published_at": "2026-02-08 22:19:08",
        "created_at": "2026-05-11 17:56:51",
        "updated_at": "2026-05-11 17:56:51",
        "remote_id": "",
        "product_id": 0,
        "product_ids": [],
        "description_json_status": 2,
        "description_json": [],
        "image_show_type": 1,
        "template_type": "",
        "collection_ids": [123, 125]
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 文章 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.user_id` | int | 创建用户 ID |
| `data.author` | string | 作者名称 |
| `data.handle` | string | 文章 URL handle |
| `data.title` | string | 文章标题 |
| `data.summary_html` | string | 文章简短描述（摘要） |
| `data.body_html` | string | 文章正文（HTML） |
| `data.meta_title` | string | SEO 标题 |
| `data.meta_keywords` | string | SEO 关键字 |
| `data.meta_description` | string | SEO 描述 |
| `data.meta_is_edit` | int | SEO 是否独立编辑。`1` 非独立编辑，`2` 独立编辑 |
| `data.translate_type` | int | 翻译方式。`1` 强制翻译，`2` 只翻译多语言为空的部分，`3` 不翻译 |
| `data.image` | string | 封面图 URL |
| `data.width` | int | 封面图宽度 |
| `data.height` | int | 封面图高度 |
| `data.ratio` | string | 封面图宽高比 |
| `data.image_show_type` | int | 封面图展示方式。`1` 显示在顶部，`2` 显示在底部，`3` 不显示 |
| `data.is_published` | int | 发布状态。`1` 已发布，`2` 未发布 |
| `data.published_at` | string | 发布时间 |
| `data.product_id` | int | 关联的单个商品 ID（已废弃） |
| `data.product_ids` | Array[int] | 关联的商品 ID 数组 |
| `data.collection_ids` | Array[int] | 关联的专辑 ID 数组 |
| `data.description_json_status` | int | 描述是否使用 JSON 字段。`1` 开启，`2` 关闭 |
| `data.description_json` | Array | JSON 描述内容 |
| `data.template_type` | string | 模板布局样式 |
| `data.remote_id` | string | 远程 ID，一般用于数据同步 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意

无特殊注意事项。
