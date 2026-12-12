# 插件：商品组-列表

> 路径：`GET /api/skill/addons-prodgroup/list`
> 获取当前店铺的商品组列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `group_name` | String | 否 | 商品组名称关键字，模糊搜索 |
| `created_at_begin` | String | 否 | 创建时间起（格式 `Y-m-d H:i:s`），与 `created_at_end` 同时传入时生效 |
| `created_at_end` | String | 否 | 创建时间止（格式 `Y-m-d H:i:s`），与 `created_at_begin` 同时传入时生效 |
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认由系统决定 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 8,
                "shop_id": 15,
                "status": 1,
                "show_type": 1,
                "group_name": "方案名称2",
                "title": {
                    "name": "商品组名称2",
                    "lang_params": []
                },
                "is_need_popup": 2,
                "popup_link_text": {
                    "name": "锚文本",
                    "lang_params": []
                },
                "created_at": "2024-09-20 16:41:16",
                "updated_at": "2026-07-30 09:38:47"
            },
            {
                "id": 7,
                "shop_id": 15,
                "status": 1,
                "show_type": 2,
                "group_name": "方案名称1",
                "title": {
                    "name": "FABRIC",
                    "lang_params": {
                        "cn": "织物",
                        "ja": "生地",
                        "tw": "織物",
                        "it": "TESSUTO",
                        "de": "STOFF",
                        "fr": "TISSU"
                    }
                },
                "is_need_popup": 1,
                "popup_link_text": {
                    "name": "Fabric 101",
                    "lang_params": {
                        "cn": "织物101",
                        "ja": "ファブリック101",
                        "tw": "織物101",
                        "it": "Tessuto 101",
                        "de": "Stoff 101",
                        "fr": "Tissu 101"
                    }
                },
                "created_at": "2024-09-20 01:16:14",
                "updated_at": "2025-08-22 17:06:02"
            }
        ],
        "total": 2,
        "pageSize": 20,
        "totalPage": 1
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.list` | Array | 商品组列表 |
| `data.list[].id` | int | 商品组 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].status` | int | 状态。`1` 开启，`2` 关闭 |
| `data.list[].show_type` | int | 展示方式。`1` 文字，`2` 使用商品主图 |
| `data.list[].group_name` | String | 组名称，主要用于后台查看 |
| `data.list[].title` | Object | 标题，支持多语言格式。`name` 为默认值，`lang_params` 为各语言翻译。用于前台商城商品详情页显示商品组信息部分的标题 |
| `data.list[].is_need_popup` | int | 商品组说明信息开关。`1` 开启，`2` 关闭 |
| `data.list[].popup_link_text` | Object | 商品组说明信息-锚文本，支持多语言格式。当 `is_need_popup=1` 时有效。前台商城商品详情页右侧显示的锚文本文字 |
| `data.list[].created_at` | String | 创建时间 |
| `data.list[].updated_at` | String | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页大小 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `title` 和 `popup_link_text` 均为多语言格式：`name` 为默认语言的值，`lang_params` 中的 key 为语言 code（如 `cn`、`en`、`fr` 等）。
2. 系统语言 code 列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. `show_type=2`（使用商品主图）时，前台展示商品组关联商品的主图。
4. 查看商品组详细信息使用 [商品组-详细](./info.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodgroup/list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
