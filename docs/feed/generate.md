# 生成feed

> 路径：`POST /api/skill/feed/add-task`
> 手动触发生成指定 feed 的 feed 文件（生成后可通过 feed 详情的 feed url 获取文件）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `feed_id` | int | 是 | feed ID |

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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `feed_id` 为 feed ID，可通过 [google feed-列表](../google/feed-list.md) 获取。
2. 生成任务为异步执行，执行需要一定的时间，提交成功后即返回；feed 文件生成后可到 feed 详情的 feed url 查看/下载。
3. 如果开启了 feed 自动更新（每天一次），一般无需手动触发生成。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/feed/add-task' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "feed_id": 225
}'
```

## 补充说明（实测/建议）
1. > ⚠️ `code: 200` 仅表示生成任务已创建，实际生成在后台异步执行，可通过 [Task 模块](../task.md) 查看进度。