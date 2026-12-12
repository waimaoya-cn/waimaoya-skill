# 商品附加属性-子项-保存多个

> 路径：`POST /api/skill/addons-prodattr/items-save-all`
> 一次性保存某个属性的多个子项。支持同时新建和更新，传入 `id` 为更新，不传 `id` 为新建。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `items` | array | 是 | 子项数据数组 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `items[].id` | int | 否 | 子项 ID。传入时为更新，不传时为新建 |
| `items[].attr_id` | int | 是 | 所属属性 ID |
| `items[].name` | string | 是 | 子项名称 |
| `items[].languages` | object | 否 | 子项名称的多语言翻译。key 为语言 code |

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 空数组 |

## 注意
1. 本 API 一次请求可保存多个子项，通过 `items` 数组传入。
2. 数组中的每个子项，传入 `id` 为更新，不传 `id` 为新建，可混合使用。
3. `languages` 中的 key 为语言 code，系统语言 code 列表通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
4. 保存单个子项使用 [子项-保存](./items-save.md)。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodattr/items-save-all' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "items": [
        {
            "id": 62,
            "attr_id": 28,
            "name": "Button",
            "languages": {
                "cn": "Button1",
                "fr": "Button3",
                "en": "Button8"
            }
        },
        {
            "id": 51,
            "attr_id": 28,
            "name": "Pocket2",
            "languages": ""
        }
    ]
}'
```
