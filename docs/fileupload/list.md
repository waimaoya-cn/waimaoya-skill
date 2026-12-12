# 文件上传助手-列表

> 路径：`GET /api/skill/addons-fileupload/list`
> 分页获取已上传的文件列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |
| `type` | int | 否 | 文件类型过滤：按返回字段 `type` 值过滤，如 1=图片、6=pdf |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 49845,
        "name": "6ab4f060d429cfdc20164a0306694d80.pdf",
        "type": 6,
        "app": 2,
        "ext": "pdf",
        "size": 167480,
        "md5": "d1fe7328d94b4ac324ff367aa2dba49d",
        "year": 2026,
        "month": 5,
        "note": "",
        "path": "/file_upload/15/pdf/2026/05/01/6ab4f060d429cfdc20164a0306694d80.pdf",
        "width": 0,
        "height": 0,
        "ratio": "0.00",
        "group_type": "file_upload",
        "shop_id": 15,
        "created_at": "2026-05-01 22:30:45",
        "updated_at": "2026-05-01 22:30:45",
        "remote_id": 0
      }
    ],
    "total": 55,
    "pageSize": 2,
    "totalPage": 28
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 文件数组 |
| `data.list[].id` | int | 文件 ID |
| `data.list[].name` | string | 文件名 |
| `data.list[].type` | int | 文件类型 |
| `data.list[].app` | int | 应用类型 |
| `data.list[].ext` | string | 文件扩展名（如 pdf、png） |
| `data.list[].size` | int | 文件大小（字节） |
| `data.list[].md5` | string | 文件 MD5 值 |
| `data.list[].year` | int | 上传年份 |
| `data.list[].month` | int | 上传月份 |
| `data.list[].note` | string | 备注 |
| `data.list[].path` | string | 文件路径（上传后得到的 URL 链接，拼接 public url 得到完整地址） |
| `data.list[].width` | int | 图片宽度（非图片为 0） |
| `data.list[].height` | int | 图片高度（非图片为 0） |
| `data.list[].ratio` | string | 图片宽高比（非图片为 0.00） |
| `data.list[].group_type` | string | 分组类型（如 file_upload） |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].remote_id` | int | 远程 ID |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `path` 为文件路径（相对路径）。如果文件值不是 http 开头，那么可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 接口，获取返回值 `api_base_url`，拼接得到文件的完整 url。
2. 支持的文件格式：图片（gif、jpg、png、webp、ico）、文本类（doc、docx、xls、xlsx、csv、txt、pdf）、音频（mp3）、视频（MP4、mov）、压缩包（zip）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-fileupload/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
