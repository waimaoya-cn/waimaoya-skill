# 网站首页 SEO (Site SEO)

> 子文档目录：`docs/siteseo/`。
> 插件：Addons Siteseo — 管理网站首页的 SEO 元数据。

## 概念

网站首页 SEO 插件用于设置首页的搜索引擎元数据：

- **SEO 标题** (`seo_title`) → `<title>` 标签
- **SEO 描述** (`seo_description`) → `<meta name="description">`
- **SEO 关键词** (`seo_keywords`) → `<meta name="keywords">`

## 使用流程

```
获取当前 SEO (get)  ← 返回 { url, seo: {...} }
  → 取 data.seo 下的三个字段，按需修改
  → 以扁平结构 { seo_title, seo_description, seo_keywords } 保存 (set)
```

> 🔴 **get 与 set 结构不对称！** get 返回嵌套在 `data.seo` 下、并多一个只读 `url`；set 要**扁平**的顶层字段（`seo_title`/`seo_description`/`seo_keywords`）。
> get→set 时必须把 `data.seo.*` 拆到顶层，**不要包 `seo` 层、不要传 `url`**。

## API 一览

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 获取 SEO | `/api/skill/addons-siteseo/get` | GET | 查看/修改前获取当前 SEO 配置 | [get](./siteseo/get.md) |
| 保存 SEO | `/api/skill/addons-siteseo/set` | POST | 修改后保存（按字段更新） | [set](./siteseo/set.md) |

## 首页 SEO 多语言翻译

首页 SEO 的多语言翻译**不属于本模块**，由多语言插件提供（[语言-首页SEO翻译](./language/get-home-seo-translate.md)）：

- 获取各语言翻译：`GET /api/skill/addons-language/get-site-seo-translate`
- 保存各语言翻译：`POST /api/skill/addons-language/set-site-seo-translate`

> 字段映射：本模块基础语言三字段 `seo_title` / `seo_description` / `seo_keywords` ↔ 翻译侧 `title` / `keywords` / `description`（`default` 即本模块的当前值）。

## 与 Google SEO 结构化数据的区别

[Google SEO 结构化数据](./goseo.md)（goseo）管理结构化数据展示（logo/sitelinks/product_review），与本模块（首页 meta 标签）独立。用户说"设置 SEO"时先确认是指首页 meta 还是 Google 结构化数据。

## 无 API 功能（UI 操作）

- "查看 Google 收录目录" 与 "手动提交首页到 Google" 为商家后台 UI 功能，**无对应 API**；用户提出时明确说明当前 skill 不支持。

## 注意事项

1. 🔴 **get→set 结构转换**：get 返回 `{ url, seo: {...} }`，set 需扁平顶层三字段（拆出 `data.seo.*`、丢弃 `url`）
2. `seo_keywords` 以英文逗号 `,` 分隔多个关键词
3. 建议 `seo_title` ≤ 160 字符，`seo_description` ≤ 500 字符（最佳搜索引擎展示效果）
4. 三字段均为必填；set 按字段更新，未提交字段保持原值（实测确认不会清空；仍建议完整提交三字段）
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件
