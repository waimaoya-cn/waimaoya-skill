# 自定义文件 (CustomFile)

> 子文档目录：`docs/customfile/`。
> 插件：Addons Customfile — 自定义站点文件路径，支持文件内容、301/302 跳转。

## 概念

自定义文件插件允许为站点创建自定义 URL 路径，支持三种类型：

- **类型 1 — 文件内容**：访问路径时返回文本内容（如 `robots.txt`、验证文件）
- **类型 2 — 301 永久跳转**：访问路径时 301 重定向到目标 URL
- **类型 3 — 302 临时跳转**：访问路径时 302 重定向到目标 URL

## 使用场景

1. **协议/验证文本文件**：如 `robots.txt`（爬虫协议，访问 `https://域名/robots.txt` 生效）、`llms.txt`（AI 爬虫）、微信/Google/Apple Pay 等商户验证文件。
2. **带目录的文件**：`file_name` 直接写含目录路径，如 `.well-known/apple-developer-merchantid-domain-association.txt`，系统自动按目录创建。
3. **HTML 静态单页**：后缀为 `.html`/`.htm` 时按 HTML 渲染（可做海报/营销单页，如 `/diy/myweb.html`）；其他后缀按纯文本处理。
4. **301/302 跳转**：`type=2|3` 时把自定义路径重定向到目标 URL（站内/站外均可）。

> 创建/修改后若套了 Cloudflare 且开启缓存，需刷新缓存前台才生效（见下方注意事项）。

## 核心规则

- `file_name` **全局唯一**，不可重复创建
- `type = 1` → `body_text` 必填 / `type = 2|3` → `body_url` 必填
- 支持多级目录路径，如 `fd/22.html`

## API 一览

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 列表 | `/api/skill/addons-customfile/list` | GET | 查看/搜索已有自定义文件 | [list](./customfile/list.md) |
| 详细 | `/api/skill/addons-customfile/info` | GET | 获取单个文件的完整信息 | [info](./customfile/info.md) |
| 创建 | `/api/skill/addons-customfile/create` | POST | 新建自定义文件 | [create](./customfile/create.md) |
| 更新 | `/api/skill/addons-customfile/update` | POST | 修改已有自定义文件 | [update](./customfile/update.md) |
| 更改状态 | `/api/skill/addons-customfile/change-status` | POST | 启用/禁用 | [change-status](./customfile/change-status.md) |
| 删除 | `/api/skill/addons-customfile/delete` | POST | 删除（支持批量） | [delete](./customfile/delete.md) |

## 注意事项

1. 先在 [list](./customfile/list.md) 中用 `file_name` 参数校验是否已存在（**全量精确匹配**），避免重复创建
2. 更新前先 [list](./customfile/list.md) 或 [info](./customfile/info.md) 获取 `id` 和完整数据
3. `type=1` → `body_text` 必填；`type=2\|3` → `body_url` 必填
4. 多参数列表查询用 `--query` 文件（Windows 下 `&` 会被 shell 拆断）
5. **删除不可逆**：执行 [delete](./customfile/delete.md) 前先 list 确认对象，并向用户确认
6. **创建/修改后刷新缓存**：若站点套了 Cloudflare 且开启缓存，更改后需刷新缓存（`GET /api/skill/base/reflush-shop-cache`，见 [刷新缓存](./shop-info/reflush_cache.md)），否则前台访问不生效
7. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件
