# URL重定向-列表

> 路径：`GET /api/skill/redirect/list`
> 此接口用于获取 URL 重定向列表，支持按类型、URL、创建时间等条件筛选和分页。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | int | 否 | 重定向类型。`1` = 商品，`2` = 商品专辑，`3` = 自定义页面，`4` = 博客文章，`5` = 博客专辑，`10` = 手动添加 |
| `url` | string | 否 | 对 `path` 和 `target` 字段进行 LIKE 模糊搜索，OR 条件，满足任一即可 |
| `created_at_begin` | string | 否 | 创建时间区间 - 开始时间，格式 `YYYY-MM-DD HH:mm:ss` |
| `created_at_end` | string | 否 | 创建时间区间 - 结束时间，格式 `YYYY-MM-DD HH:mm:ss` |
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页条数，默认 20 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 487,
                "shop_id": 15,
                "path": "/blog/waimaoya-article-3-rg1clqpa",
                "target": "/blog/waimaoya-article-3-m49fsg6u",
                "updated_at": "2026-05-11 17:57:42",
                "created_at": "2026-05-11 17:57:42",
                "type": 4,
                "o_id": 473
            }
        ],
        "total": 143,
        "pageSize": 20,
        "totalPage": 8
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.list` | Array[Object] | 重定向列表 |
| `data.total` | int | 重定向总数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |
| `id` | int | 重定向记录 ID |
| `shop_id` | int | 店铺 ID |
| `path` | string | 要重定向的旧路径。当用户访问此路径时，将被重定向到 `target` |
| `target` | string | 重定向的目标路径。站内路径（以 `/` 开头） |
| `type` | int | 重定向类型。`1` = 商品，`2` = 商品专辑，`3` = 自定义页面，`4` = 博客文章，`5` = 博客专辑，`10` = 手动添加 |
| `o_id` | int | 对应的实体 ID。系统自动添加的重定向才有值（如 type=1 时为商品 ID），手动添加的重定向值为 `0` |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 最后更新时间 |

## 注意
1. `url` 参数对 `path` 和 `target` 同时进行模糊搜索，OR 条件，匹配任一个即返回
2. `type = 10` 为手动添加的重定向，其 `o_id` 为 `0`
3. `type = 1~5` 为重定向类型对应商品、商品专辑、自定义页面、博客文章、博客专辑，这类由系统自动生成，`o_id` 为对应实体的 ID
4. 示例返回数据仅供参考，实际列表条数以调用时为准

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/redirect/list?type=&pageNum=1&pageSize=20&url=&created_at_begin=&created_at_end=' \
--header 'skill-access-token: {your-skill-access-token}'
```

## 补充说明（实测/建议）
1. > ⚠️ 时间区间需**成对传入**（`created_at_begin` + `created_at_end`），单独传一个不生效。