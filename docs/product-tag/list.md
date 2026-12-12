# WaiMaoYa-商品Tag-列表

> 路径：`GET /api/skill/product-tag/list`
> 分页获取商品 Tag 列表，支持按 Tag 名称模糊搜索、按首字母搜索

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 `1` 开始。不传时使用系统默认值 |
| `pageSize` | int | 否 | 每页数量。不传时使用系统默认值 |
| `title` | string | 否 | Tag 名称，支持 like 模糊搜索 |
| `first_letter` | string | 否 | Tag 首字母搜索。譬如值为 `b`，代表 Tag 名称首字母为 b 的 Tag |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 221,
                "shop_id": 15,
                "title": "bikini",
                "first_letter": "b",
                "created_at": "2026-06-16 20:00:56",
                "updated_at": "2026-06-16 20:00:56"
            }
        ],
        "total": 1,
        "pageSize": 10,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | array[object] | Tag 列表 |
| `data.list[].id` | int | Tag ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | Tag 名称 |
| `data.list[].first_letter` | string | Tag 首字母 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | Tag 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `pageNum` 从 `1` 开始，`pageSize` 为每页条数，两者均可选，缺省时使用系统默认分页。
2. `title` 为模糊搜索（like），`first_letter` 为精确首字母匹配，两个条件可同时使用。
3. `first_letter` 的值对应 Tag 名称首字母，例如 `b` 表示 Tag 名称以 `b` 开头的所有 Tag。
4. Tag 名称统一以小写保存，`first_letter` 存小写字母；非英文字母开头（中文、数字、符号等）的 Tag，其 `first_letter` 固定为 `#`，可按 `first_letter=#` 查询。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/product-tag/list?pageNum=1&pageSize=10&title=bikini&first_letter=b' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
