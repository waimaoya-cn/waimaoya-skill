# 文件-类型

> 路径：`GET /api/skill/base-download/get-file-types`
> 得到文件类型列表。返回的文件类型 `type_code`，用于 [下载文件-列表](./list.md) 接口的 `type` 参数过滤文件类型。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "type_code": "1",
            "text": "文件类型-图片",
            "code": "image"
        },
        {
            "type_code": "2",
            "text": "文件类型-音频",
            "code": "audio"
        },
        {
            "type_code": "3",
            "text": "文件类型-视频",
            "code": "video"
        },
        {
            "type_code": "4",
            "text": "文件类型-excel",
            "code": "excel"
        },
        {
            "type_code": "5",
            "text": "文件类型-ico",
            "code": "ico"
        },
        {
            "type_code": "6",
            "text": "文件类型-pdf",
            "code": "pdf"
        },
        {
            "type_code": "7",
            "text": "文件类型-doc",
            "code": "doc"
        },
        {
            "type_code": "8",
            "text": "文件类型-zip",
            "code": "zip"
        },
        {
            "type_code": "9",
            "text": "文件类型-csv",
            "code": "csv"
        }
    ],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 文件类型列表 |
| `data[].type_code` | string | 文件类型编码（字符串，如 `"1"`），用于 [下载文件-列表](./list.md) 接口的 `type` 参数（传数字，如 `type=4`） |
| `data[].text` | string | 文件类型的文字描述，如：文件类型-图片 |
| `data[].code` | string | 文件类型的代码，如：`image`、`audio` |

## 注意
1. 返回的文件类型 `type_code` 与 [下载文件-列表](./list.md) 返回的 `data.list[].type` 字段对应。
2. 文件类型汇总：`1` 图片（image）、`2` 音频（audio）、`3` 视频（video）、`4` excel、`5` ico、`6` pdf、`7` doc、`8` zip、`9` csv。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/base-download/get-file-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
