# 商品附加属性-子项-列表

> 路径：`GET /api/skill/addons-prodattr/items-list`
> 获取指定属性下的所有子项列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `attr_id` | int | 是 | 属性 ID |

## 返回示例

```json
{
    "code": 200,
    "data": [
        {
            "id": 62,
            "shop_id": 15,
            "attr_id": 28,
            "name": "Button",
            "languages": {
                "cn": "Button1",
                "fr": "Button3",
                "en": "Button2"
            },
            "created_at": "2024-07-31 10:46:42",
            "updated_at": "2026-07-30 17:30:53"
        },
        {
            "id": 51,
            "shop_id": 15,
            "attr_id": 28,
            "name": "Pocket",
            "languages": [],
            "created_at": "2024-07-31 10:36:48",
            "updated_at": "2024-07-31 10:36:48"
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
| `data[].id` | int | 子项 ID |
| `data[].shop_id` | int | 店铺 ID |
| `data[].attr_id` | int | 所属属性 ID |
| `data[].name` | string | 子项名称 |
| `data[].languages` | object | 子项名称的多语言翻译。key 为语言 code；无多语言时为空数组 `[]` |
| `data[].created_at` | string | 创建时间 |
| `data[].updated_at` | string | 更新时间 |

## 注意
1. `languages` 为多语言格式，系统语言 code 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
2. 一次性获取所有属性及子项可使用 [所有属性以及子项列表](./attr-and-items.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodattr/items-list?attr_id=28' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
