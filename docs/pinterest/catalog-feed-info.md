# pinterest-目录feed-详细

> 路径：`GET /api/skill/addons-pinterest/get-feed-info`
> 根据 feed ID 获取单个 pinterest 目录 feed 的完整详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | feed ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 223,
    "shop_id": 15,
    "title": "2121",
    "feed_type": 3,
    "feed_title": "213123",
    "feed_description": "",
    "feed_lang_code": "en",
    "feed_currency_code": "EUR",
    "default_brand_name": "brandddd",
    "feed_country_code": "",
    "product_type": 1,
    "collection_ids": "",
    "feed_url": "/tmp/feed/15/pinterest/en/dq22ks6z8pi4mjvtyllt.xml",
    "auto_update": 1,
    "created_at": "1970-01-01 08:32:50",
    "updated_at": "2026-05-06 14:36:09",
    "google_product_category_type": 3,
    "default_google_product_category": "",
    "image_type": 1,
    "feed_title_add_date": 2
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 目录 feed 完整详情 |
| `data.id` | int | feed ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 标题 |
| `data.feed_type` | int | feed 类型：3代表 pinterest 目录 feed |
| `data.feed_title` | string | pinterest feed xml title |
| `data.feed_description` | string | feed xml 描述 |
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
| `data.google_product_category_type` | int | Google 产品分类数据类型：1强制使用商品编辑的 product_category，2强制使用当前设置的默认 google product category，3如果商品有值则使用商品数据，否则使用默认的 google product category |
| `data.default_google_product_category` | int | 默认 Google 产品分类 ID（未设置时为空），通过 [商品-google categorys](../products/api/product-google_categorys.md) 获取 |
| `data.image_type` | int | 图片类型：1使用商品默认图，2使用拼图（如果拼图不存在，则使用商品默认图） |
| `data.feed_title_add_date` | int | feed_title 是否加入当前日期：1加入，2不加入 |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的 feed ID，可通过 [pinterest-目录feed-列表](./catalog-feed-list.md) 获取。
2. 详细接口返回的数据结构可作为 [pinterest-目录feed-保存](./catalog-feed-save.md) 请求体的参考。
3. 生成 feed xml 文件使用 [生成feed](../feed/generate.md) 接口（task 方式执行）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-pinterest/get-feed-info?id=223' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
