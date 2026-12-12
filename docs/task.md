# 系统任务 (Task)

> 子文档目录：`docs/task/`。

## 概念

当数据处理非常耗费时间（如几千个商品导入、批量翻译、批量编辑等），系统使用 Task 机制异步执行。发起 Task 后由后台脚本逐步处理，可随时查看进度和日志。

## 概念层级

```
Task 生命周期
  ├── 创建 → status=1（初始状态，等待执行）
  │   ├── 可以终止 → status=5（手动终止）
  │   │
  │   └── 后台脚本开始执行 → status=2（处理中）
  │       │
  │       ├── 执行成功 → status=3（完成）
  │       │   └── note 输出日志
  │       │
  │       └── 执行失败 → status=4（处理错误）
  │           └── note 可能包含错误信息
  │
  └── progress 进度：每个 Task 可包含多个子流程
      └── [key]: { title, total, progress }
```

## Task 状态

| status | 含义 | 说明 |
|:------:|------|------|
| `1` | 初始状态 | 已创建，等待后台脚本执行 |
| `2` | 处理中 | 正在执行 |
| `3` | 完成 | 成功执行完毕 |
| `4` | 处理错误 | 执行失败 |
| `5` | 手动终止 | 用户主动终止（仅 `status=1` 时可终止） |

## API 一览

### 查询（2 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 列表 | `/api/skill/task/list` | GET | 分页查询，按 type/status 筛选 | [list](./task/list.md) | type/status 值从元数据 API 获取 |
| 详情 | `/api/skill/task/info` | GET | 查看进度、输入参数、输出日志 | [info](./task/info.md) | `data` 结构随 type 不同；`progress` 可能为空 |

### 操作（1 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 终止 | `/api/skill/task/end-task` | POST | 手动终止未开始的 Task | [end-task](./task/end-task.md) | ⚠️ 仅 `status=1` 时可终止；不可逆 |

### 元数据（2 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 状态列表 | `/api/skill/task/task-status` | GET | 获取 5 种状态的多语言字典 | [status-list](./task/status-list.md) | 用于列表筛选下拉框 |
| 类型列表 | `/api/skill/task/task-types` | GET | 获取 44 种 Task 类型的多语言字典 | [types-list](./task/types-list.md) | 用于列表筛选下拉框 |

## 场景入口

```bash
# 查看所有 Task
node scripts/proxy/api-call.js GET "/api/skill/task/list?pageNum=1"

# 按状态筛选（如只查处理中）
node scripts/proxy/api-call.js GET "/api/skill/task/list?status=2"

# 查看某个 Task 详情（进度+日志）
node scripts/proxy/api-call.js GET "/api/skill/task/info?task_id=2063"

# 终止未开始的 Task
'{"task_id":2072}' | node scripts/proxy/api-call.js POST /api/skill/task/end-task

# 获取状态/类型字典
node scripts/proxy/api-call.js GET /api/skill/task/task-status
node scripts/proxy/api-call.js GET /api/skill/task/task-types
```
