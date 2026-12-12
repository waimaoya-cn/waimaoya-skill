# 权限-角色更新

> 路径：`POST /api/skill/system-user/update-role`
> 此接口用于更新已有角色的名称和权限资源。这是一个全量更新接口，需要传入角色的 ID 以及完整的名称和资源列表

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 角色 ID |
| `name` | string | 是 | 角色名称 |
| `resources` | array | 是 | 分配给该角色的权限资源标识数组（完整列表，会覆盖原有资源）。资源标识从 [权限-资源树信息](./resource-tree.md)  返回的资源树中叶子节点的 `resource` 字段获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 54,
        "shop_id": 15,
        "name": "test role",
        "resources": [
            "customer.manage.view",
            "customer.manage.edit",
            "customer.contacts.view",
            "customer.contacts.edit",
            "shop.theme.view",
            "shop.theme.edit",
            "shop.menu.view",
            "shop.menu.edit",
            "shop.page.view",
            "shop.page.edit",
            "shop.urlrewrite.view",
            "shop.urlrewrite.edit",
            "shop.createshop.view",
            "shop.createshop.edit"
        ],
        "created_at": "2026-05-31 09:44:17",
        "updated_at": "2026-05-31 09:44:17"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 更新后的角色信息 |
| `id` | int | 角色 ID |
| `shop_id` | int | 店铺 ID |
| `name` | string | 角色名称 |
| `resources` | array | 该角色拥有的权限资源标识数组 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

## 注意
1. 所有字段均为必填
2. **这是一个全量更新接口**，提交的 `resources` 会完全覆盖原有权限资源，而非追加
3. `resources` 的值来源于 [权限-资源树信息](./resource-tree.md)  返回的资源树中叶子节点的 `resource` 字段

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/system-user/update-role' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": "54",
    "name": "test role",
    "resources": [
        "customer.manage.view",
        "customer.manage.edit",
        "customer.contacts.view",
        "customer.contacts.edit",
        "shop.theme.view",
        "shop.theme.edit",
        "shop.menu.view",
        "shop.menu.edit",
        "shop.page.view",
        "shop.page.edit",
        "shop.urlrewrite.view",
        "shop.urlrewrite.edit",
        "shop.createshop.view",
        "shop.createshop.edit"
    ]
}'
```

## 补充说明（实测/建议）
1. > ⚠️ **全量更新**：提交的 `resources` 会完全覆盖原有权限，非追加。
2. > 建议先调用 [角色详情](./role-info.md) 获取 `current_resources`，在其基础上增删后再提交。