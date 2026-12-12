# 商品附加属性-属性-更新

> 路径：`POST /api/skill/addons-prodattr/attr-update`
> 更新指定商品附加属性的信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 属性 ID |
| `name` | string | 是 | 属性名称（默认语言） |
| `languages` | object | 否 | 属性名称的多语言翻译。key 为语言 code |

**校验说明**：`id` 必填（为空时报错，返回 `106901002`）；`name` 必填（为空时报错，返回 `106901002` prodattr save fail | name is empty）。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 47,
        "shop_id": 15,
        "name": "style",
        "languages": {
            "cn": "风格1",
            "tw": "风格繁体"
        },
        "created_at": "2026-07-30 17:03:58",
        "updated_at": "2026-07-30 17:05:48"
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
| `data.languages` | object | 属性名称的多语言翻译 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

## 注意
1. `languages` 中的 key 为语言 code，系统语言 code 列表通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodattr/attr-update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{"id": 47, "name": "style", "languages": {"cn": "风格1", "tw": "风格繁体"}}'
```
