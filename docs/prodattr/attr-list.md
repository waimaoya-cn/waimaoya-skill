# 商品附加属性-属性-列表

> 路径：`GET /api/skill/addons-prodattr/attr-list`
> 分页获取商品附加属性列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页大小，默认 `10` |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 43,
                "shop_id": 15,
                "name": "材料（默认）",
                "languages": {
                    "cn": "材料（中文）"
                },
                "created_at": "2024-08-01 15:30:54",
                "updated_at": "2025-11-12 01:47:41"
            },
            {
                "id": 35,
                "shop_id": 15,
                "name": "Thickness",
                "languages": [],
                "created_at": "2024-07-31 10:39:17",
                "updated_at": "2024-07-31 10:39:17"
            }
        ],
        "total": 17,
        "pageSize": 10,
        "totalPage": 2
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.list` | array | 属性列表 |
| `data.list[].id` | int | 属性 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].name` | string | 属性名称 |
| `data.list[].languages` | object | 属性名称的多语言翻译。key 为语言 code；无多语言时为空数组 `[]` |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页大小 |
| `data.totalPage` | int | 总页数 |

## 注意
1. `languages` 为多语言格式，`[]` 表示没有多语言翻译，系统语言 code 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
2. 获取下拉选择列表使用 [商品附加属性-属性列表下拉条](./attr-select-list.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodattr/attr-list?pageNum=1&pageSize=10' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
