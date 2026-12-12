# contacts自定义表单-更改位置

> 路径：`POST /api/skill/addons-contactsform/change-position`
> 调整 contacts 自定义表单属性的显示顺序（前台按 position 升序展示）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `positions` | array | 是 | 位置配置数组，按期望的显示顺序排列 |
| `positions[].id` | int | 是 | 属性 ID |
| `positions[].position` | int | 是 | 显示位置（第几个位置，从 1 开始） |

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
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，操作成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. `positions` 中需包含**全部**表单属性的位置配置（系统 4 类型 + 自定义类型），按期望的显示顺序依次指定 position。
2. position 从 1 开始，前台按 position 升序展示。
3. 调整后可通过 [contacts自定义表单-列表](./list.md) 接口确认新的排序。
4. 缺省或省略 positions 时接口返回成功但不调整任何顺序；positions 需包含全部属性的位置配置。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-contactsform/change-position' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "positions": [
    { "id": 54, "position": 1 },
    { "id": 56, "position": 2 },
    { "id": 55, "position": 3 },
    { "id": 57, "position": 4 },
    { "id": 58, "position": 5 },
    { "id": 33, "position": 6 },
    { "id": 32, "position": 7 },
    { "id": 34, "position": 8 },
    { "id": 35, "position": 9 }
  ]
}'
```
