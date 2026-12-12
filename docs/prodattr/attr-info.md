# 商品附加属性-属性-详情

> 路径：`GET /api/skill/addons-prodattr/attr-info`
> 获取指定商品附加属性的详细信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 属性 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 1,
        "shop_id": 15,
        "name": "Style",
        "languages": {
            "cn": "Style cn",
            "jp": "Style jp",
            "ru": "Style ru"
        },
        "created_at": "2024-07-05 14:42:10",
        "updated_at": "2024-07-05 14:42:10"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 属性 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.name` | string | 属性名称 |
| `data.languages` | object | 属性名称的多语言翻译。key 为语言 code |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `languages` 为多语言格式，系统语言 code 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodattr/attr-info?id=1' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
