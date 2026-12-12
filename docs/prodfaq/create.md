# 商品常见问答-创建

> 路径：`POST /api/skill/addons-prodfaq/create`
> 创建一个新的商品常见问答组。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `name` | String | 是 | 方案名称 |
| `status` | int | 是 | 开启状态。`1` 开启，`2` 关闭 |
| `position` | int | 是 | 权重，`0` 为最小值，值越大排序越靠前。一个商品存在于多个常见问答时取权重最高的匹配 |
| `title` | Object | 是 | FAQ 标题，支持多语言，前台商城商品详情页 FAQ 部分显示的 tab 标题 |
| `product_type` | int | 是 | 商品范围类型。`1` 全部商品，`2` 指定商品专辑，`3` 指定商品 |
| `product_value` | Array[int] | 是 | 商品类型对应的值。`product_type=1` 时传空数组 `[]`；`product_type=2` 时传商品专辑 ID 数组，商品专辑id数组，通过api： [商品专辑-列表](../collections/list.md)得到商品专辑 ID 数组；`product_type=3` 时传商品 ID 数组，商品 ID通过api：[商品-列表](../products/api/product-list.md) |
| `content` | Array[Object] | 是 | 常见问题的详细内容列表 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `title.name` | String | 是 | 标题默认文字 |
| `title.lang_params` | Object | 是 | 多语言参数。语言代码参考 [店铺支持的多语言列表](../shop-info/languages.md) |
| `content[].question.msg` | String | 是 | 问题描述的默认文字 |
| `content[].question.lang_params` | Object | 是 | 问题描述的多语言。语言代码参考 [店铺支持的多语言列表](../shop-info/languages.md) |
| `content[].answer.msg` | String | 是 | 回答的默认文字 |
| `content[].answer.lang_params` | Object | 是 | 回答的多语言。语言代码参考 [店铺支持的多语言列表](../shop-info/languages.md) |

## 返回示例

```json
{
    "code": 200,
    "data": {
        "shop_id": 15,
        "status": 1,
        "name": "测试",
        "title": {
            "name": "FAQ标题",
            "lang_params": {
                "cn": "FAQ标题",
                "en": "FAQ Title"
            }
        },
        "position": 11,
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
        "created_at": "2026-07-31 15:28:52",
        "updated_at": "2026-07-31 15:28:52",
        "id": 29
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 新创建的常见问答记录 ID |
| `data.shop_id` | int | 所属店铺 ID |
| `data.name` | String | 方案名称 |
| `data.status` | int | 开启状态 |
| `data.position` | int | 权重 |
| `data.title` | Object | FAQ 标题 |
| `data.product_type` | int | 商品范围类型 |
| `data.product_value` | Array[int] | 商品对应的值 |
| `data.content` | Array[Object] | 常见问题内容列表（完整数据回显） |
| `data.created_at` | String | 创建时间 |
| `data.updated_at` | String | 更新时间 |

## 字段值枚举

### product_type（商品类型）

| 值 | 说明 | product_value 内容 |
|----|------|--------------------|
| `1` | 全部商品 | 空数组 `[]` |
| `2` | 指定商品专辑 | 商品专辑 ID 数组，如 `[101, 102]` |
| `3` | 指定商品 | 商品 ID 数组，如 `[4197, 4185]` |

## 注意
1. 所有参数均为必填。创建成功后响应会回显完整的记录数据，包含系统自动生成的 `id` 和 `shop_id`。
2. `product_value` 根据 `product_type` 不同有不同的含义，确保类型与值匹配。
3. `content` 中的 `question` 和 `answer` 的 `lang_params` 必须有值，即使是空也要传 `[]`。
4. 前台商城商品详情页一个商品只显示一个 QA 组，若有多个匹配则按 `position` 权重最高者显示。
5. `product_type=1`（全部商品）时 `product_value` 传空数组 `[]`：保存接口返回中该字段为空字符串 `""`，通过详情接口获取时为空数组 `[]`。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodfaq/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "name": "测试",
    "title": {
        "name": "FAQ标题",
        "lang_params": {
            "cn": "FAQ标题",
            "en": "FAQ Title"
        }
    },
    "product_type": 3,
    "product_value": [4197, 4185],
    "position": 11,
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
        },
        {
            "question": {
                "msg": "可以便宜一点吗?",
                "lang_params": {
                    "cn": "可以便宜一点吗?",
                    "en": "Can it be cheaper?"
                }
            },
            "answer": {
                "msg": "我们的定价已经是最低销售价格了呢",
                "lang_params": {
                    "cn": "我们的定价已经是最低销售价格了呢",
                    "en": "Our pricing is already the lowest selling price"
                }
            }
        }
    ]
}'
```
