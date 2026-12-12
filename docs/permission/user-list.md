# 权限-操作员列表

> 路径：`GET /api/skill/system-user/get-user-list`
> 此接口用于获取当前店铺的后台操作员（管理员用户）列表，支持分页和按账号模糊搜索

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，不传默认为第 1 页 |
| `pageSize` | int | 否 | 每页条数，不传默认为 20 |
| `username` | string | 否 | 用户账号，模糊搜索（LIKE 模式） |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 144,
                "username": "customer@example.com",
                "nickname": "fecccccaaacdd",
                "type": 3,
                "status": 1,
                "created_at": "2026-05-31 10:07:55",
                "updated_at": "2026-05-31 10:13:22",
                "role_id": 51,
                "permission_type": 2
            }
        ],
        "total": 11,
        "pageSize": 20,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 返回数据 |
| `list` | array | 操作员列表 |
| `total` | int | 总记录数 |
| `pageSize` | int | 每页条数 |
| `totalPage` | int | 总页数 |
| `id` | int | 操作员 ID |
| `username` | string | 登录账号，不限定为邮箱 |
| `nickname` | string | 用户昵称 |
| `type` | int | 用户类型。`3` = 普通管理员 |
| `status` | int | 用户状态。`1` = 开启，`2` = 关闭 |
| `permission_type` | int | 1本店全部权限，2自定义角色权限 |
| `role_id` | int | 角色ID；permission_type=1时为0，不能只凭0判断全权限 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

## 注意
1. GET 请求，参数通过 query string 传递
2. `username` 参数为模糊搜索（LIKE 模式），可用于按账号筛选
3. permission_type=1显示“店铺所有权限”；permission_type=2但role_id=0属于无有效角色，不能视为全权限。
4. `type` 字段：`3` = 普通管理员

## 请求示例

```bash
node scripts/proxy/api-doc.js --api=permission/user-list
node scripts/proxy/api-call.js GET "/api/skill/system-user/get-user-list?pageNum=1&pageSize=20"
```

## 权限范围字段

每个操作员新增 `permission_type`：1本店所有权限，2自定义角色；全权限 `role_id` 为0。`type` 保持3。
