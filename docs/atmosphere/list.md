# 节日装扮-列表

> 路径：`GET /api/skill/addons-atmosphere/list`
> 分页获取节日装扮列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1（通过 URL 查询参数传递） |
| `pageSize` | int | 否 | 每页数量，默认 20（通过 URL 查询参数传递） |
| `title` | string | 否 | 方案名称关键字，模糊匹配过滤（通过 URL 查询参数传递） |
| `status` | int | 否 | 状态过滤：1开启，2关闭（通过 URL 查询参数传递） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 12,
        "shop_id": 15,
        "status": 1,
        "title": "最新",
        "begin_at": "2025-12-16 00:00:00",
        "end_at": "2026-02-05 23:00:00",
        "created_at": "2025-02-20 08:52:14",
        "updated_at": "2026-08-03 22:40:14"
      },
      {
        "id": 11,
        "shop_id": 15,
        "status": 1,
        "title": "43423",
        "begin_at": "2025-02-28 12:32:12",
        "end_at": "2025-03-07 00:00:00",
        "created_at": "2025-02-18 12:32:21",
        "updated_at": "2025-02-19 17:16:37"
      }
    ],
    "total": 6,
    "pageSize": 2,
    "totalPage": 3
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 节日装扮数组 |
| `data.list[].id` | int | 节日装扮 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].title` | string | 方案名称 |
| `data.list[].begin_at` | string | 活动开始时间 |
| `data.list[].end_at` | string | 活动结束时间 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. 列表接口返回基础信息（id、状态、名称、时间），完整配置（图片、动画密度、显示条件等）通过 [节日装扮-详情](./info.md) 获取。
2. `pageNum`、`pageSize` 选填，不传时默认 `pageNum=1`、`pageSize=20`。
3. `title` 为模糊匹配、`status` 为精确匹配，均为选填过滤条件。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-atmosphere/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
