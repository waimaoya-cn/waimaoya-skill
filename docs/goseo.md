# Google SEO 结构化数据 (GoSEO)

> 子文档目录：`docs/goseo/`。
> 插件：Addons Goseo — 管理 Google 搜索结果中的结构化数据呈现。

## 概念

Google SEO 结构化数据插件控制网点在 Google 搜索结果中的展示方式：

- **Logo 徽标** (`logo_status`) → 搜索结果和知识面板中展示网点 Logo
- **网点链接搜索框** (`sitelinks_search_box`) → 搜索结果中展示点内搜索框
- **商品信息** (`product_review`) → 搜索结果中展示商品信息和评论评星

## 与网点首页 SEO 的区别

- [网点首页 SEO](./siteseo.md)（siteseo）管理首页 meta 标签：`seo_title` / `seo_description` / `seo_keywords`。
- 本模块（goseo）管理 Google **结构化数据**展示：`logo_status` / `sitelinks_search_box` / `product_review`。
- 两者独立；用户说"设置 SEO"时先确认是指首页 meta 还是 Google 结构化数据。

## 使用流程

```
获取当前配置 (get)
  → 修改 logo_status / sitelinks_search_box / product_review
  → 保存 (set)
```

> ⚠️ `get` 和 `set` 是强配对接口，必须先 get 拿到当前配置作为底本，合并修改后再 set。

## API 一览

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 获取配置 | `/api/skill/addons-goseo/get` | GET | 查看/修改前获取当前结构化数据配置 | [get](./goseo/get.md) |
| 保存配置 | `/api/skill/addons-goseo/set` | POST | 修改后保存（按字段更新） | [set](./goseo/set.md) |

## 注意事项

1. 三字段均为必填；set 按字段更新，未提交字段保持原值（实测确认不会清空）；仍建议完整提交三字段
2. Google 结构化数据生效有延迟，需等待 Google 重新抓取页面
3. Logo 徽标功能需要站点已设置 Logo 图片（站点 Logo 在 [系统基本设置-获取](./system-settings/basic_get.md) 的 `site_logo`）
5. `product_review` 的评论评星依赖 [商品评论](./product-review.md) 模块的评论数据（评分/评论数），评论数据为空时前端不会展示评星
4. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件
