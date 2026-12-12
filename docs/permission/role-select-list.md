# 权限-角色下拉列表

> 路径：`GET /api/skill/system-user/get-role-select-list`
> 获取当前店铺的角色下拉列表（仅 id 与 name），用于操作员创建/更新时选择角色

## 请求参数

无需传参。

## 返回示例

```json
{
    "code": 200,
    "data": [
        { "id": 52, "name": "顶顶顶顶" },
        { "id": 51, "name": "管理员" }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 角色下拉列表，数组元素为 `{ id, name }` |
| `data[].id` | int | 角色 ID |
| `data[].name` | string | 角色名称 |

## 注意
1. 本接口不分页，返回全部角色（仅 `id`、`name` 两个字段）。
2. 该接口与 [权限-角色列表](./role-list.md) 不同：列表接口支持分页与名称模糊搜索，本接口用于下拉选择。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/system-user/get-role-select-list' \
--header 'skill-access-token: {your-skill-access-token}'
```
