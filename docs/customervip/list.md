# 会员等级-列表

> 路径：`GET /api/skill/addons-customervip/list`
> 分页获取会员等级列表。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，缺省为 1 |
| `pageSize` | int | 否 | 每页数量，缺省为 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 11,
        "shop_id": 15,
        "title": "至尊会员",
        "level": 5,
        "rate": 60,
        "status": 1,
        "created_at": "2024-05-24 13:59:18",
        "updated_at": "2026-03-30 16:56:01"
      },
      {
        "id": 10,
        "shop_id": 15,
        "title": "钻石会员",
        "level": 4,
        "rate": 70,
        "status": 1,
        "created_at": "2024-05-24 13:59:04",
        "updated_at": "2026-03-30 16:56:02"
      }
    ],
    "total": 3,
    "pageSize": 2,
    "totalPage": 2
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 会员等级数组 |
| `data.list[].id` | int | 会员等级 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | 会员等级名称 |
| `data.list[].level` | int | 会员等级（数值，如 5） |
| `data.list[].rate` | int | 折扣比率，填写 80 相当于打八折；不想打折填 100 |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. 列表接口返回全部状态（含关闭）的会员等级；如需仅获取开启的会员等级（下拉条场景），使用 [会员等级-全部激活列表](./enable-all-list.md)。
2. `rate` 折扣比率：前台价格 = 商品价格 × rate / 100（如 rate=60 即打 6 折）。
3. pageNum、pageSize 均为选填：缺省 pageNum = 1、pageSize = 20。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-customervip/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
