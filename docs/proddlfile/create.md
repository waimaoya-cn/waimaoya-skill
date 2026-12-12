# 商品说明文件下载-创建

> 路径：`POST /api/skill/addons-proddlfile/create`
> 新建一个「商品说明文件下载」。创建时需要设置：前台展示的名称、标题、描述，以及要提供下载的文件列表（`file_info`）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 状态：`1` 开启，`2` 关闭 |
| `name` | String | 是 | 下载文件名称（后台查看用） |
| `tab_name` | Object | 是 | 标签页名称（前台商品详情页 tab 显示的文字），支持多语言 |
| `title` | Object | 是 | 内容部分的标题，支持多语言 |
| `description` | Object | 是 | 内容部分的描述，支持多语言 |
| `file_info` | Array | 是 | 下载文件详细信息（可包含多个文件），见下方「file_info 字段说明」 |
| `file_path` | String | 是 | 文件的路径。获取方式：先通过 [下载文件-上传文件](../base-download/upload.md) 上传文件，再通过 [下载文件-列表](../base-download/list.md) 拿到文件路径 |
| `button` | Object | 是 | 下载按钮上显示的文字，支持多语言 |
| `title` | Object | 是 | 这个文件的标题，支持多语言 |
| `descrition` | Object | 是 | 这个文件的描述，支持多语言 |
| `show_image` | String | 否 | 展示图片。通过 [图片-上传图片](../base-images/upload.md) 上传得到图片 path，或直接填写 http 开头的网络图片地址 |
| `type` | int | 是 | 文件类型，对应 [下载文件-列表](../base-download/list.md) 返回的 `type` 字段 |
| `name` | String | 否 | 默认语言下的文字内容 |
### file_info 字段说明

`file_info` 数组里的每个元素，代表一个可下载的文件：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `file_path` | String | 是 | 文件的路径。获取方式：先通过 [下载文件-上传文件](../base-download/upload.md) 上传文件，再通过 [下载文件-列表](../base-download/list.md) 拿到文件路径 |
| `button` | Object | 是 | 下载按钮上显示的文字，支持多语言 |
| `title` | Object | 是 | 这个文件的标题，支持多语言 |
| `descrition` | Object | 是 | 这个文件的描述，支持多语言 |
| `show_image` | String | 否 | 展示图片。通过 [图片-上传图片](../base-images/upload.md) 上传得到图片 path，或直接填写 http 开头的网络图片地址 |
| `type` | int | 是 | 文件类型，对应 [下载文件-列表](../base-download/list.md) 返回的 `type` 字段 |

### 多语言文字结构

`tab_name`、`title`、`description`、`button`、`descrition` 都是多语言文字结构：

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | String | 默认语言下的文字内容 |
| `language` | Object | 各语言的翻译文字。key 是语言代码（如 `cn` 简体中文），value 是对应语言的文字；没有翻译时是空对象 `{}` |

多语言说明详看：[店铺支持的多语言列表](../shop-info/languages.md)

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "status": 1,
        "name": "下载文件",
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
                "file_path": "/file_upload/15/pdf/2026/05/01/3510844eb5d332e593b961c03655a650.pdf",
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
                "show_image": "/diy/15/image/2026/07/29/16ff40684b84084ab890066ef50a540b.webp",
                "type": 6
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
                "show_image": "/diy/15/image/2026/07/29/961db00b70f0243587dc7b69d59bc567.webp",
                "type": 4
            }
        ],
        "created_at": "2026-08-01 18:17:58",
        "updated_at": "2026-08-01 18:17:58",
        "id": 13
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 创建成功后返回的下载文件 id（后续更新、删除、关联商品都要用到） |
| `data` | Object | 创建成功后返回的完整数据（与请求参数结构一致，并附带 `id`、`created_at`、`updated_at`） |

## 注意
1. **文件路径 `file_path` 怎么来**：先通过 [下载文件-上传文件](../base-download/upload.md) 上传文件，再通过 [下载文件-列表](../base-download/list.md) 拿到文件路径。
2. **展示图片 `show_image` 怎么来**：通过 [图片-上传图片](../base-images/upload.md) 上传得到图片 path，或直接填写 http 开头的网络图片地址。
3. **文件类型 `type` 怎么来**：对应 [下载文件-列表](../base-download/list.md) 返回的 `type` 字段。
4. `file_path` 如果不是 http 开头，需要通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接成完整 url 才能访问。
5. 创建成功后，可以用 [商品说明文件下载-更新商品](./add-and-delete-product.md) 把这个下载文件关联到商品上。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-proddlfile/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "name": "下载文件",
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
            "file_path": "/file_upload/15/pdf/2026/05/01/3510844eb5d332e593b961c03655a650.pdf",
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
            "show_image": "/diy/15/image/2026/07/29/16ff40684b84084ab890066ef50a540b.webp",
            "type": 6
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
            "show_image": "/diy/15/image/2026/07/29/961db00b70f0243587dc7b69d59bc567.webp",
            "type": 4
        }
    ],
    "name": "下载文件"
}'
```

## 补充说明（实测/建议）

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `descrition` | Object | 是 | 文件描述（多语言）⚠️官方字段名就是 `descrition`（少个 p） |