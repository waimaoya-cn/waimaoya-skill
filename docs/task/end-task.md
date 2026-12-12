# Task-停止

> 路径：`POST /api/skill/task/end-task`
> 此接口用于手动终止一个未开始执行的 Task。终止后 Task 状态变为 `5`（手动终止）。如果 Task 已经开始执行，则无法通过此接口停止。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `task_id` | int | 是 | 要终止的 Task 记录 ID |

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
| `data` | Array | 返回数据（成功时为空数组） |

## 注意
1. 仅可终止未开始执行的 Task（状态为 `1` 初始状态），如果 Task 已经开始执行则无法停止
2. 终止后 Task 状态变为 `5`（手动终止）
3. 终止操作不可逆

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/task/end-task' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "task_id": 2072
}'
```

## 补充说明（实测/建议）
1. > ⚠️ 终止操作不可逆。
2. ⚠️ 终止操作不可逆。