# 顾客-留言列表

> 路径：`GET /api/skill/customer/get-contacts-list`
> 此接口用于获取客户留言列表

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `email` | string | 否 | 客户邮箱 |
| `created_at_begin` | string | 否 | 创建时间区间 - 开始，如 `2026-05-01 00:00:00` |
| `created_at_end` | string | 否 | 创建时间区间 - 结束，如 `2026-05-25 23:59:59` |
| `pageNum` | int | 否 | 第几页，不填写则默认第 1 页 |
| `pageSize` | int | 否 | 每页的数据个数，不填写则使用系统默认值 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 166,
                "shop_id": 15,
                "name": "3232",
                "telephone": "32323",
                "email": "customer@example.com",
                "created_at": "2026-03-26 06:51:39",
                "updated_at": "2026-05-01 08:47:42",
                "status": 2,
                "custom_attrs": [
                    {
                        "attr_name": "文本输入框",
                        "attr_value": "3232"
                    },
                    {
                        "attr_name": "下拉选项",
                        "attr_value": "11"
                    }
                ]
            }
        ],
        "total": 141,
        "pageSize": 20,
        "totalPage": 8
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Object | 返回数据 |
| `total` | int | 留言总数 |
| `pageSize` | int | 每页的数据个数 |
| `totalPage` | int | 总页数 |
| `list` | Array[Object] | 留言列表 |
| `id` | int | 留言 ID |
| `shop_id` | int | 店铺 ID |
| `name` | string | 留言人名称 |
| `telephone` | string | 电话 |
| `email` | string | 邮箱 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |
| `status` | int | 状态。`1` = 已处理（已读），`2` = 未处理（未读） |
| `custom_attrs` | Array[Object] | 顾客留言表单的自定义属性列表。顾客填写提交的自定义表单字段值，内容取决于店铺后台自定义属性配置，可能为空数组 `[]` |
| `attr_name` | string | 自定义属性名称 |
| `attr_value` | string | 自定义属性值 |

## 注意
1. 所有参数均为选填
2. `status` 为 `1` 表示已处理（已读）留言，`2` 表示未处理（未读）留言
3. `custom_attrs` 为可变数组，内容取决于店铺后台自定义属性配置，可能为空数组 `[]`

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/customer/get-contacts-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--data-raw ''
```
