# pinterest-Rss feed-详细

> 路径：`GET /api/skill/addons-pinterest/get-rss-feed-info`
> 根据 feed ID 获取单个 pinterest Rss feed 的完整详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | feed ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 219,
    "shop_id": 15,
    "title": "ceshi pinterest",
    "feed_type": 6,
    "feed_title": "22",
    "feed_description": "333",
    "feed_lang_code": "cn",
    "feed_currency_code": "USD",
    "default_brand_name": "444",
    "feed_country_code": "",
    "product_type": 2,
    "collection_ids": "[234]",
    "feed_url": "/tmp/feed/15/pinterestrss/cn/nqgewhpdqbkg9y118yni.xml",
    "auto_update": 1,
    "created_at": "1970-01-01 08:32:50",
    "updated_at": "2025-05-22 15:52:42",
    "ttl": 1440,
    "image_type": 2,
    "feed_title_add_date": 2
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | Rss feed 完整详情 |
| `data.id` | int | feed ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 标题 |
| `data.feed_type` | int | feed 类型：6代表 pinterest rss feed |
| `data.feed_title` | string | pinterest feed xml title |
| `data.feed_description` | string | pinterest feed xml description |
| `data.feed_lang_code` | string | 语言简码 |
| `data.feed_currency_code` | string | 货币简码 |
| `data.default_brand_name` | string | 默认品牌 |
| `data.feed_country_code` | string | 国家简码 |
| `data.product_type` | int | 商品类型：1全部商品，2指定专辑 |
| `data.collection_ids` | string | 商品专辑 id（JSON 字符串格式） |
| `data.feed_url` | string | feed url（相对路径） |
| `data.auto_update` | int | 保持更新：1开启，2关闭（开启后任务脚本每天自动更新一次 feed 文件） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.ttl` | int | 过期时间，单位：分钟（TTL = time to live，详见 [pinterest-Rss feed-保存](./rss-feed-save.md) 说明） |
| `data.image_type` | int | 图片类型：1使用商品默认图，2使用拼图（如果拼图不存在，则使用商品默认图） |
| `data.feed_title_add_date` | int | feed_title 是否加入当前日期：1加入，2不加入 |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的 feed ID，可通过 [pinterest-Rss feed-列表](./rss-feed-list.md) 获取。
2. 详细接口直接返回 `ttl`、`image_type`、`feed_title_add_date` 字段（列表接口中这些配置在 `sub_attr` 字段内）。
3. 详细接口返回的数据结构可作为 [pinterest-Rss feed-保存](./rss-feed-save.md) 请求体的参考。
4. 生成 feed xml 文件使用 [生成feed](../feed/generate.md) 接口（task 方式执行）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-pinterest/get-rss-feed-info?id=219' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
