# 商品附加属性-属性列表下拉条

> 路径：`GET /api/skill/addons-prodattr/attr-enable-list`
> 获取所有已激活的属性列表，用于下拉选择，无分页。

## 请求参数

无请求参数。

## 返回示例

```json
{
    "code": 200,
    "data": {
        "attrs": [
            {
                "id": 47,
                "name": "style"
            },
            {
                "id": 43,
                "name": "材料（默认）"
            }
        ]
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.attrs` | array | 属性列表 |
| `data.attrs[].id` | int | 属性 ID |
| `data.attrs[].name` | string | 属性名称 |

## 注意
1. 本接口返回的是精简列表（仅 `id` + `name`），适用于下拉选择框。
2. 获取完整属性信息（含多语言和分页）使用 [商品附加属性-属性-列表](./attr-list.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodattr/attr-enable-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. > 返回结构：`data.attrs`（数组，每项含 `id`/`name`，实测确认）。