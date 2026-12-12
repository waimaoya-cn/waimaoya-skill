# sitemap (Sitemap)

> 子文档目录：`docs/sitemap/`。
> 插件：Addons Sitemap — 搜索引擎 sitemap 地图生成。

## 概念

为搜索引擎（Google、Bing 等）提供 `sitemap.xml`，帮助收录网站页面。sitemap 文件由后台任务异步生成，本模块提供状态查询与手动触发。

## 使用流程

```
获取详情 (get-info) → is_exist=false 时生成 (generate，创建后台 Task)
  → 等待系统任务执行 → 再查 get-info 确认 is_exist=true
  → 访问 public_url + / + sitemap_file
```

> ⚠️ generate 为 **GET** 方法；仅创建 Task（等待执行），生成有延迟。

## API 一览

| 操作 | 路径 | 方法 | 何时用 | 详见 |
|------|------|:---:|--------|------|
| 获取详情 | `/api/skill/addons-sitemap/get-sitemap-info` | GET | 查看 sitemap 是否已生成 | [get-info](./sitemap/get-info.md) |
| 生成 | `/api/skill/addons-sitemap/generate` | GET | 手动触发 sitemap 生成任务 | [generate](./sitemap/generate.md) |

## 注意事项

1. generate 是 **GET**，且仅创建后台 Task——生成是异步的，返回 200 不代表已生成，需稍后通过 get-info 确认。
2. 完整 sitemap URL = `public_url` + `/` + `sitemap_file`；`public_url` 从 [网站基础URL](./shop-info/site_base_url.md) 获取。
3. generate 创建的 Task 可在 [任务管理](./task.md) 查看（列表支持 `type`/`status` 筛选，可定位 sitemap 任务及其进度）。
4. 系统默认每天凌晨 1 点左右自动生成一次，无需频繁手动触发。
6. `is_exist=true` 仅表示 sitemap 文件已存在，不代表内容最新；如需最新收录内容可重新 generate。
7. 可在 [自定义文件](./customfile.md) 创建 `robots.txt`，添加 `Sitemap: <public_url>/sitemap.xml` 帮助搜索引擎发现。
5. `code 10000014` = 插件无权限 → **立即停止**，告知用户购买插件
