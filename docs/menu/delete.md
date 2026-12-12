# 菜单树-删除

> 路径：`POST /api/skill/menu/delete`
> 此接口用于删除一个指定的菜单树（同时删除其下所有菜单子项）。注意：系统默认菜单树（`can_delete = 2`）不可删除。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `menu_id` | int | 是 | 要删除的菜单树 ID |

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
| `data` | array | 成功时为空数组 `[]` |

## 注意
1. 删除前可通过 [菜单树-详细](./info.md) 确认 `can_delete` 字段，`can_delete = 2`（系统默认菜单树）不可删除
2. 系统默认头部导航（`s_id = 1`）和尾部导航（`s_id = 2`）不可删除
3. 删除操作同时删除该菜单树下的所有菜单子项，不可恢复，请谨慎操作

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/menu/delete' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"menu_id":744}'
```

## 补充说明（实测/建议）
1. > ⚠️ `can_delete=2` 的系统默认菜单树（头部导航 `s_id=1`、尾部导航 `s_id=2`）不可删除。删除不可恢复。