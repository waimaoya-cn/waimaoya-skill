# Blog Collection Create API 文档

> 路径：`POST /api/skill/blog-collection/create`
> 此接口用于**创建博客专辑**

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title` | string | 是 | 专辑标题 |
| `body_html` | string | 否 | 专辑描述（HTML） |
| `handle` | string | 否 | 专辑 URL handle。不传时系统根据标题自动生成；如果与已有 handle 冲突，会自动追加随机后缀 |
| `meta_title` | string | 否 | SEO 标题。非独立编辑模式下从 `title` 取值即可 |
| `meta_keywords` | string | 否 | SEO 关键字 |
| `meta_description` | string | 否 | SEO 描述。非独立编辑模式下从 `body_html` 取值即可 |
| `meta_is_edit` | int | 否 | SEO 是否独立编辑。`1` 非独立编辑，`2` 独立编辑。后端根据 `meta_title` 与 `meta_description` 是否均填写自动设置（均填写为 `2`，否则为 `1`），传入值不生效 |
| `translate_type` | int | 否 | 翻译方式。`1` 强制翻译，`2` 只翻译多语言为空的部分，`3` 不翻译（默认） |
| `template_type` | string | 否 | Mirox 模板布局样式（通过 `get-template-types` 接口获取，`page_type=blog_collection`） |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "handle": "blog-article-title-h16h98yz",
        "title": "blog article title",
        "body_html": "blog article description",
        "meta_is_edit": 2,
        "meta_title": "blog article title",
        "meta_keywords": "blog article",
        "meta_description": "blog article description",
        "translate_type": 3,
        "template_type": "blog_collection",
        "created_at": "2026-05-11 21:30:33",
        "updated_at": "2026-05-11 21:30:33",
        "id": 127
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 创建的专辑 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.handle` | string | 专辑 URL handle（若冲突自动追加随机后缀） |
| `data.title` | string | 专辑标题 |
| `data.body_html` | string | 专辑描述 |
| `data.meta_title` | string | SEO 标题 |
| `data.meta_keywords` | string | SEO 关键字 |
| `data.meta_description` | string | SEO 描述 |
| `data.meta_is_edit` | int | SEO 是否独立编辑 |
| `data.translate_type` | int | 翻译方式 |
| `data.template_type` | string | Mirox 模板布局样式 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `title` 为必填
2. `handle` 如果不传系统自动生成；冲突时追加随机后缀
3. `meta_is_edit` 由后端自动计算（见参数说明），无需手动指定
4. `remote_id` 为系统维护字段，创建时无需传入
5. `template_type` 的可选值可通过 `get-template-types` 接口获取（`page_type=blog_collection`）
6. 未传入的可选字段将以默认值保存（字符串字段为空、`translate_type` 为 `3`、`meta_is_edit` 按自动规则计算）

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/blog-collection/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "title": "blog article title",
    "handle": "blog-article-title",
    "body_html": "blog article description",
    "meta_is_edit": 2,
    "meta_title": "blog article title",
    "meta_keywords": "blog article",
    "meta_description": "blog article description",
    "translate_type": 3,
    "template_type": "blog_collection"
}'
```
