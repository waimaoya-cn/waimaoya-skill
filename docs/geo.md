# GEO（Generative Engine Optimization）
> 🎯 **工作流入口**：完整 GEO 生成/优化流程见 [GEO工作流](./workflows/geo/index.md)（二段式确认、类别级调研、商品优化等级与 handle 抉择）。

> 子文档目录：`docs/geo/`。
> GEO 功能：为站点内容生成 AI 语义数据（GEO 数据），供搜索引擎与 LLM 更好地理解商品、专辑、页面与博客内容。GEO 数据包括简洁摘要（`summary`）、完整语义化内容（`semantic_content`）、语义分类路径（`category_path`）、核心特征、FAQ、检索词、GEO 完整度评分（`geo_score`）等。

## 模块说明

- GEO 功能开启后，系统会创建对应的自定义文件（见插件：自定义文件），通过 [GEO-获取状态](./geo/get-status.md) 可查看开启状态与 `customfile_id`
- GEO 数据按实体存储：商品、商品专辑、自定义页面按实体 ID 唯一一份；博客专辑、博客文章一个实体可存在多条不同语言的 GEO 数据
- GEO 语义字段（`category_path`、`key_features`、`faq` 等）均为 JSON 数组/对象格式

## API 全景图

### GEO 功能开关

| 接口 | 请求方式 | 说明 |
|------|:---:|------|
| [GEO-获取状态](./geo/get-status.md) | GET `get-geo-status` | 获取 GEO 功能开启状态 |
| [GEO-开启功能](./geo/get.md) | GET `enable-geo` | 开启 GEO 功能 |
| [GEO-关闭功能](./geo/set.md) | GET `disable-geo` | 关闭 GEO 功能 |

### 商品 GEO

| 接口 | 请求方式 | 说明 |
|------|:---:|------|
| [GEO-商品-列表](./geo/product-list.md) | GET `product-list` | 分页获取商品 GEO 列表 |
| [GEO-商品-详细](./geo/product-info.md) | GET `product-info` | 获取单个商品 GEO 详情 |
| [GEO-商品-保存](./geo/product-save.md) | POST `product-save` | 创建/更新商品 GEO |
| [GEO-商品-删除](./geo/product-delete.md) | POST `product-delete` | 批量删除商品 GEO |

### 商品专辑 GEO

| 接口 | 请求方式 | 说明 |
|------|:---:|------|
| [GEO-商品专辑-列表](./geo/product-collection-list.md) | GET `collection-list` | 分页获取商品专辑 GEO 列表 |
| [GEO-商品专辑-详细](./geo/product-collection-info.md) | GET `collection-info` | 获取单个商品专辑 GEO 详情 |
| [GEO-商品专辑-保存](./geo/product-collection-save.md) | POST `collection-save` | 创建/更新商品专辑 GEO |
| [GEO-商品专辑-删除](./geo/product-collection-delete.md) | POST `collection-delete` | 批量删除商品专辑 GEO |

### 自定义页面 GEO

| 接口 | 请求方式 | 说明 |
|------|:---:|------|
| [GEO-自定义页面-列表](./geo/page-list.md) | GET `page-list` | 分页获取自定义页面 GEO 列表 |
| [GEO-自定义页面-详细](./geo/page-info.md) | GET `page-info` | 获取单个自定义页面 GEO 详情 |
| [GEO-自定义页面-保存](./geo/page-save.md) | POST `page-save` | 创建/更新自定义页面 GEO |
| [GEO-自定义页面-删除](./geo/page-delete.md) | POST `page-delete` | 批量删除自定义页面 GEO |

### 博客专辑 GEO

| 接口 | 请求方式 | 说明 |
|------|:---:|------|
| [GEO-博客专辑-列表](./geo/blog-collection-list.md) | GET `blog-collection-list` | 分页获取博客专辑 GEO 列表 |
| [GEO-博客专辑-详细](./geo/blog-collection-info.md) | GET `blog-collection-info` | 获取单个博客专辑 GEO 详情 |
| [GEO-博客专辑-保存](./geo/blog-collection-save.md) | POST `blog-collection-save` | 创建/更新博客专辑 GEO |
| [GEO-博客专辑-删除](./geo/blog-collection-delete.md) | POST `blog-collection-delete` | 批量删除博客专辑 GEO |

### 博客文章 GEO

| 接口 | 请求方式 | 说明 |
|------|:---:|------|
| [GEO-博客文章-列表](./geo/blog-article-list.md) | GET `article-list` | 分页获取博客文章 GEO 列表 |
| [GEO-博客文章-详细](./geo/blog-article-info.md) | GET `article-info` | 获取单个博客文章 GEO 详情 |
| [GEO-博客文章-保存](./geo/blog-article-save.md) | POST `article-save` | 创建/更新博客文章 GEO |
| [GEO-博客文章-删除](./geo/blog-article-delete.md) | POST `article-delete` | 批量删除博客文章 GEO |

## 使用流程

1. **开启 GEO 功能**：调用 [GEO-开启功能](./geo/get.md)；确认状态使用 [GEO-获取状态](./geo/get-status.md)
2. **生成/保存 GEO 数据**：调用对应实体的保存接口（如 [GEO-商品-保存](./geo/product-save.md)），实体 ID（`product_id`/`collection_id`/`page_id`/`article_id`）必填
3. **查询核对**：调用对应实体的列表/详细接口查看 GEO 数据
4. **维护**：更新通过保存接口（传 `id` 或按实体 ID 查找更新）；删除通过删除接口（`ids` 为 GEO 记录 ID）

## 注意事项

1. save 系列接口保存逻辑一致：`id` 非空按 `id` 保存；`id` 为空按实体 ID 查找，存在则更新、不存在则创建；实体 ID 必填，其余选填
2. delete 系列接口的 `ids` 为 GEO 数据记录 ID（非实体 ID），支持批量
3. list 系列接口支持按实体 ID 数组或逗号分隔字符串过滤，支持分页与 `language_code`（缺省 `en`）
4. 开启 GEO 会创建自定义文件（`customfile_id`）；关闭后 `customfile_id` 归 `0`
5. 删除接口仅可删除自己创建的 GEO 数据；系统原有 GEO 数据请勿删除
6. `source_content_hash` 实际列上限为 63 字符（文档历史写 64）：传 64 字符会触发服务端 SQLSTATE 22001（Data too long），保存接口返回 HTML 500（code=-1），请控制在该长度内
