# 权限-资源树信息

> 路径：`GET /api/skill/system-user/get-role-resource-tree`
> 此接口用于获取系统所有的权限资源树，用于后台用户角色分配权限时使用。资源树为多层树状结构，叶子节点中的 `resource` 字段即为权限资源标识

## 请求参数

无需传参。 ---

## 返回示例

```json
{
    "code": 200,
    "data": {
        "all_resources": [
            {
                "key": "order",
                "sort_order": 1,
                "label": {
                    "cn": "订单",
                    "tw": "订单",
                    "en": "Order"
                },
                "child": [
                    {
                        "key": "manage",
                        "label": {
                            "cn": "待处理订单",
                            "tw": "待处理订单",
                            "en": "Coupon"
                        },
                        "sort_order": 1,
                        "child": [
                            {
                                "key": "view",
                                "label": {
                                    "cn": "查看",
                                    "tw": "查看",
                                    "en": "View"
                                },
                                "sort_order": 1,
                                "resource": "order.manage.view"
                            },
                            {
                                "key": "edit",
                                "label": {
                                    "cn": "管理",
                                    "tw": "管理",
                                    "en": "Edit"
                                },
                                "sort_order": 1,
                                "resource": "order.manage.edit"
                            }
                        ]
                    }
                ]
            }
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
| `data` | object | 返回数据 |
| `all_resources` | array | 系统全部权限资源树，为多层嵌套的树状结构 |
| `key` | string | 节点标识 |
| `sort_order` | int | 排序值，数值越小越靠前 |
| `label` | object | 多语言标签，格式为 `{"cn": "中文", "tw": "繁体中文", "en": "英文"}`，部分节点可能仅包含英文 |
| `child` | array | 子节点数组，结构同上。无子节点时该字段不存在 |
| `resource` | string | 权限资源标识，如 `"order.manage.view"`。**只有叶子节点（无 `child` 的节点）存在此字段**，此即为可分配的具体权限 |

## 注意
1. GET 请求，无需传参
2. 资源树为多层嵌套结构（一级模块 → 二级功能 → 三级操作权限）
3. 只有叶子节点（没有 `child` 字段的节点）包含 `resource` 字段，该字段的值即为权限资源标识，用于角色权限分配
4. `label` 为多语言对象，通常包含 `cn`、`tw`、`en` 三种语言，部分节点可能仅包含一种语言

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-user/get-role-resource-tree' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```
