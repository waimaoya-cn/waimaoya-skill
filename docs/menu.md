# 菜单管理 (Menu)

> 子文档目录：`docs/menu/`。

## 概念

管理前台商城的导航菜单。系统支持**多棵菜单树**，每棵内含多级嵌套子项（一级→二级→三级…）。模板装修时顶部导航和页面底部可分别绑定不同的菜单树。

**系统默认菜单树**：`s_id=1`（头部导航）和 `s_id=2`（尾部导航），`can_delete=2` 不可删除。用户创建的自定义菜单树 `can_delete=1`。

## 菜单结构

```
菜单树 (menu tree)
 ├── s_id=1  头部导航（不可删除）
 ├── s_id=2  尾部导航（不可删除）
 └── s_id=3+ 自定义菜单树（可删除）

每个菜单树:
 ├── 一级子项 (level=1, parent_id=0)
 │   ├── 二级子项 (level=2, parent_id=一级id)
 │   │   ├── 三级子项 (level=3)
 │   │   └── ...
 │   └── ...
 └── ...
```

每个菜单子项通过 `url_type` 决定链接目标。`url_type` 枚举由 [URL 选择器](./menu/url-select.md) 提供。

## API 一览

### 基础 CRUD（5 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| 列表 | `/api/skill/menu/list` | GET | 浏览所有菜单树（仅一级子项） | [list](./menu/list.md) | 不含二级+ |
| 详情 | `/api/skill/menu/info` | GET | 查看完整菜单树（含所有层级） | [info](./menu/info.md) | 需 `menu_id`；编辑前必调 |
| 创建 | `/api/skill/menu/create` | POST | 新建菜单树 | [create](./menu/create.md) | 子项 `id` 留空 `""` |
| 更新 | `/api/skill/menu/update` | POST | 修改菜单树结构 | [update](./menu/update.md) | ⚠️ 全量替换；先 info |
| 删除 | `/api/skill/menu/delete` | POST | 删除菜单树（含所有子项） | [delete](./menu/delete.md) | ⚠️ 不可恢复；can_delete=2 不可删 |

### 辅助（1 个）

| 操作 | 路径 | 方法 | 何时用 → 详见 | ⚠️ |
|------|------|:---:|---------|-----|
| URL 选择器 | `/api/skill/menu/get-item-types` | GET | 获取可选链接类型枚举 | [url-select](./menu/url-select.md) | 需 `theme_identity` |

## 核心规则

1. **list 仅一级，info 全层级**：list 用于浏览，info 用于编辑。
2. **更新铁律**：先 `info` 取 `menu_tree_items` → 修改 → 完整提交 `update`。全量替换，未包含的旧子项将被删除。
3. **系统默认不可删**：`s_id=1`/`s_id=2`（`can_delete=2`）禁止删除。
4. **新增留空 id**：创建和更新时新增的子项 `id` 留 `""`，系统自动分配。
5. **固定链接 vs 实体链接**：url_type 1/7/9/10/11/12 无需 `object_id`；8 为自定义 URL（手动输入 `url_value`）；2/3/4/5/6 需选定具体实体填 `object_id`。
6. **🚨 菜单子项必须提交 url_value（铁律，v6.7）**：前台链接由 `url_value` 渲染，**缺失会导致菜单不可点击**。动态链接（2/3/4/5/6）`url_value` 必须是完整路径（`/collections/{handle}`、`/pages/{handle}`、`/blogs/{handle}` 等，`{handle}` 替换为实体 handle）；固定链接（1/7/9/10/11/12）按 [url-select](./menu/url-select.md) 表取值（如首页 `/`、联系 `/contacts`）；自定义 URL（8）手动填写完整 URL。`merge-menus.js` 会自动补全空 `url_value` 并打印告警；**v6.46 铁律**：动态链接（2/4/6）的 `url_value` 必须使用实体**真实 handle**（小写 slug，如 `/collections/handbags`、`/pages/about-us`、`/blogs/blog`），禁止用 id（`/collections/475`）或标题猜测（`/collections/Handbags`）——`merge-menus.js` 现在从 API（product-collection/page/blog-collection list）按 `object_id` 解析真实 handle 并强制重写，`validate-links.js` 断言 url_value === 前缀+真实 handle，不一致即失败。提交后必须回读 `menu/info` 确认每个子项 url_value 非空且为 handle，再运行 `validate-links.js`。

## 场景入口

```bash
# 查看所有菜单树
node scripts/proxy/api-call.js GET /api/skill/menu/list

# 查看某个菜单完整结构
node scripts/proxy/api-call.js GET "/api/skill/menu/info?menu_id=1"

# 获取 URL 类型枚举
node scripts/proxy/api-call.js GET "/api/skill/menu/get-item-types?theme_identity=new_default_theme"

# 删除自定义菜单树
'{"menu_id":744}' | node scripts/proxy/api-call.js POST /api/skill/menu/delete
```

## 工作流

菜单操作分两条路径，覆盖从零创建到后期修整：

| 角色 | 工作流 | 何时用 | 入口 |
|------|--------|--------|------|
| **构建** (build) | 二段式确认 → 6 Step 解析 + 实体查建 + 批量生图 → 生成完整菜单 | 用户提交了一段**缩进文本**，要新建/重建整个菜单 | [workflow-build.md](./menu/workflow-build.md) |
| **修补** (patch) | info → 定位 → 修改 → update 的四步闭环 | 已有菜单树，需要改链接/改名/改层级/增删子项 | [workflow-patch.md](./menu/workflow-patch.md) |

> 💡 build 创建的菜单不满意 → 直接走 patch，无需重新 build。
