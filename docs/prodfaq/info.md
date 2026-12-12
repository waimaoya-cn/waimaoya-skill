# 商品常见问答-详细

> 路径：`GET /api/skill/addons-prodfaq/info`
> 获取指定商品常见问答的详细信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 常见问答记录 ID，通过 [商品常见问答-列表](./list.md) 获取 |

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
        "updated_at": "2025-09-05 20:29:09"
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
| `data.status` | int | 开启状态。`1` 开启，`2` 关闭 |
| `data.position` | int | 权重，`0` 为最小值，值越大排序越靠前。一个商品存在于多个常见问答时取权重最高的匹配 |
| `data.title` | Object | FAQ 标题，支持多语言，前台商城商品详情页 FAQ 部分显示的 tab 标题 |
| `data.title.name` | String | 标题默认文字 |
| `data.title.lang_params` | Object | 多语言参数。语言代码参考 [店铺支持的多语言列表](../shop-info/languages.md) |
| `data.product_type` | int | 商品类型。`1` 全部商品，`2` 指定商品专辑，`3` 指定商品 |
| `data.product_value` | Array[int] | 商品类型对应的值。`product_type=1` 时为空数组；`product_type=2` 时数组子项为商品专辑 ID；`product_type=3` 时数组子项为商品 ID |
| `data.content` | Array[Object] | 常见问题的详细内容列表 |
| `data.content[].question.msg` | String | 问题描述的默认文字 |
| `data.content[].question.lang_params` | Object | 问题描述的多语言 |
| `data.content[].answer.msg` | String | 回答的默认文字 |
| `data.content[].answer.lang_params` | Object | 回答的多语言 |
| `data.created_at` | String | 创建时间（格式 `YYYY-MM-DD HH:MM:SS`） |
| `data.updated_at` | String | 最后更新时间（格式 `YYYY-MM-DD HH:MM:SS`） |

## 字段值枚举

### product_type（商品类型）

| 值 | 说明 | product_value 内容 |
|----|------|--------------------|
| `1` | 全部商品 | 空数组 `[]` |
| `2` | 指定商品专辑 | 商品专辑 ID 数组 |
| `3` | 指定商品 | 商品 ID 数组 |

## 注意
1. 本 API 通常用于在调用 [商品常见问答-更新](./update.md) 之前，先获取当前完整数据，修改后再提交更新。
2. `content` 中的每条记录包含 `question` 和 `answer`，两者都支持多语言。
3. 对于没有多语言的问答（`lang_params` 为 `[]`），仅使用 `msg` 值。
4. 查询不存在的 `id` 时，接口返回 `code=200` 且 `data=[]`（空数组，不视为错误）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodfaq/info?id=24' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
