# 模版装修-增加 template 页面文件（add-template-file）

> 路径：`POST /api/skill/theme-liquid/add-template-file`
> 以模板中已有的 template 页面文件（templates 目录下的 `.json` 文件）为模板，复制生成一个新的 template 页面文件，内容与源文件一致。适用于在商品专辑页、商品详情页、自定义页面、博客专辑、博客文章等模板基础上派生新模板（如 `collection.backpacks` 等按大类派生的专辑布局）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `theme_id` | int | 是 | 店铺模板 ID。从 [店铺模版-列表](./shop-list.md) 获取 |
| `source_file_name` | string | 是 | 源模板文件名（**不带** `.json` 后缀，如 `collection` 对应 `templates/collection.json`）；`.` 前的首段必须是 `collection`/`product`/`page`/`blog_collection`/`blog_article` 之一，可带子类型（如 `collection.grid-2-columns`） |
| `target_name` | string | 是 | 新模板文件名（**不带** `.json` 后缀、不带页面类型前缀）；系统自动生成 `{页面类型}.{target_name}.json`，如 `source_file_name=collection`、`target_name=backpacks` → `templates/collection.backpacks.json` |

## 返回示例

```json
{ "code": 200, "data": [], "message": "success" }
```

## 注意
1. 三个参数均必填；`source_file_name` 首段必须是 collection/product/page/blog_collection/blog_article 之一，否则返回 `source file name [...] is not right`。
2. 源文件不存在或内容为空 → `source theme file is empty`。
3. `target_name` 不要带 `.json` 后缀、不要带页面类型前缀。
4. ⚠️ **同名文件已存在时将被源文件内容覆盖更新**——同步/重建流程必须先判断存在性：存在则走 get→改→save（[文件内容-保存](./file-content-save.md)），不要调用本接口覆盖，避免丢失该布局专属的 filter 块。
5. 生成后可通过 [文件内容-获取](./file-content-get.md) 读取、[文件内容-保存](./file-content-save.md) 修改；错误码统一 `109501012`（theme add template file fail）。
6. **智能建站大类拆分（v6.35/v6.36，rules #95）**：每个大类一个 `collection.<key>.json`，由 `scripts/builder/sync-collection-templates.js` 自动创建与同步；templates 目录新增页面文件必须走本接口，save-file-content 只用于保存/修改已存在文件。
