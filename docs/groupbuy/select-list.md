# 商品组合购买-下拉条列表

> 路径：`GET /api/skill/addons-groupbuy/get-group-select`
> 获取所有组合购买方案的下拉列表，同时返回指定商品当前所在的组合 ID。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_id` | int | 否 | 商品 ID。传入时返回该商品当前所在的组合 ID |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "groups": [
            {"id": 19, "title": "5646546"},
            {"id": 18, "title": "432423"},
            {"id": 5, "title": "yyy"}
        ],
        "current_group_id": 19
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.groups` | array[object] | 所有组合购买方案列表 |
| `data.groups[].id` | int | 组合方案 ID |
| `data.groups[].title` | string | 组合方案名称 |
| `data.current_group_id` | int | 传入的 `product_id` 当前所属的组合方案 ID；不传 `product_id` 或商品不在任何组合中时为空字符串 `""` |

## 注意
1. `product_id` 为选填参数。传入时可通过 `current_group_id` 判断商品当前所在的组合；不传或商品未绑定任何组合时，`current_group_id` 返回空字符串 `""`。
2. 适用于商品编辑页面选择组合方案时的下拉框数据源。
3. 请求示例中的 `current_group_id` 为示意值，实际返回以调用时商品绑定关系为准。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-groupbuy/get-group-select?product_id=7149' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. > 返回结构（实测确认）：`data.groups`（方案数组，每项 `{id, title}`）+ `data.current_group_id`（**字符串**，空串 `""` 表示商品不在任何组合）。