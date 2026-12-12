# 商品说明文件下载-详细

> 路径：`GET /api/skill/addons-proddlfile/info`
> 获取某个下载文件的完整配置信息，包括：前台展示用的标签页名称、标题、描述，以及里面包含哪些下载文件（`file_info` 数组）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 下载文件 id，从 [商品说明文件下载-列表](./list.md) 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 12,
        "shop_id": 15,
        "name": "下载文件",
        "status": 1,
        "tab_name": {
            "name": "file download",
            "language": {
                "cn": "文件下载"
            }
        },
        "title": {
            "name": "test",
            "language": {
                "cn": "测试1"
            }
        },
        "description": {
            "name": "test",
            "language": {
                "cn": "测试2"
            }
        },
        "file_info": [
            {
                "file_path": "/file_upload/15/image/2023/09/16/e47bb3790c40a5bbc6fdbf9489a5e8cb.png",
                "button": {
                    "name": "Download",
                    "language": {
                        "cn": "下载1"
                    }
                },
                "title": {
                    "name": "name",
                    "language": {
                        "cn": "姓名1"
                    }
                },
                "descrition": {
                    "name": "desc",
                    "language": {
                        "cn": "描述1"
                    }
                },
                "show_image": "/product/15/image/2025/08/14/72d3d9482445d363e9353197d7189e19.jpeg",
                "file_type": 1,
                "type": 1
            },
            {
                "file_path": "/file_upload/15/excel/2024/11/09/6a29fb3160c1afb196fa10ee1a48cb9b.txt",
                "button": {
                    "name": "Download",
                    "language": []
                },
                "title": {
                    "name": "name2",
                    "language": []
                },
                "descrition": {
                    "name": "desc2",
                    "language": []
                },
                "show_image": "/product/15/image/2025/08/14/1f38d24c09c72e07704ba69718d9e13f.jpeg",
                "file_type": 1,
                "type": 4
            }
        ],
        "created_at": "2024-11-16 13:25:25",
        "updated_at": "2025-10-31 14:20:21"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 下载文件 id |
| `data.shop_id` | int | 店铺 id |
| `data.name` | String | 下载文件名称（后台查看用） |
| `data.status` | int | 状态：`1` 开启，`2` 关闭 |
| `data.tab_name` | Object | 标签页名称（前台商品详情页 tab 上显示的文字），支持多语言 |
| `data.title` | Object | 内容部分的标题，支持多语言 |
| `data.description` | Object | 内容部分的描述文字，支持多语言 |
| `data.file_info` | Array | 下载文件详细信息（一个下载文件里可以包含多个文件），见下方「file_info 字段说明」 |
| `data.created_at` | String | 创建时间 |
| `data.updated_at` | String | 更新时间 |
| `file_path` | String | 下载文件的路径。如果不是 http 开头的完整地址，需要通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接成完整 url |
| `button` | Object | 下载按钮上显示的文字，支持多语言 |
| `title` | Object | 这个文件的标题，支持多语言 |
| `descrition` | Object | 这个文件的描述，支持多语言 |
| `show_image` | String | 这个文件的展示图片 |
| `file_type` | int | 文件类型 |
| `type` | int | 文件类型（int），对应 [下载文件-列表](../base-download/list.md) 返回的 `type` 字段 |
| `name` | String | 默认语言下的文字内容 |
| `language` | Object | 各语言的翻译文字。key 是语言代码（如 `cn` 简体中文），value 是对应语言的文字；没有翻译时是空对象 `{}` |

### file_info 字段说明

`file_info` 数组里的每个元素，代表一个可下载的文件，字段如下：

| 字段 | 类型 | 说明 |
|------|------|------|
| `file_path` | String | 下载文件的路径。如果不是 http 开头的完整地址，需要通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接成完整 url |
| `button` | Object | 下载按钮上显示的文字，支持多语言 |
| `title` | Object | 这个文件的标题，支持多语言 |
| `descrition` | Object | 这个文件的描述，支持多语言 |
| `show_image` | String | 这个文件的展示图片 |
| `file_type` | int | 文件类型 |
| `type` | int | 文件类型（int），对应 [下载文件-列表](../base-download/list.md) 返回的 `type` 字段 |

### 多语言文字结构

`tab_name`、`title`、`description`、`button`、`descrition` 都是多语言文字结构：

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | String | 默认语言下的文字内容 |
| `language` | Object | 各语言的翻译文字。key 是语言代码（如 `cn` 简体中文），value 是对应语言的文字；没有翻译时是空对象 `{}` |

多语言说明详看：[店铺支持的多语言列表](../shop-info/languages.md)

## 注意
1. `file_path` 如果不是 http 开头，需要通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接成完整 url 才能访问。
2. `type`（文件类型）对应 [下载文件-列表](../base-download/list.md) 返回的 `type` 字段。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-proddlfile/info?id=12' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
