# 商品专辑列表-自定义专辑过滤-详细

> 路径：`GET /api/skill/addons-prodcollection/info`
> 获取某条「自定义专辑过滤」数据的详细信息，需要传入记录 ID

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 记录 ID，从 [自定义专辑过滤-列表](./custom-filter-list.md) 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 26,
        "shop_id": 15,
        "collection_id": 237,
        "position": 1,
        "is_custom_name": 2,
        "custom_name": {
            "name": "",
            "lang_params": []
        },
        "created_at": "2025-12-18 09:35:58",
        "updated_at": "2025-12-18 09:35:58"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 记录 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.collection_id` | int | 专辑 ID，通过 [商品专辑-列表](../collections/list.md) 获取 |
| `data.position` | int | 排序 |
| `data.is_custom_name` | int | 是否使用自定义专辑名称（前台商城展示专辑列表时显示的专辑名称）：`1` 是，`2` 否 |
| `data.custom_name` | Object | 自定义专辑名称，支持多语言。当 `is_custom_name` 值为 `1` 时有效，前台商城展示专辑列表时显示的专辑名称 |
| `data.created_at` | String | 创建时间 |
| `data.updated_at` | String | 更新时间 |
| `name` | String | 默认语言下的文字内容 |
| `lang_params` | Object | 各语言的翻译文字。key 是语言代码（如 `cn`、`en`），value 是对应语言的文字；没有翻译时是空数组 `[]` |

### custom_name 多语言文字结构

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | String | 默认语言下的文字内容 |
| `lang_params` | Object | 各语言的翻译文字。key 是语言代码（如 `cn`、`en`），value 是对应语言的文字；没有翻译时是空数组 `[]` |

多语言说明详看：[店铺支持的多语言列表](../shop-info/languages.md)

## 注意
1. `id` 为必传参数，从 [自定义专辑过滤-列表](./custom-filter-list.md) 获取。
2. 详情返回的 `data` 结构，与 [自定义专辑过滤-更新](./custom-filter-update.md) 的请求体结构一致，可在此基础上修改后提交更新。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodcollection/info?id=26' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
