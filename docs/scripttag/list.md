# 自定义代码-列表

> 路径：`GET /api/skill/addons-scripttag/list`
> 分页获取自定义代码列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始。不传返回全部代码 |
| `pageSize` | int | 否 | 每页数量。不传返回全部代码 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 13,
        "shop_id": 15,
        "status": 2,
        "title": "账户中心",
        "script": "11122233",
        "target_page_type": 2,
        "target_page_value": [
          "account"
        ],
        "position": 2,
        "created_at": "2026-04-13 18:20:48",
        "updated_at": "2026-04-13 18:20:48"
      },
      {
        "id": 12,
        "shop_id": 15,
        "status": 2,
        "title": "全部页面-底部",
        "script": "<div style=\"position: fixed; bottom: 0px;\">...html代码...</div>",
        "target_page_type": 1,
        "target_page_value": [],
        "position": 2,
        "created_at": "2025-10-18 08:06:49",
        "updated_at": "2025-11-17 17:47:35"
      },
      {
        "id": 11,
        "shop_id": 15,
        "status": 2,
        "title": "搜索页面",
        "script": "<script>\nalert('搜索页面')\n</script>",
        "target_page_type": 2,
        "target_page_value": [
          "search"
        ],
        "position": 1,
        "created_at": "2025-10-17 17:47:43",
        "updated_at": "2025-10-18 08:06:03"
      },
      {
        "id": 10,
        "shop_id": 15,
        "status": 2,
        "title": "全部页面-顶部",
        "script": "<script>\nalert('全部页面-顶部')\n</script>",
        "target_page_type": 1,
        "target_page_value": [],
        "position": 1,
        "created_at": "2025-01-05 15:34:19",
        "updated_at": "2025-10-18 08:06:22"
      },
      {
        "id": 9,
        "shop_id": 15,
        "status": 2,
        "title": "21212",
        "script": "<script>\n\nalert(1);\n</script>",
        "target_page_type": 2,
        "target_page_value": [
          "collection"
        ],
        "position": 2,
        "created_at": "2024-12-17 15:38:26",
        "updated_at": "2024-12-17 15:39:18"
      },
      {
        "id": 8,
        "shop_id": 15,
        "status": 2,
        "title": "首页",
        "script": "<meta/><meta/><meta/><meta/>",
        "target_page_type": 2,
        "target_page_value": [
          "home"
        ],
        "position": 1,
        "created_at": "2022-11-04 23:16:17",
        "updated_at": "2022-11-04 23:25:59"
      },
      {
        "id": 7,
        "shop_id": 15,
        "status": 2,
        "title": "代码名称",
        "script": "collectionConfirm(formData) {...}",
        "target_page_type": 2,
        "target_page_value": [
          "collection",
          "blog_collection"
        ],
        "position": 2,
        "created_at": "2022-08-11 15:47:44",
        "updated_at": "2022-08-11 15:48:47"
      },
      {
        "id": 6,
        "shop_id": 15,
        "status": 2,
        "title": "123456789",
        "script": "<script> alert(1);</script>",
        "target_page_type": 2,
        "target_page_value": [
          "cart",
          "collection",
          "home",
          "blog_collection"
        ],
        "position": 2,
        "created_at": "2022-08-03 16:23:04",
        "updated_at": "2022-08-11 15:46:04"
      },
      {
        "id": 4,
        "shop_id": 15,
        "status": 2,
        "title": "44444",
        "script": "<script> alert(1);</script>",
        "target_page_type": 1,
        "target_page_value": [],
        "position": 1,
        "created_at": "2022-08-03 16:22:41",
        "updated_at": "2022-08-04 17:27:17"
      },
      {
        "id": 2,
        "shop_id": 15,
        "status": 2,
        "title": "https://clarity.microsoft.com/",
        "script": "<script type=\"text/javascript\">...(Microsoft Clarity 统计代码)...</script>",
        "target_page_type": 1,
        "target_page_value": [],
        "position": 2,
        "created_at": "2022-08-03 16:22:40",
        "updated_at": "2024-10-22 16:05:44"
      }
    ],
    "total": 10,
    "pageSize": 20,
    "totalPage": 1
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 自定义代码数组 |
| `data.list[].id` | int | 自定义代码 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].title` | string | 代码名称 |
| `data.list[].script` | string | js 代码部分（保存时需外层加上 `<script>` 标签） |
| `data.list[].target_page_type` | int | 触发页面类型：1全部页面，2指定页面 |
| `data.list[].target_page_value` | array | 指定页面类型数组（target_page_type=2 时有效），通过 [页面类型列表](../shop-info/page_types.md) 获取 |
| `data.list[].position` | int | 代码位置：1顶部，2底部 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `script` 字段为完整的 js/html 代码内容，示例中较长的 HTML 代码已省略展示，实际返回为完整内容。
2. `target_page_value` 的页面类型值通过 [页面类型列表](../shop-info/page_types.md) 获取（如 account、search、collection、home、cart、blog_collection 等）。
3. 列表接口分页参数 `pageNum`、`pageSize` 为选填，不传返回全部代码。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-scripttag/list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
