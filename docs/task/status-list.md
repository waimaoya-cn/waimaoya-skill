# Task-状态列表

> 路径：`GET /api/skill/task/task-status`
> 此接口用于获取 Task（计划任务）的所有执行状态列表，返回各状态的多语言文本和对应 `code` 值。

## 请求参数

无参数。 ---

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "code": 1,
            "text": "初始状态",
            "cn": "初始状态",
            "tw": "初始狀態",
            "en": "init"
        },
        {
            "code": 2,
            "text": "处理中",
            "cn": "处理中",
            "tw": "處理中",
            "en": "Processing"
        },
        {
            "code": 3,
            "text": "完成状态",
            "cn": "完成状态",
            "tw": "完成狀態",
            "en": "Completed"
        },
        {
            "code": 4,
            "text": "task处理错误",
            "cn": "task处理错误",
            "tw": "task處理錯誤",
            "en": "Task error"
        },
        {
            "code": 5,
            "text": "手动终止",
            "cn": "手动终止",
            "tw": "手動終止",
            "en": "Manual Termination"
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Array[Object] | Task 状态列表 |
| `code` | int | 状态值。`1` = 初始状态，`2` = 处理中，`3` = 完成，`4` = 处理错误，`5` = 手动终止 |
| `text` | string | 默认文本 |
| `cn` | string | 中文名称 |
| `tw` | string | 繁体中文名称 |
| `en` | string | 英文名称 |

## 注意
1. 主要用于 Task 列表页面按状态筛选时的下拉框数据源
2. `code` 为用于筛选查询的值，如筛选处理中的 task 则传 `code=2`

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/task/task-status' \
--header 'skill-access-token: {your-skill-access-token}'
```
