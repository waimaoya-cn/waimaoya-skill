# 权限-更新操作员权限

> 路径：`POST /api/skill/system-user/update-user-role`

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| manager_id | int | 是 | 本店操作员ID，注意不是id |
| permission_type | int | 否 | 1店铺所有权限，2自定义权限；省略行为见下方 |
| role_id | int | 条件必填 | 自定义必须使用本店有效角色；全部权限可不传，保存为0 |

专用接口省略范围时默认2。只修改权限，不修改昵称、状态或密码。

选择2必须本次提供有效的本店role_id，即使账号原来已有角色也不能省略；null、0、空字符串和其他店铺角色拒绝。选择1可直接传role_id=0，无需角色；保存时归一为0。不能把role_id=0单独当作全权限标记。

## 请求示例

```json
{
  "manager_id": 144,
  "permission_type": 2,
  "role_id": 47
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
| data | array | 成功时为空，用manager_id作为详情接口的id回读验证 |

报错时不假设保存成功，重新读取 [详情](./user-info.md) 或 [列表](./user-list.md) 核对结果。

全权限示例：`{"manager_id":144,"permission_type":1,"role_id":0}`。调用前读 `node scripts/proxy/api-doc.js --api=permission/user-role`，然后用 `api-call.js POST /api/skill/system-user/update-user-role --data <UTF-8请求文件>`；沿用统一确认门禁。成功后GET `get-user-info?id=144`，检查permission_type和role_id均符合预期。

## 权限边界

- 账户类型始终为3（店铺操作员），权限仅限本店，不是超级账户、主账号或跨店铺账户。
- 使用当前店铺 Skill Token，不接受其他店铺的角色或目标操作员。
- 创建和权限变更沿用 Skill 统一确认门禁；不得擅自提高权限。
- 操作员降权/禁用不撤销其已复制的独立店铺 Skill Token；需要撤销时由用户决定更新店铺 Token。
