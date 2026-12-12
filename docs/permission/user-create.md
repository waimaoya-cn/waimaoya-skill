# 权限-创建操作员

> 路径：`POST /api/skill/system-user/create-user`

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| nickname | string | 否 | 昵称，建议提供；非null值必须为字符串 |
| status | int | 是 | 1启用，2禁用 |
| username | string | 是 | 唯一登录账号，4～30个字符；不限定必须为邮箱 |
| password | string | 是 | 至少6个字符，不得记录或回显真实密码 |
| permission_type | int | 否 | 1店铺所有权限，2自定义权限；省略行为见下方 |
| role_id | int | 条件必填 | 自定义必须使用本店有效角色；全部权限可不传，保存为0 |

创建省略范围时默认2，必须提供本店角色。

## 请求示例

```json
{
  "nickname": "店铺管理员",
  "status": 1,
  "username": "customer@example.com",
  "password": "<用户指定的密码>",
  "permission_type": 1,
  "role_id": 0
}
```

示例ID与账号不能作为当前店铺数据使用。通过统一 api-call.js 的 --data 文件提交；角色从 [角色下拉列表](./role-select-list.md) 获取。全部权限无需先建角色。

自定义示例：`{"nickname":"商品编辑","status":1,"username":"customer@example.com","password":"<用户指定的密码>","permission_type":2,"role_id":47}`。47须替换成本店真实角色ID。status只接受1或2（兼容数字字符串）；password必须为字符串。自定义角色缺失、0、空值、不存在或属于其他店铺都会拒绝。

调用：先 `node scripts/proxy/api-doc.js --api=permission/user-create`，再 `node scripts/proxy/api-call.js POST /api/skill/system-user/create-user --data <会话临时目录中的UTF-8请求文件>`。遇到NEED_CONFIRM按总入口完成确认；不得绕过。

## 返回示例

```json
{"code":200,"message":"success","data":[]}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| code | int | 200成功，其他按错误处理 |
| message | string | 结果或错误说明 |
| data | array | 成功时为空，创建不返回ID，可按username查询列表 |

报错时不假设保存成功，重新读取 [详情](./user-info.md) 或 [列表](./user-list.md) 核对结果。

## 权限边界

- 账户类型始终为3（店铺操作员），权限仅限本店，不是超级账户、主账号或跨店铺账户。
- 使用当前店铺 Skill Token，不接受其他店铺的角色或目标操作员。
- 创建和权限变更沿用 Skill 统一确认门禁；不得擅自提高权限。
- 操作员降权/禁用不撤销其已复制的独立店铺 Skill Token；需要撤销时由用户决定更新店铺 Token。
