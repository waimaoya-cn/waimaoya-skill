# 权限-角色详细

> 路径：`GET /api/skill/system-user/get-role-info`
> 此接口用于获取指定角色的详细信息，包括角色拥有的权限资源列表。更新角色前需要先调用此接口获取当前角色信息，修改后再全量提交更新

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `role_id` | int | 是 | 角色 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "role_id": "52",
        "name": "顶顶顶顶",
        "current_resources": [
            "order.manage.view",
            "order.manage.edit",
            "product.manage.view",
            "product.manage.edit"
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 角色详情 |
| `role_id` | string | 角色 ID |
| `name` | string | 角色名称 |
| `current_resources` | array | 该角色当前拥有的权限资源标识数组 |

## 注意
1. GET 请求，`role_id` 通过 query string 传递，必填
2. 此接口通常用于配合 [权限-角色更新](./role-update.md)  使用：先通过本接口获取角色当前信息，修改 `name` 和 `current_resources` 后再调用更新接口全量提交

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-user/get-role-info?role_id=52' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```
