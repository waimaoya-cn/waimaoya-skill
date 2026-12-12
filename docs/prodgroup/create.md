# WaiMaoYa-插件-商品组-创建

> 路径：`POST /api/skill/addons-prodgroup/create`
> 创建一个新的商品组。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 状态。`1` 开启，`2` 关闭 |
| `show_type` | int | 是 | 展示方式。`1` 文字，`2` 使用商品主图 |
| `group_name` | String | 是 | 组名称，主要用于后台查看 |
| `title` | Object | 是 | 标题，支持多语言格式。`name` 为默认值，`lang_params` 为各语言翻译。用于前台商城商品详情页显示商品组信息部分的标题 |
| `is_need_popup` | int | 是 | 商品组说明信息开关。`1` 开启，`2` 关闭 |
| `popup_link_text` | Object | 否 | 商品组说明信息-锚文本，支持多语言格式。当 `is_need_popup=1` 时必填。前台商城商品详情页右侧显示的锚文本文字 |
| `popup_content` | Object | 否 | 商品组说明信息-详细内容。当 `is_need_popup=1` 时必填。详细子字段见下文 |
| `url_type` | int | 是 | 链接类型 code。取值详见下表 |
| `url_value` | String | 是 | 链接值 |
| `object_id` | int | 否 | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `object_title` | String | 否 | 对应实体的标题 |

### 链接选择器字段说明

`popup_link`、`button_1_link`、`button_2_link` 均为链接选择器对象：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `url_type` | int | 是 | 链接类型 code。取值详见下表 |
| `url_value` | String | 是 | 链接值 |
| `object_id` | int | 否 | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `object_title` | String | 否 | 对应实体的标题 |

### url_type 类型枚举

| code | 类型 | url 格式 | 说明 |
|------|------|----------|------|
| `1` | 首页 | `/` | 网站首页 |
| `2` | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| `3` | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| `4` | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| `5` | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| `6` | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| `7` | 查询订单 | `/account/order-query` | 固定页面 |
| `8` | 自定义 URL | （手动输入） | 可输入任意 URL |
| `9` | Contacts | `/contacts` | 联系我们 |
| `10` | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| `11` | 商品评论页 | `/review/all` | 所有评论 |
| `12` | 专辑列表页 | `/collections` | 专辑列表入口 |

> 完整链接类型信息可通过 [菜单-Url选择器](../menu/url-select.md) 获取。

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `popup_content.open_type` | int | 是 | 详细内容展示方式。`1` 弹窗展示，`2` 跳转链接（浏览器新 tab 打开） |
| `popup_content.link_open_type` | int | 否 | 链接打开类型。当 `open_type=2` 时必填。`1` 当前页面打开，`2` 浏览器新 tab 打开 |
| `popup_content.image` | String | 否 | 展示图片路径。当 `open_type=1` 时必填。图片上传使用 [图片-上传图片](../base-images/upload.md) |
| `popup_content.content` | Object | 否 | 文字内容，支持多语言格式。当 `open_type=1` 时必填 |
| `popup_content.popup_link` | Object | 否 | 跳转链接，值为链接选择器对象。当 `open_type=2` 时必填 |
| `popup_content.button_1` | Object | 否 | 按钮1的文字，支持多语言格式。当 `open_type=1` 时选填 |
| `popup_content.button_1_link` | Object | 否 | 按钮1对应的链接，值为链接选择器对象。当 `open_type=1` 时选填 |
| `popup_content.button_2` | Object | 否 | 按钮2的文字，支持多语言格式。当 `open_type=1` 时选填 |
| `popup_content.button_2_link` | Object | 否 | 按钮2对应的链接，值为链接选择器对象。当 `open_type=1` 时选填 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "status": 1,
        "group_name": "后台显示的商品组名称",
        "show_type": 1,
        "title": {
            "name": "fashion",
            "lang_params": {
                "cn": "时尚",
                "en": "fashion"
            }
        },
        "is_need_popup": 1,
        "popup_link_text": {
            "name": "fashion product",
            "lang_params": []
        },
        "popup_content": {
            "open_type": 1,
            "link_open_type": 1,
            "image": "/diy/15/image/2026/07/29/16ff40684b84084ab890066ef50a540b.webp",
            "content": {
                "name": "fashion product show you",
                "lang_params": {
                    "cn": "时尚商品展示给你"
                }
            },
            "popup_link": {
                "url_type": "",
                "url_value": "",
                "object_id": "",
                "object_title": ""
            },
            "button_1": {
                "name": "product detail 1",
                "lang_params": {
                    "cn": "商品详细1"
                }
            },
            "button_1_link": {
                "url_type": 6,
                "url_value": "/pages/robot-vacuum-cleaner",
                "object_id": 893,
                "object_title": "Robot Vacuum Cleaner"
            },
            "button_2": {
                "name": "product detail 2",
                "lang_params": {
                    "cn": "商品详细2"
                }
            },
            "button_2_link": {
                "url_type": 6,
                "url_value": "/pages/company-business-introduction",
                "object_id": 889,
                "object_title": "Company Business Introduction"
            }
        },
        "created_at": "2026-07-30 11:42:55",
        "updated_at": "2026-07-30 11:42:55",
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
| `data.id` | int | 新创建的商品组 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态 |
| `data.show_type` | int | 展示方式 |
| `data.group_name` | String | 组名称 |
| `data.title` | Object | 标题（多语言格式） |
| `data.is_need_popup` | int | 商品组说明信息开关 |
| `data.popup_link_text` | Object | 锚文本（多语言格式） |
| `data.popup_content` | Object | 商品组说明信息-详细内容 |
| `data.created_at` | String | 创建时间 |
| `data.updated_at` | String | 更新时间 |

## 附加表格（枚举/配置）

| code | 类型 | url 格式 | 说明 |
|------|------|----------|------|
| `1` | 首页 | `/` | 网站首页 |
| `2` | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| `3` | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| `4` | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| `5` | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| `6` | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| `7` | 查询订单 | `/account/order-query` | 固定页面 |
| `8` | 自定义 URL | （手动输入） | 可输入任意 URL |
| `9` | Contacts | `/contacts` | 联系我们 |
| `10` | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| `11` | 商品评论页 | `/review/all` | 所有评论 |
| `12` | 专辑列表页 | `/collections` | 专辑列表入口 |

## 注意
1. 创建成功后返回完整的商品组数据，包括自动生成的 `id`。
2. 多语言字段格式：`name` 为默认语言值，`lang_params` 中的 key 为语言 code。
3. 系统语言 code 列表通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
4. 创建商品组后，可通过 [商品组-添加商品](./add-product.md) 向商品组中添加商品。
5. 图片上传使用 [图片-上传图片](../base-images/upload.md)，传入返回的图片相对路径。相对路径的完整 URL = `base_image_url` + 相对路径。`base_image_url` 通过 [获取店铺基本信息](../shop-info/init.md) 获取。
6. 链接选择器各字段说明详见 [商品组-详细](./info.md) 中的完整枚举。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodgroup/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "show_type": 1,
    "group_name": "后台显示的商品组名称",
    "title": {
        "name": "fashion",
        "lang_params": {
            "cn": "时尚",
            "en": "fashion"
        }
    },
    "is_need_popup": 1,
    "popup_link_text": {
        "name": "fashion product",
        "lang_params": {}
    },
    "popup_content": {
        "open_type": 1,
        "link_open_type": 1,
        "image": "/diy/15/image/2026/07/29/16ff40684b84084ab890066ef50a540b.webp",
        "content": {
            "name": "fashion product show you",
            "lang_params": {
                "cn": "时尚商品展示给你"
            }
        },
        "popup_link": {
            "url_type": "",
            "url_value": "",
            "object_id": "",
            "object_title": ""
        },
        "button_1": {
            "name": "product detail 1",
            "lang_params": {
                "cn": "商品详细1"
            }
        },
        "button_1_link": {
            "url_type": 6,
            "url_value": "/pages/robot-vacuum-cleaner",
            "object_id": 893,
            "object_title": "Robot Vacuum Cleaner"
        },
        "button_2": {
            "name": "product detail 2",
            "lang_params": {
                "cn": "商品详细2"
            }
        },
        "button_2_link": {
            "url_type": 6,
            "url_value": "/pages/company-business-introduction",
            "object_id": 889,
            "object_title": "Company Business Introduction"
        }
    }
}'
```

## 补充说明（实测/建议）
1. > body 较大含多语言/HTML，建议 `--data` 文件提交。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `popup_content` | Object | 条件 | 说明详细内容，`is_need_popup=1` 时必填；`is_need_popup=2` 时可**完全省略**（实测确认） |