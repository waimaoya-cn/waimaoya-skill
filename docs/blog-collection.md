# 博客专辑 (Blog Collection)

博客专辑用于对博客文章分组管理，专辑与文章为**多对多**关系（一篇文章可属多个专辑，一个专辑可关联多篇文章）。依赖博客插件（blog），店铺未开通时返回无权限错误。

## 生命周期流程

```
创建专辑（title 必填）→ 得到 id
  ↓
关联文章：update-collect-article 批量添加/移除（id 必须真实存在）
  ↓
查看：list / info / get-collect-article-list（专辑下文章分页）
  ↓
更新：先 info 获取当前数据 → 全量提交（未传字段会重置）
  ↓
置顶/取消置顶：set-article-top / unset-article-top（成对使用）
  ↓
删除：ids 批量，同时删除专辑-文章关联（不可恢复）
```

## API 速查

全部使用通用代理，无需独立脚本。

| 操作 | 接口路径 | 文档 |
|------|----------|------|
| 列表 | `/api/skill/blog-collection/list` (query string) | [blog-collection-list.md](./blog-collection/list.md) |
| 详情 | `/api/skill/blog-collection/info` (query string) | [blog-collection-info.md](./blog-collection/info.md) |
| 创建 | `/api/skill/blog-collection/create` (JSON body) | [blog-collection-create.md](./blog-collection/create.md) |
| 更新 | `/api/skill/blog-collection/update` (JSON body) | [blog-collection-update.md](./blog-collection/update.md) |
| 文章列表 | `/api/skill/blog-collection/get-collect-article-list` (query string) | [blog-collection-get-article-list.md](./blog-collection/get_articles.md) |
| 批量增删文章 | `/api/skill/blog-collection/update-collect-article` (JSON body) | [blog-collection-update-articles.md](./blog-collection/update_articles.md) |
| 解绑单文章 | `/api/skill/blog-collection/unbind-collect-article` (JSON body) | [blog-collection-unbind-article.md](./blog-collection/unbind_article.md) |
| 置顶文章 | `/api/skill/blog-collection/set-article-top` (JSON body) | [blog-collection-set-article-top.md](./blog-collection/set_top.md) |
| 取消置顶 | `/api/skill/blog-collection/unset-article-top` (JSON body) | [blog-collection-unset-article-top.md](./blog-collection/unset_top.md) |
| 删除 | `/api/skill/blog-collection/delete` (JSON body) | [blog-collection-delete.md](./blog-collection/delete.md) |

## 注意事项

1. **更新为全量覆盖**：未传入的可选字段会重置为默认值，更新前务必先 [详情](./blog-collection/info.md) 再提交。
2. **`title` 必填**：缺失时后端会重置专辑内容并重新生成 handle，导致数据丢失。
3. `meta_is_edit` 由后端根据 `meta_title`/`meta_description` 是否均填写自动设置，传入不生效。
4. `remote_id` 为系统维护字段，创建/更新时无需传入。
5. 批量增删文章的 `add_article_ids` / `del_article_ids` 至少传一个；文章 ID 必须真实存在。

### 传参方式

- **query string** 拼在 URL 上：`POST "/api/skill/blog-collection/list?pageNum=1"`
- **JSON body**：短 body 用 stdin 管道 `'{"title":"News"}' | node scripts/proxy/api-call.js POST /api/skill/blog-collection/create`；长 body 或含中文用 `--data` 文件

### 模板布局

创建/更新时的 `template_type` 可选值通过模板布局 API 获取：

```bash
node scripts/proxy/api-call.js POST "/api/skill/base/get-template-types?page_type=blog_collection"
```
