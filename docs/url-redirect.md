# URL 重定向管理 (URL Redirect)

> 子文档目录：`docs/url-redirect/`。

## 概念

当商品、自定义页面、博客文章等 URL handle 更新后，旧 URL 自动生成重定向记录。顾客访问旧 URL 时会自动跳转到新 URL，防止死链。系统还支持**手动添加**任意重定向规则。

## 重定向类型

| code | 类型 | 生成方式 |
|:----:|------|---------|
| `1` | 商品 | 商品 handle 更新时自动生成 |
| `2` | 商品专辑 | 专辑 handle 更新时自动生成 |
| `3` | 自定义页面 | 页面 handle 更新时自动生成 |
| `4` | 博客文章 | 文章 handle 更新时自动生成 |
| `5` | 博客专辑 | 博客专辑 handle 更新时自动生成 |
| `10` | 手动添加 | 通过 create API 手动创建 |

> `type 1~5` 为系统自动生成，`o_id` 指向对应实体；`type 10` 为手动，`o_id = 0`。

## API 一览（6 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 类型列表 | `/api/skill/redirect/types` | GET | 创建重定向前获取可选类型 | [types](./url-redirect/types.md) | 无参 |
| 列表 | `/api/skill/redirect/list` | GET | 分页查询，按 type/url/时间筛选 | [list](./url-redirect/list.md) | `url` 同时对 path 和 target 模糊搜索 |
| 详情 | `/api/skill/redirect/info` | GET | 查看指定重定向完整信息 | [info](./url-redirect/info.md) | |
| 创建 | `/api/skill/redirect/create` | POST | 手动添加重定向 | [create](./url-redirect/create.md) | 仅 `path` + `target` 两参数 |
| 更新 | `/api/skill/redirect/update` | POST | 修改重定向路径 | [update](./url-redirect/update.md) | 全量更新；先查 info 获取现有数据 |
| 删除 | `/api/skill/redirect/delete` | POST | 删除重定向（支持批量） | [delete](./url-redirect/delete.md) | ⚠️ 不可逆；可删系统自动生成的 |

## 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | int | 记录 ID |
| `shop_id` | int | 店铺 ID |
| `path` | string | 旧路径（重定向源） |
| `target` | string | 目标路径（**必须以 `/` 开头**，站内路径；外部 URL 会被拒绝） |
| `type` | int | 类型（1~5 自动 / 10 手动） |
| `o_id` | int | 对应实体 ID（手动为 0） |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 最后更新时间 |

## 场景入口

### 查询与创建

```bash
# 查看所有重定向类型
node scripts/proxy/api-call.js GET /api/skill/redirect/types

# 查看重定向列表（按类型筛选 + 分页）
node scripts/proxy/api-call.js GET "/api/skill/redirect/list?type=1&pageNum=1&pageSize=20"

# 模糊搜索（对 path 和 target 同时搜索）
node scripts/proxy/api-call.js GET "/api/skill/redirect/list?url=/products/old"

# 手动添加一条重定向
'{"path":"/products/old-handle","target":"/products/new-handle"}' | node scripts/proxy/api-call.js POST /api/skill/redirect/create
```

### 修改与删除

```bash
# 查看详情（更新前先查）
node scripts/proxy/api-call.js GET "/api/skill/redirect/info?id=489"

# 更新重定向（全量更新）
'{"id":489,"path":"/products/old","target":"/products/updated"}' | node scripts/proxy/api-call.js POST /api/skill/redirect/update

# 批量删除
'{"ids":[487, 488, 489]}' | node scripts/proxy/api-call.js POST /api/skill/redirect/delete
```
