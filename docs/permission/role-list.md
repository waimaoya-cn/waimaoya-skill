# 权限-角色列表

> 路径：`GET /api/skill/system-user/get-role-list`
> 此接口用于获取当前店铺的角色列表，支持分页和按名称模糊搜索

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，不传默认为第 1 页 |
| `pageSize` | int | 否 | 每页条数，不传默认为 20 |
| `name` | string | 否 | 角色名称，模糊搜索（LIKE 模式） |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 54,
                "name": "test role",
                "created_at": "2026-05-31 09:44:17",
                "updated_at": "2026-05-31 09:44:17"
            }
        ],
        "total": 18,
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
| `list` | array | 角色列表 |
| `total` | int | 总记录数 |
| `pageSize` | int | 每页条数 |
| `totalPage` | int | 总页数 |
| `id` | int | 角色 ID |
| `name` | string | 角色名称 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

## 注意
1. GET 请求，参数通过 query string 传递
2. `name` 参数为模糊搜索（LIKE 模式），可用于按角色名称筛选
3. 注意：此接口返回的角色列表不包含 `resources` 字段，如需查看角色权限详情，需调用获取角色详情接口

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-user/get-role-list?pageNum=1&pageSize=20' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```
