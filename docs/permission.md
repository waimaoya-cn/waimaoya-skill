# 权限管理 (Permission)

> API 均挂载在 `/api/skill/system-user/` 下。详细参数见子文档 `docs/permission/`。

## 本店全部权限

`permission_type=1` 为店铺所有权限，无需先创建角色；2为自定义权限，使用本店角色。身份始终是操作员。

- 明确需要全权限：读 [创建接口](./permission/user-create.md)，直接创建 permission_type=1。
- 编辑前读 [详情](./permission/user-info.md)，保留用户未要求修改的范围。
- 升降权限读 [权限更新接口](./permission/user-role.md)，显式提交2时必须指定本店有效角色，即使原来已经是自定义权限也一样。
- 降权不撤销独立店铺 Skill Token；撤销该凭据需要用户决定更新 Token。

## 概念

```
资源树（resource-tree）          → 角色（role）           → 操作员（user）
系统可操作的所有权限的层级列表    将资源分配给角色            自定义权限绑定本店角色
```

**典型业务场景：**
- 想让别人帮你管理商品 → 创建角色"商品管理"，勾选 product.* 权限 → 创建操作员并绑定该角色
- 已有操作员需要换岗位 → 修改操作员的角色
- 临时禁用某管理员 → 改操作员状态为关闭

## API 一览

### 资源树

| 操作 | 路径 | 方法 | 何时用 |
|------|------|:---:|------|
| [资源树](./permission/resource-tree.md) | `get-role-resource-tree` | GET | 创建/编辑角色时，查看系统有哪些权限可选 |

### 角色

| 操作 | 路径 | 方法 | 何时用 | ⚠️ |
|------|------|:---:|------|-----|
| [角色列表](./permission/role-list.md) | `get-role-list` | GET | 浏览角色 / 用名称模糊搜索 | |
| [角色下拉列表](./permission/role-select-list.md) | `get-role-select-list` | GET | 创建/编辑操作员时选角色（不分页，仅 id/name） | |
| [角色详情](./permission/role-info.md) | `get-role-info` | GET | 查看角色当前权限 → 准备修改 | |
| [创建角色](./permission/role-create.md) | `create-role` | POST | 新建角色并分配权限 | |
| [更新角色](./permission/role-update.md) | `update-role` | POST | 修改角色名称或权限 | ⚠️ 全量覆盖 resources |
| [删除角色](./permission/role-delete.md) | `delete-role` | POST | 删除不再使用的角色 | 检查是否有操作员绑定该角色 |

### 操作员

| 操作 | 路径 | 方法 | 何时用 | ⚠️ |
|------|------|:---:|------|-----|
| [操作员列表](./permission/user-list.md) | `get-user-list` | GET | 浏览 / 按账号搜索 / 查看所属角色 | |
| [操作员详情](./permission/user-info.md) | `get-user-info` | GET | 查看资料、permission_type、role_id | 仅本店操作员 |
| [创建操作员](./permission/user-create.md) | `create-user` | POST | 创建本店全权限或自定义权限操作员 | 全权限不需要角色 |
| [更新操作员](./permission/user-update.md) | `update-user` | POST | 局部修改资料，或明确修改权限 | 省略权限字段保留原权限 |
| [改状态](./permission/user-status.md) | `update-user-status` | POST | 只开关不碰其他信息 | |
| [改角色](./permission/user-role.md) | `update-user-role` | POST | 切换全部/自定义权限，不改其他资料 | 参数名 `manager_id` |
| [删除操作员](./permission/user-delete.md) | `delete-user` | POST | 删除管理员 | 参数名 `ids` |

---

## 典型流程

先用 `api-doc.js --api=permission/<接口id>` 加载参数，再用 `api-call.js` 调用下方相对路径。写操作沿用统一确认门禁，示例中的ID、账号、密码均为占位；包含敏感数据的请求文件放在会话临时目录，禁止回显密码或Token。不要使用下方示例账号操作真实店铺。

### 全权限与自定义权限

- 新建全权限：`create-user`，提交账号、密码、status，以及 `"permission_type":1,"role_id":0`，不必先创建角色。成功data为空，通过username查列表并精确匹配账号取得ID，再读详情核对。
- 新建自定义权限：从角色下拉取得本店role_id，提交 `"permission_type":2,"role_id":47`；47仅为示例。
- 只改权限：`update-user-role`，使用manager_id。切为全权限传1和0；切为自定义传2和有效角色，不能省略角色。
- 只改资料：`update-user`，使用id，只提交用户要求修改的资料，不附带权限字段。
- 保存后读详情核对。失败或超时也必须回读，不能假设全部未保存；创建超时先查询账号是否存在，不盲目重建。

### 新建角色并分配给用户

```bash
# 1. 查看系统有哪些权限
node scripts/proxy/api-call.js GET /api/skill/system-user/get-role-resource-tree

# 2. 创建角色（记下返回的 id）
node scripts/proxy/api-call.js POST /api/skill/system-user/create-role --data temp/body.json
# temp/body.json: {"name":"商品编辑","resources":["product.manage.view","product.manage.edit"]}

# 3. 创建操作员并绑定角色（role_id 用上一步返回的 id）
node scripts/proxy/api-call.js POST /api/skill/system-user/create-user --data temp/body.json
# temp/body.json: {"nickname":"编辑员","status":1,"role_id":54,"username":"customer@example.com","password":"123456"}
```

### 修改角色权限

```bash
# 1. 获取当前权限
node scripts/proxy/api-call.js GET "/api/skill/system-user/get-role-info?role_id=54"

# 2. 修改 resources 后全量提交
node scripts/proxy/api-call.js POST /api/skill/system-user/update-role --data temp/body.json
# temp/body.json: {"id":"54","name":"商品编辑","resources":["product.manage.view","product.manage.edit","order.manage.view"]}
```

### 禁用操作员

```bash
'{"id":144,"status":2}' | node scripts/proxy/api-call.js POST /api/skill/system-user/update-user-status
```

### 换角色

```bash
'{"manager_id":144,"role_id":47}' | node scripts/proxy/api-call.js POST /api/skill/system-user/update-user-role
```
