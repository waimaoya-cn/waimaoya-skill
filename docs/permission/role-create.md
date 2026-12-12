# 权限-角色创建

> 路径：`POST /api/skill/system-user/create-role`
> 此接口用于创建权限角色，并给角色分配权限资源

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `name` | string | 是 | 角色名称 |
| `resources` | array | 是 | 分配给该角色的权限资源标识数组。资源标识从 [权限-资源树信息](./resource-tree.md)  返回的资源树中叶子节点的 `resource` 字段获取，勾选哪些权限就将对应的 `resource` 值放入此数组 |

## 返回示例

```json
{
    "code": 200,
    "data": {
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
        "created_at": "1970-01-01 08:33:46",
        "updated_at": "1970-01-01 08:33:46",
        "id": 54
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | object | 创建的角色信息 |
| `id` | int | 角色 ID |
| `shop_id` | int | 店铺 ID |
| `name` | string | 角色名称 |
| `resources` | array | 该角色拥有的权限资源标识数组 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |

## 注意
1. `name` 和 `resources` 均为必填
2. `resources` 的值来源于 [权限-资源树信息](./resource-tree.md)  返回的资源树中叶子节点的 `resource` 字段。先调用该 API 获取完整资源树，勾选需要的权限后将对应 `resource` 值放入 `resources` 数组

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/system-user/create-role' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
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
