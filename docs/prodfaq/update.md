# 商品常见问答-更新

> 路径：`POST /api/skill/addons-prodfaq/update`
> 更新指定的商品常见问答组。先通过 [商品常见问答-详细](./info.md) 获取当前数据，修改后提交。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 常见问答记录 ID，通过 [商品常见问答-列表](./list.md) 获取 |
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
| `content[].question.lang_params` | Object | 是 | 问题描述的多语言 |
| `content[].answer.msg` | String | 是 | 回答的默认文字 |
| `content[].answer.lang_params` | Object | 是 | 回答的多语言 |

## 返回示例

```json
{
    "code": 200,
    "data": {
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
        "updated_at": "2026-07-31 15:22:59"
    },
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data.id` | int | 常见问答记录 ID |
| `data.shop_id` | int | 所属店铺 ID |
| `data.name` | String | 方案名称 |
| `data.status` | int | 开启状态 |
| `data.position` | int | 权重 |
| `data.title` | Object | FAQ 标题 |
| `data.product_type` | int | 商品范围类型 |
| `data.product_value` | Array[int] | 商品对应的值 |
| `data.content` | Array[Object] | 常见问题内容列表 |
| `data.created_at` | String | 创建时间 |
| `data.updated_at` | String | 最后更新时间（更新后会变化） |

## 字段值枚举

### product_type（商品类型）

| 值 | 说明 | product_value 内容 |
|----|------|--------------------|
| `1` | 全部商品 | 空数组 `[]` |
| `2` | 指定商品专辑 | 商品专辑 ID 数组 |
| `3` | 指定商品 | 商品 ID 数组 |

## 注意
1. **推荐流程**：先调用 [商品常见问答-详细](./info.md) 获取完整数据 → 修改需要的字段 → 调用本 API 提交更新。更新是全量覆盖，未传入的字段可能被清空。
2. 所有参数均为必填，更新时需要完整提交所有字段。
3. `content` 中的 `question` 和 `answer` 都支持多语言，`lang_params` 必须有值。
4. 更新后 `updated_at` 时间会自动更新。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodfaq/update' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "id": 24,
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
        }
    ]
}'
```
