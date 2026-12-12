# 商品专辑列表-专辑列表页-列表

> 路径：`GET /api/skill/addons-prodcollection/page-list`
> 获取「专辑列表页」数据列表（分页）。这些数据对应前台商城专辑列表页（`/collections`）展示的专辑

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 `1` 开始，默认 `1` |
| `pageSize` | int | 否 | 每页条数，默认由系统决定 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 5,
                "shop_id": 15,
                "collection_id": 44,
                "position": 1,
                "image": "https://cbu01.alicdn.com/img/ibank/O1CN01QBvv9x20nVOJSz8rh_!!2204814786894-0-cib.jpg",
                "is_custom_name": 2,
                "custom_name": {
                    "name": "",
                    "lang_params": []
                },
                "created_at": "2024-10-30 07:39:22",
                "updated_at": "2024-10-30 07:39:22"
            },
            {
                "id": 4,
                "shop_id": 15,
                "collection_id": 195,
                "position": 1,
                "image": "https://cbu01.alicdn.com/img/ibank/O1CN01TyGplJ1HRNcgtgVxC_!!2217781680754-0-cib.jpg",
                "is_custom_name": 2,
                "custom_name": {
                    "name": "",
                    "lang_params": []
                },
                "created_at": "2024-10-30 07:39:03",
                "updated_at": "2024-10-30 07:39:03"
            }
        ],
        "total": 5,
        "pageSize": 2,
        "totalPage": 3
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.list` | Array | 专辑列表页数据列表 |
| `data.list[].id` | int | 记录 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].collection_id` | int | 商品专辑 ID |
| `data.list[].position` | int | 排序 |
| `data.list[].image` | String | 封面图 |
| `data.list[].is_custom_name` | int | 是否使用自定义专辑名称（前台商城展示专辑列表时显示的专辑名称）：`1` 是，`2` 否 |
| `data.list[].custom_name` | Object | 自定义专辑名称，支持多语言。当 `is_custom_name` 值为 `1` 时有效，前台商城展示专辑列表时显示的专辑名称 |
| `data.list[].created_at` | String | 创建时间 |
| `data.list[].updated_at` | String | 更新时间 |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |
| `name` | String | 默认语言下的文字内容 |
| `lang_params` | Object | 各语言的翻译文字。key 是语言代码（如 `cn`、`en`），value 是对应语言的文字；没有翻译时是空数组 `[]` |

### custom_name 多语言文字结构

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | String | 默认语言下的文字内容 |
| `lang_params` | Object | 各语言的翻译文字。key 是语言代码（如 `cn`、`en`），value 是对应语言的文字；没有翻译时是空数组 `[]` |

多语言说明详看：[店铺支持的多语言列表](../shop-info/languages.md)

## 注意
1. 开启插件配置中的 `collections_list_status=1`（专辑列表页状态开启）后，本接口的数据才会在前台商城专辑列表页（`/collections`）展示。
2. 本接口是「专辑列表页」模块的数据；「自定义专辑过滤」模块的列表接口是 [自定义专辑过滤-列表](./custom-filter-list.md)，注意区分。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodcollection/page-list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
