# 会员等级-全部激活列表

> 路径：`GET /api/skill/addons-customervip/enable-list`
> 获取全部开启（激活）的会员等级列表，用于前台展示或下拉条选择。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "customervips": [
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
      },
      {
        "id": 8,
        "shop_id": 15,
        "title": "铂金会员",
        "level": 3,
        "rate": 80,
        "status": 1,
        "created_at": "2024-05-24 13:58:14",
        "updated_at": "2026-03-30 16:56:02"
      }
    ]
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 会员等级数据 |
| `data.customervips` | array | 已开启的会员等级数组 |
| `data.customervips[].id` | int | 会员等级 ID |
| `data.customervips[].shop_id` | int | 店铺 ID |
| `data.customervips[].title` | string | 会员等级名称 |
| `data.customervips[].level` | int | 会员等级（数值） |
| `data.customervips[].rate` | int | 折扣比率 |
| `data.customervips[].status` | int | 状态（均为 1 开启） |
| `data.customervips[].created_at` | string | 创建时间 |
| `data.customervips[].updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. 该接口只返回**状态为开启（status=1）**的会员等级，用于下拉条选择或前台展示。
2. 如需查看全部会员等级（含关闭的），使用 [会员等级-列表](./list.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-customervip/enable-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
