# 商品常见问答-列表

> 路径：`GET /api/skill/addons-prodfaq/list`
> 获取商品常见问答的分页列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，默认 `1` |
| `pageSize` | int | 否 | 每页条数，默认 20 |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "list": [
            {
                "id": 24,
                "shop_id": 15,
                "name": "测试",
                "status": 1,
                "position": 11,
                "title": {
                    "name": "FAQ标题",
                    "lang_params": {
                        "cn": "FAQ标题",
                        "en": "FAQ Title"
                    }
                },
                "product_type": 3,
                "product_value": [4197, 4185],
                "content": [
                    {
                        "question": {
                            "msg": "是否有货？",
                            "lang_params": {
                                "cn": "是否有货？",
                                "en": "Is there any goods?"
                            }
                        },
                        "answer": {
                            "msg": "这款宝贝是有现货的",
                            "lang_params": {
                                "cn": "这款宝贝是有现货的",
                                "en": "This baby is in stock"
                            }
                        }
                    }
                ],
                "created_at": "2024-03-16 15:16:38",
                "updated_at": "2025-09-05 20:29:09"
            }
        ],
        "total": 5,
        "pageSize": 2,
        "totalPage": 3
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.list` | Array | 常见问答列表 |
| `data.list[].id` | int | 常见问答记录 ID |
| `data.list[].shop_id` | int | 所属店铺 ID |
| `data.list[].name` | String | 方案名称 |
| `data.list[].status` | int | 开启状态。`1` 开启，`2` 关闭 |
| `data.list[].position` | int | 权重，`0` 为最小值，值越大排序越靠前。一个商品存在于多个常见问答时取权重最高的匹配 |
| `data.list[].title` | Object | FAQ 标题，支持多语言，前台商城商品详情页 FAQ 部分显示的 tab 标题 |
| `data.list[].title.name` | String | 标题默认文字 |
| `data.list[].title.lang_params` | Object | 多语言参数。语言代码参考 [店铺支持的多语言列表](../shop-info/languages.md) |
| `data.list[].product_type` | int | 商品类型。`1` 全部商品，`2` 指定商品专辑，`3` 指定商品 |
| `data.list[].product_value` | Array[int] | 商品类型对应的值。`product_type=1` 时为空数组；`product_type=2` 时数组子项为商品专辑 ID；`product_type=3` 时数组子项为商品 ID |
| `data.list[].content` | Array[Object] | 常见问题的详细内容列表 |
| `data.list[].content[].question.msg` | String | 问题描述的默认文字 |
| `data.list[].content[].question.lang_params` | Object | 问题描述的多语言 |
| `data.list[].content[].answer.msg` | String | 回答的默认文字 |
| `data.list[].content[].answer.lang_params` | Object | 回答的多语言 |
| `data.list[].created_at` | String | 创建时间 |
| `data.list[].updated_at` | String | 最后更新时间 |
| `data.total` | int | 总条数 |
| `data.pageSize` | int | 每页条数 |
| `data.totalPage` | int | 总页数 |

## 字段值枚举

### product_type（商品类型）

| 值 | 说明 | product_value 内容 |
|----|------|--------------------|
| `1` | 全部商品 | 空数组 `[]` |
| `2` | 指定商品专辑 | 商品专辑 ID 数组，如 `[101, 102]` |
| `3` | 指定商品 | 商品 ID 数组，如 `[4197, 4185]` |

## 注意
1. 前台商城商品详情页，一个商品只能显示一个 QA 组。如果商品对应了多个常见问答组，将根据 `position` 权重，取权重值最高的进行匹配显示。
2. 分页查询，使用 `pageNum` 和 `pageSize` 控制。
3. `content` 中的 `question` 和 `answer` 都支持多语言，`msg` 为默认语言文字。
4. `pageNum`、`pageSize` 选填：不传时默认 `pageNum=1`、`pageSize=20`。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodfaq/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
