# 商品附加属性-子项-保存

> 路径：`POST /api/skill/addons-prodattr/items-save`
> 保存单个属性子项。如果传入 `id` 则为更新，不传入 `id` 则为新建。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 子项 ID。传入时为更新，不传时为新建 |
| `attr_id` | int | 是 | 所属属性 ID |
| `name` | string | 是 | 子项名称 |
| `languages` | object | 否 | 子项名称的多语言翻译。key 为语言 code |

**校验说明**：`attr_id` 必填（为空时保存失败，返回 `106901006` prodattr item save fail | attr_id is empty）；`name` 必填。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 62,
        "shop_id": 15,
        "attr_id": 28,
        "name": "Button",
        "languages": {
            "cn": "Button1",
            "fr": "Button3",
            "en": "Button5"
        },
        "created_at": "2024-07-31 10:46:42",
        "updated_at": "2026-07-30 17:33:04"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 子项 ID |
| `data.attr_id` | int | 所属属性 ID |
| `data.name` | string | 子项名称 |
| `data.languages` | object | 子项名称的多语言翻译 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. 传入 `id` 时为更新已有子项，不传 `id` 时为新建子项。
2. `languages` 中的 key 为语言 code，系统语言 code 列表通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. 批量保存多个子项使用 [子项-保存多个](./items-save-all.md)。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodattr/items-save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 62,
    "attr_id": 28,
    "name": "Button",
    "languages": {
        "cn": "Button1",
        "fr": "Button3",
        "en": "Button5"
    }
}'
```
