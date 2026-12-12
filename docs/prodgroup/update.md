# WaiMaoYa-插件-商品组-更新

> 路径：`POST /api/skill/addons-prodgroup/update`
> 更新指定商品组的信息，为全量更新。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 商品组 ID |
| `status` | int | 是 | 状态。`1` 开启，`2` 关闭 |
| `show_type` | int | 是 | 展示方式。`1` 文字，`2` 使用商品主图 |
| `group_name` | String | 是 | 组名称，主要用于后台查看 |
| `title` | Object | 是 | 标题，支持多语言格式。`name` 为默认值，`lang_params` 为各语言翻译 |
| `is_need_popup` | int | 是 | 商品组说明信息开关。`1` 开启，`2` 关闭 |
| `popup_link_text` | Object | 否 | 商品组说明信息-锚文本，支持多语言格式。当 `is_need_popup=1` 时必填 |
| `popup_content` | Object | 否 | 商品组说明信息-详细内容。当 `is_need_popup=1` 时必填。详细子字段参见 [商品组-创建](./create.md) 中的完整说明 |
| `url_type` | int | 是 | 链接类型 code |
| `url_value` | String | 是 | 链接值 |
| `object_id` | int | 否 | 链接类型对应的实体 ID |
| `object_title` | String | 否 | 对应实体的标题 |

### 链接选择器字段说明

`popup_link`、`button_1_link`、`button_2_link` 均为链接选择器对象：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `url_type` | int | 是 | 链接类型 code |
| `url_value` | String | 是 | 链接值 |
| `object_id` | int | 否 | 链接类型对应的实体 ID |
| `object_title` | String | 否 | 对应实体的标题 |

完整链接类型枚举详见 [商品组-详细](./info.md) 中的 url_type 类型表。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 13,
        "shop_id": 15,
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
        "updated_at": "2026-07-30 11:42:55"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 商品组 ID |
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

## 注意
1. 更新为**全量更新**，需要传入所有必填字段（即使不修改的字段也需传入当前值）。
2. `id` 为必填字段，指定要更新的商品组。
3. 更新成功后返回完整的商品组数据。
4. 多语言字段格式和链接选择器字段说明详见 [商品组-创建](./create.md)。
5. 更新不影响该商品组下已关联的商品。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodgroup/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 13,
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
1. > ⚠️ **必须先 [获取详情](./info.md)** 拿到完整数据（含 popup 结构），修改后再提交，避免漏字段。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `popup_link_text`/`popup_content` | Object | 条件 | `is_need_popup=1` 时必填；`is_need_popup=2` 时可**完全省略**（实测确认） |