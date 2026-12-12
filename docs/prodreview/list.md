# 商品评论汇总-评论菜单-列表

> 路径：`GET /api/skill/addons-prodreview/list`
> 分页获取商品评论汇总的评论菜单列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始。不传返回全部菜单 |
| `pageSize` | int | 否 | 每页数量。不传返回全部菜单 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 18,
        "shop_id": 15,
        "title": {
          "name": " ACCESSORIES & SHOES",
          "lang_params": {
            "cn": " ACCESSORIES & SHOES 中文"
          }
        },
        "status": 1,
        "collection_ids": [
          155
        ],
        "created_at": "2024-10-28 15:04:26",
        "updated_at": "2024-10-30 15:01:11"
      },
      {
        "id": 17,
        "shop_id": 15,
        "title": {
          "name": "FLOWER GIRL",
          "lang_params": []
        },
        "status": 1,
        "collection_ids": [
          196
        ],
        "created_at": "2024-10-28 15:04:15",
        "updated_at": "2024-10-28 15:04:15"
      }
    ],
    "total": 9,
    "pageSize": 2,
    "totalPage": 5
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 评论菜单数组 |
| `data.list[].id` | int | 评论菜单 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | object | 菜单名称，多语言字段 |
| `data.list[].title.name` | string | 菜单名称默认语言内容 |
| `data.list[].title.lang_params` | object | 多语言参数 |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].collection_ids` | array | 关联的专辑 id 数组 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `collection_ids` 为专辑 id 数组，专辑列表可通过 [商品专辑-列表](../collections/list.md) 获取。
2. 菜单详情通过 [商品评论汇总-评论菜单-详情](./info.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodreview/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
