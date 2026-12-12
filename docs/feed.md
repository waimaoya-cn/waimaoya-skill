# 系统feed (Feed)

管理 Google Merchant Center（GMC）feed 文件的生成与自动更新。

> feed 的创建/配置在 Google GMC feed 相关接口（addons 模块）；本模块负责**生成**与**自动更新状态**。

## API 一览

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 生成 feed | `/api/skill/feed/add-task` | POST | 手动触发 feed 文件生成 | [generate](./feed/generate.md) | 异步任务 |
| 更改自动更新 | `/api/skill/feed/change-auto-update-status` | POST | 开启/关闭每日自动更新 | [change-auto-update](./feed/change-auto-update.md) | |

## 使用流程

```
1. 创建 google feed（GMC feed 保存接口）→ 得到 feed_id
2. 手动生成：add-task（feed_id）
3. 自动更新：change-auto-update-status（id + auto_update）
```

## 重要规则

1. `feed_id` 来自 google GMC feed 保存接口的返回（当前 skill 的 addons 模块尚未加入时，需由用户提供 feed_id）。
2. 生成 feed 为**异步任务**：`code: 200` 表示任务已创建，实际生成在后台执行。
3. 自动更新开启后每天生成一次。
