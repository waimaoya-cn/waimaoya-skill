# 商品评论配置-保存

> 路径：`POST /api/skill/product-review/set`
> 此接口用于设置商品评论模块的相关配置

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 否 | 开启评论功能。`1` = 开启，`2` = 关闭 |
| `auto_publish` | int | 否 | 开启评论自动发布功能。`1` = 开启，`2` = 关闭 |
| `more_than_x_auto_publish` | int | 否 | 自动发布的星级门槛。如 `4` 表示自动发布 4 星及以上的评论 |
| `review_condition` | int | 否 | 评论门槛。`1` = 成功下单后可评论，`2` = 无门槛 |
| `verified_purchase` | int | 否 | 强制显示 Verified Purchase 标志。`1` = 开启（所有评论都显示），`2` = 按默认逻辑（购买后评论才显示） |
| `front_note` | string | 否 | 评论区域补充说明或免责声明文案 |
| `front_note_url` | string | 否 | 说明文案的跳转链接，点击文案即跳转 |
| `show_as_percent` | int | 否 | 评论数按百分比展示。`1` = 开启，`2` = 关闭 |
| `less_than_x_show_percent` | int | 否 | 评论数低于 x 个时启用百分比展示。如 `100` 表示评论数 < 100 时显示百分比 |
| `front_num_per_page` | int | 否 | 商品评论列表每页显示评论个数 |
| `product_show_type` | int | 否 | 商品详情页显示评论星标。`1` = 商品标题下方显示，`2` = 不展示 |
| `collection_show_type` | int | 否 | 首页、专辑详情页等商品列表显示评论星标。`1` = 商品标题下方显示，`2` = 不展示 |

## 返回示例

```json
{
    "code": 200,
    "data": [],
    "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | String | 执行结果的文字描述 |
| `data` | Array | 返回数据，目前为空数组 |

## 注意
1. 所有字段均为选填，填写则保存，不填写则不会修改原有数据
2. `more_than_x_auto_publish` 仅在 `auto_publish` 开启时生效
3. `less_than_x_show_percent` 仅在 `show_as_percent` 开启时生效
4. `front_note` 和 `front_note_url` 配套使用，`front_note_url` 为空则不跳转
5. 与[系统-基本设置-获取](./basic_get.md) 配套使用，get 获取配置，set 保存配置
6. 注意：api保存是全量保存，即时您只配置修改一个选项，也要进行全量保存，因此，先通过获取api得到数据，然后进行更改数据，然后进行保存

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/product-review/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "auto_publish": 1,
    "more_than_x_auto_publish": 4,
    "review_condition": 2,
    "front_note": "Comment description",
    "front_note_url": "https://your-store.example",
    "show_as_percent": 1,
    "less_than_x_show_percent": 100,
    "front_num_per_page": 10,
    "product_show_type": 1,
    "collection_show_type": 1,
    "verified_purchase": 1
}'
```
