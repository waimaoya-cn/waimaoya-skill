# 下载文件-列表

> 路径：`GET /api/skill/base-download/list`
> 得到文件列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |
| `type` | int | 否 | 文件类型，对应 [文件-类型](./types.md) 返回的 `type_code`，如 `4` 表示 excel |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 68286,
                "name": "d74b93b1f7dbc5281c21e2b116f500d7.txt",
                "type": 4,
                "app": 2,
                "ext": "txt",
                "size": 1673692,
                "md5": "de544dce6373da6317838e7631b8453a",
                "year": 2026,
                "month": 8,
                "note": "",
                "path": "/file_upload/15/excel/2026/08/01/d74b93b1f7dbc5281c21e2b116f500d7.txt",
                "width": 0,
                "height": 0,
                "ratio": "0.00",
                "group_type": "file_upload",
                "shop_id": 15,
                "created_at": "2026-08-01 18:37:17",
                "updated_at": "2026-08-01 18:37:17",
                "remote_id": 0
            },
            {
                "id": 21358,
                "name": "2d2da499cf295b4310dd17db5e151ac5.txt",
                "type": 4,
                "app": 2,
                "ext": "txt",
                "size": 183,
                "md5": "5433a3fc6263a4d545ee81729558d833",
                "year": 2023,
                "month": 3,
                "note": "",
                "path": "/file_upload/15/excel/2023/03/08/2d2da499cf295b4310dd17db5e151ac5.txt",
                "width": 0,
                "height": 0,
                "ratio": "0.00",
                "group_type": "file_upload",
                "shop_id": 15,
                "created_at": "2023-03-08 16:47:44",
                "updated_at": "2023-03-08 16:47:44",
                "remote_id": 0
            }
        ],
        "total": 9,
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
| `data.list` | array | 文件列表 |
| `data.list[].id` | int | 文件 id |
| `data.list[].name` | string | 文件名称 |
| `data.list[].type` | int | 文件类型，对应 [文件-类型](./types.md) 返回的 `type_code` |
| `data.list[].app` | int | 应用类型 |
| `data.list[].ext` | string | 文件扩展名 |
| `data.list[].size` | int | 文件大小（字节） |
| `data.list[].md5` | string | 文件的 md5 值 |
| `data.list[].year` | int | 上传年份 |
| `data.list[].month` | int | 上传月份 |
| `data.list[].note` | string | 备注 |
| `data.list[].path` | string | 文件路径。如果不是 http 开头，可以通过 api：[得到网站基础URL](../shop-info/site_base_url.md) 的返回值：`attachment_url`，拼接得到文件的完整 url（若路径本身以 `http` 开头则无需拼接） |
| `data.list[].width` | int | 图片宽度 |
| `data.list[].height` | int | 图片高度 |
| `data.list[].ratio` | string | 宽高比 |
| `data.list[].group_type` | string | 分组类型 |
| `data.list[].shop_id` | int | 店铺 id |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].remote_id` | int | 远程 id |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `type` 参数（文件类型）与返回的 `data.list[].type` 字段，均对应 [文件-类型](./types.md) 返回的 `type_code`。
2. 返回的 `path` 如果不是 http 开头，可以通过 api：[得到网站基础URL](../shop-info/site_base_url.md) 的返回值：`attachment_url`，拼接得到文件的完整 url（若路径本身以 `http` 开头则无需拼接）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base-download/list?pageNum=1&pageSize=10&type=4' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
