# Task-列表

> 路径：`GET /api/skill/task/list`
> 此接口用于获取 Task（计划任务）执行记录列表，支持按类型、状态筛选和分页。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | int | 否 | Task 类型，code 值从  [Task-类型列表](./types-list.md) 获取 |
| `status` | int | 否 | Task 状态，code 值从 [Task-状态列表](./status-list.md) 获取 |
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页条数，默认 `20` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 2071,
                "shop_id": 15,
                "user_id": 1,
                "name": "批量编辑-商品",
                "status": 3,
                "type": 9,
                "begin_at": "2026-06-02 10:04:15",
                "end_at": "2026-06-02 10:04:17",
                "created_at": "2026-06-02 10:03:22",
                "updated_at": "2026-06-02 10:03:22",
                "plan_at": "2026-06-02 10:03:22",
                "progress": {
                    "prodbtmodify": {
                        "title": {
                            "cn": "商品批量编辑",
                            "tw": "商品批量編輯",
                            "en": "product modify"
                        },
                        "total": 1,
                        "progress": "1"
                    }
                }
            }
        ],
        "total": 1873,
        "pageSize": 20,
        "totalPage": 94
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | Array[Object] | Task 记录列表 |
| `data.total` | int | Task 总数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |
| `id` | int | Task 记录 ID |
| `shop_id` | int | 店铺 ID |
| `user_id` | int | 操作用户 ID |
| `name` | string | Task 名称 |
| `status` | int | Task 状态。`1` = 初始状态，`2` = 处理中，`3` = 完成，`4` = 处理错误，`5` = 手动终止 |
| `type` | int | Task 类型 code，对应  [Task-类型列表](./types-list.md) |
| `plan_at` | string | 计划执行时间 |
| `begin_at` | string | 实际开始时间。`0` 表示未开始 |
| `end_at` | string | 完成时间。`0` 表示未完成 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 最后更新时间 |
| `progress` | Object/Array | 执行进度信息。当 `status = 5`（手动终止）或未开始执行时为空数组 `[]`，正常执行时为包含各子任务进度的对象 |
| `[key].title.cn` | string | 子流程中文名称 |
| `[key].title.tw` | string | 子流程繁体中文名称 |
| `[key].title.en` | string | 子流程英文名称 |
| `[key].total` | int | 子流程需要处理的数据总数 |
| `[key].progress` | string | 子流程已经处理完成的数据数量 |

#### progress 对象结构

`progress` 的每个子项（key）代表该 Task 的一个子流程，每个子流程包含：

| 字段 | 类型 | 说明 |
|------|------|------|
| `[key].title.cn` | string | 子流程中文名称 |
| `[key].title.tw` | string | 子流程繁体中文名称 |
| `[key].title.en` | string | 子流程英文名称 |
| `[key].total` | int | 子流程需要处理的数据总数 |
| `[key].progress` | string | 子流程已经处理完成的数据数量 |

## 注意
1. `type` 筛选值从  [Task-类型列表](./types-list.md) 的 `code` 获取
2. `status` 筛选值从 [Task-状态列表](./status-list.md) 的 `code` 获取
3. `progress` 可能为空数组（Task 未开始或被终止），或有多个子任务 key 的进度对象

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/task/list' \
--header 'skill-access-token: {your-skill-access-token}'
```
