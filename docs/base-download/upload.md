# 下载文件-上传文件

> 路径：`POST /api/skill/base-download/upload`
> 选择本地文件，进行文件的上传。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `files` | File | 是 | 要上传的本地文件，通过 `@` 指定本地文件路径 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "files": [
            "/file_upload/15/excel/2026/08/01/d74b93b1f7dbc5281c21e2b116f500d7.txt"
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.files` | array | 上传成功后返回的文件路径数组 |

## 注意
1. 返回值 `files`：如果不是 http 开头，可以通过 api：[得到网站基础URL](../shop-info/site_base_url.md) 的返回值：`attachment_url`，拼接得到文件的完整 url（若路径本身以 `http` 开头则无需拼接）。
2. 上传成功后可调用 [下载文件-列表](./list.md) 查看文件列表。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/base-download/upload' \
--header 'skill-access-token: {your-skill-access-token}' \
--form 'files=@"/path/to/your/local/file.txt"'
```
