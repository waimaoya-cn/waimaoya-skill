# 博客文章 (Blog Article)

> 子文档目录：`docs/blog-article/`。

## 字段长度限制

| 字段 | 最大长度 | 说明 |
|------|----------|------|
| `title` | 190 字符 | 超出会被截断 |
| `meta_title` | 200 字符 | 超出会被截断 |
| `meta_keywords` | 200 字符 | 超出会报 SQL 错误 (Data too long) |

> ⚠️ 创建/更新文章时，如果 `title`、`meta_title`、`meta_keywords` 超过上述限制，会导致截断或数据库错误。生成内容时务必控制在限制以内。

## API 一览

全部使用通用代理，无需独立脚本。

| 操作 | 接口路径 | 文档 |
|------|----------|------|
| 列表 | `/api/skill/blog-article/list` (query string) | [list](./blog-article/list.md) |
| 详情 | `/api/skill/blog-article/info` (query string) | [info](./blog-article/info.md) |
| 创建 | `/api/skill/blog-article/create` (JSON body) | [create](./blog-article/create.md) |
| 更新 (全量) | `/api/skill/blog-article/update` (JSON body) | [update](./blog-article/update.md) |
| 批量更新发布状态 | `/api/skill/blog-article/change-publish-status` (JSON body) | [publish](./blog-article/publish.md) |
| 删除 | `/api/skill/blog-article/delete` (JSON body) | [delete](./blog-article/delete.md) |
| 获取配置 | `/api/skill/blog-article/get` | [get_settings](./blog-article/get_settings.md) |
| 保存配置 | `/api/skill/blog-article/set` | [set_settings](./blog-article/set_settings.md) |

## 传参方式

- **query string** 拼在 URL 上：`POST "/api/skill/blog-article/list?pageNum=1&title=test"`
- **JSON body**：短 body 用 stdin 管道 `'{"title":"My Article","body_html":"<p>...</p>"}' | node scripts/proxy/api-call.js POST /api/skill/blog-article/create`；长 body 或含中文用 `--data` 文件

## 模板布局

创建/更新时的 `template_type` 可选值通过模板布局 API 获取：

```bash
node scripts/proxy/api-call.js POST "/api/skill/base/get-template-types?page_type=blog_article"
```

## 关联商品/专辑

`product_ids` 和 `collection_ids` 用于绑定商品和专辑，绑定后前台文章详情页底部展示关联商品。
