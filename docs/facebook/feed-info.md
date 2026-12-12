# facebook-feed-详细

> 路径：`GET /api/skill/addons-facebook/get-feed-info`
> 根据 feed ID 获取单个 facebook feed 的完整详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | feed ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 224,
    "shop_id": 15,
    "title": "1111",
    "feed_type": 2,
    "feed_title": "1111",
    "feed_description": "",
    "feed_lang_code": "de",
    "feed_currency_code": "USD",
    "default_brand_name": "12121",
    "feed_country_code": "",
    "product_type": 2,
    "collection_ids": "[350]",
    "feed_url": "/tmp/feed/15/facebook/de/12jkmgqepslxccoanymb.xml",
    "auto_update": 1,
    "created_at": "1970-01-01 08:32:50",
    "updated_at": "2026-05-06 14:36:49",
    "feed_title_add_date": 2
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | feed 完整详情 |
| `data.id` | int | feed ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 标题 |
| `data.feed_type` | int | feed 类型：2代表 facebook 类型的 feed |
| `data.feed_title` | string | feed xml 标题 |
| `data.feed_description` | string | feed xml 描述 |
| `data.feed_lang_code` | string | 语言简码 |
| `data.feed_currency_code` | string | 货币简码 |
| `data.default_brand_name` | string | 默认品牌 |
| `data.feed_country_code` | string | 国家简码 |
| `data.product_type` | int | 商品执行类型：1全部商品，2指定专辑 |
| `data.collection_ids` | string | 商品专辑 id（JSON 字符串格式） |
| `data.feed_url` | string | feed url（相对路径） |
| `data.auto_update` | int | 保持更新：1开启，2关闭（开启后任务脚本每天自动更新一次 feed 文件） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.feed_title_add_date` | int | feed_title 是否加入当前日期：1加入，2不加入 |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的 feed ID，可通过 [facebook-feed-列表](./feed-list.md) 获取。
2. 详细接口直接返回 `feed_title_add_date` 字段（列表接口中该配置在 `sub_attr` 字段内）。
3. 详细接口返回的数据结构可作为 [facebook-feed-保存](./feed-save.md) 请求体的参考。
4. 生成 feed xml 文件使用 [生成feed](../feed/generate.md) 接口（task 方式执行）。
5. `id` 缺失时返回错误码 `102201001`（feed id is empty），请确保传入已存在的 feed ID。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-facebook/get-feed-info?id=224' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
