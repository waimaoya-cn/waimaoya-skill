# 商品自定义属性-详细

> 路径：`GET /api/skill/addons-additionattr/info`
> 获取「商品自定义属性」插件的自定义属性组详细信息，包括属性组的基本信息和 `attr_info` 自定义属性的详细 JSON 配置值。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 自定义属性组 id，从 [商品自定义属性-列表](./list.md) 或 [商品自定义属性-下拉条列表](./select-list.md) 获取 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "id": 63,
        "shop_id": 15,
        "status": 1,
        "type": 1,
        "title": "212 [copy]",
        "description": "2121",
        "attr_info": [
            {
                "type": "checkbox",
                "title": {
                    "value": "属性名",
                    "language": []
                },
                "remark": {
                    "value": "",
                    "language": []
                },
                "required": true,
                "items": [
                    {
                        "id": 1,
                        "item_value": {
                            "value": "11",
                            "language": []
                        },
                        "price": 11
                    }
                ],
                "mutil_select": false,
                "mutil_select_min": 1,
                "mutil_select_max": 3,
                "mutil_select_max_no_limit": true,
                "id": "hxTDtkBIFL7kmxTuHSZBu"
            }
        ],
        "created_at": "2024-10-07 20:11:36",
        "updated_at": "2024-10-07 20:11:36",
        "remote_id": ""
    },
    "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data.id` | int | 自定义属性组 id |
| `data.shop_id` | int | 店铺 id |
| `data.status` | int | 状态：`1` 开启，`2` 关闭 |
| `data.type` | int | 类型 |
| `data.title` | string | 自定义属性组名称 |
| `data.description` | string | 属性组描述 |
| `data.attr_info` | array | 自定义属性的详细的 json 配置值，由于里面内容比较复杂，所以不做详细解释 json 里面的内容 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.remote_id` | string | 远程 id |

## 注意

1. `attr_info` 是自定义属性的详细的 JSON 配置值，由于里面内容比较复杂，所以不做详细解释 JSON 里面的内容。
2. 自定义属性组 id 通过 [商品自定义属性-列表](./list.md) 或 [商品自定义属性-下拉条列表](./select-list.md) 获取。
3. `id` 缺省时返回错误码 `103802003`（collection id empty）；查询不存在的 id 时返回 `code=200`、`data=null`。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-additionattr/info?id=63' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
