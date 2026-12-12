# 商品附加属性-所有属性以及子项列表

> 路径：`GET /api/skill/addons-prodattr/get-attr-all-and-items`
> 一次性获取所有商品附加属性及其子项列表。属性列表中每个属性包含其所有的子项数据。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "data": [
            {
                "id": 43,
                "shop_id": 15,
                "name": "材料（默认）",
                "languages": {
                    "cn": "材料（中文）"
                },
                "created_at": "2024-08-01 15:30:54",
                "updated_at": "2025-11-12 01:47:41",
                "items": [
                    {
                        "id": 83,
                        "shop_id": 15,
                        "attr_id": 43,
                        "name": "金属",
                        "languages": {
                            "cn": "金属（中文）"
                        },
                        "created_at": 1722497464,
                        "updated_at": 1762882901
                    }
                ]
            },
            {
                "id": 1,
                "shop_id": 15,
                "name": "Style",
                "languages": {
                    "cn": "Style cn",
                    "jp": "Style jp",
                    "ru": "Style ru"
                },
                "created_at": "2024-07-05 14:42:10",
                "updated_at": "2024-07-05 14:42:10",
                "items": [
                    {
                        "id": 1,
                        "shop_id": 15,
                        "attr_id": 1,
                        "name": "Casual",
                        "languages": {
                            "cn": "Casual cn",
                            "jp": "Casual jp",
                            "ru": "Casual ru"
                        },
                        "created_at": 1720182715,
                        "updated_at": 1720182715
                    }
                ]
            }
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `data.data[].id` | int | 属性 ID |
| `data.data[].shop_id` | int | 店铺 ID |
| `data.data[].name` | string | 属性名称 |
| `data.data[].languages` | object | 属性名称的多语言翻译。key 为语言 code |
| `data.data[].created_at` | string | 属性创建时间 |
| `data.data[].updated_at` | string | 属性更新时间 |
| `data.data[].items` | array | 属性的子项列表 |
| `items[].id` | int | 子项 ID |
| `items[].shop_id` | int | 店铺 ID |
| `items[].attr_id` | int | 所属属性 ID |
| `items[].name` | string | 子项名称 |
| `items[].languages` | object | 子项名称的多语言翻译 |
| `items[].created_at` | int | 创建时间（Unix 时间戳） |
| `items[].updated_at` | int | 更新时间（Unix 时间戳） |

## 注意
1. 本 API 一次性返回所有属性及其全部子项，适合需要完整数据的场景。
2. `items[].created_at` / `updated_at` 为 Unix 时间戳（秒），与属性级别的字符串格式不同。
3. 语言 code 列表通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodattr/get-attr-all-and-items' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. > ⚠️ 返回结构：`data.data`（数组，双层包裹，实测确认）；每项含 `id`/`name`/`languages`/`items[]`。