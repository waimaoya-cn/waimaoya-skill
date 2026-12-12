# 权限-角色删除

> 路径：`POST /api/skill/system-user/delete-role`
> 此接口用于批量删除角色

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `role_ids` | array | 是 | 要删除的角色 ID 数组，支持批量删除 |

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 返回数据，目前为空数组 |

## 注意
1. `role_ids` 为必填，支持传入多个角色 ID 进行批量删除
2. 所有ID必须为当前店铺的有效正整数角色ID；0、非法值及其他店铺角色会拒绝。
3. 删除角色会移除绑定该角色的本店自定义操作员店铺关联，这些操作员因此无法继续管理本店。全权限操作员不依赖角色，不会因删除角色被移除；主账号也不受该关联清理影响。
4. 删除前分页检查操作员列表并说明影响，遵循统一确认门禁；报错或超时后重新查询，不假定全部回滚。

## 请求示例

```bash
node scripts/proxy/api-doc.js --api=permission/role-delete
node scripts/proxy/api-call.js POST /api/skill/system-user/delete-role --data <UTF-8请求文件>
```

请求示例：`{"role_ids":[54,53]}`，ID必须替换为当前店铺真实角色ID。

## 补充说明（实测/建议）
1. > ⚠️ 支持批量删除，操作不可逆。删除前请确认没有操作员绑定该角色（通过 [操作员列表](./user-list.md) 检查 `role_id`）。
