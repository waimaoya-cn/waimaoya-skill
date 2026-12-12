# 权限-更新操作员

> 路径：`POST /api/skill/system-user/update-user`

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | int | 是 | 本店操作员ID |
| nickname | string | 否 | 昵称；不传或null保留原值 |
| status | int | 否 | 1启用，2禁用；不传或null保留原值，不会自动启用账号 |
| password | string | 否 | 不传或空字符串保留密码 |
| permission_type | int | 否 | 1店铺所有权限，2自定义权限；省略行为见下方 |
| role_id | int | 条件必填 | 自定义必须使用本店有效角色；全部权限可不传，保存为0 |

省略范围保留原值。只有同时省略权限范围与角色时，才保留原角色；显式提交permission_type=2时，必须同时提交本店有效role_id，即使原来已经是自定义权限也一样。role_id=0、空值、其他店铺角色均拒绝。permission_type=1时保存role_id=0。

## 请求示例

```json
{
  "id": 144,
  "nickname": "店铺管理员",
  "status": 1,
  "permission_type": 1
}
```

示例ID与账号不能作为当前店铺数据使用。通过统一 api-call.js 的 --data 文件提交；角色从 [角色下拉列表](./role-select-list.md) 获取。全部权限无需先建角色。

## 返回示例

```json
{"code":200,"message":"success","data":[]}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| code | int | 200成功，其他按错误处理 |
| message | string | 结果或错误说明 |
| data | array | 更新成功时为空，使用提交的id读取详情核对 |

报错时不假设保存成功，重新读取 [详情](./user-info.md) 或 [列表](./user-list.md) 核对结果。

## 调用与局部更新

先执行 `node scripts/proxy/api-doc.js --api=permission/user-update`，再通过 `api-call.js POST /api/skill/system-user/update-user --data <UTF-8请求文件>` 提交，并遵循统一确认门禁。

- 只改昵称：`{"id":144,"nickname":"新的昵称"}`，不改变状态、密码或权限。
- 全权限：`{"id":144,"permission_type":1,"role_id":0}`。
- 自定义：`{"id":144,"permission_type":2,"role_id":47}`，角色必须本次提供且属于本店。
- 只改权限优先使用 [专用接口](./user-role.md)，目标字段是manager_id。

资料和权限分属两张表，没有新增事务。校验失败不会保存；数据库写入故障可能部分保存。失败或超时后按id回读详情；密码不回传，不能通过详情确认密码值，也不能擅自再次重置。

## 权限边界

- 账户类型始终为3（店铺操作员），权限仅限本店，不是超级账户、主账号或跨店铺账户。
- 使用当前店铺 Skill Token，不接受其他店铺的角色或目标操作员。
- 创建和权限变更沿用 Skill 统一确认门禁；不得擅自提高权限。
- 操作员降权/禁用不撤销其已复制的独立店铺 Skill Token；需要撤销时由用户决定更新店铺 Token。
