# pinterest-目录feed-列表

> 路径：`GET /api/skill/addons-pinterest/get-feed-list`
> 分页获取 pinterest 目录 feed（Catalog Feed）列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，缺省为 1 |
| `pageSize` | int | 否 | 每页数量，缺省为 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
        "feed_zip_url": "",
        "google_product_category_type": 3,
        "default_google_product_category": "",
        "image_type": 1,
        "feed_title_add_date": 2
      },
      {
        "id": 222,
        "shop_id": 15,
        "title": "32312",
        "feed_type": 3,
        "feed_title": "32123",
        "feed_description": "",
        "feed_lang_code": "de",
        "feed_currency_code": "USD",
        "default_brand_name": "3223",
        "feed_country_code": "",
        "product_type": 2,
        "collection_ids": "[234]",
        "feed_url": "/tmp/feed/15/pinterest/de/t8bql4rhc8eu2qw8n83w.xml",
        "auto_update": 1,
        "created_at": "1970-01-01 08:32:50",
        "updated_at": "2026-05-06 14:36:11",
        "feed_zip_url": "/tmp/feed/15/pinterest/de/t8bql4rhc8eu2qw8n83w.xml.zip",
        "google_product_category_type": 3,
        "default_google_product_category": 141,
        "image_type": 2,
        "feed_title_add_date": 1
      }
    ],
    "total": 34,
    "pageSize": 2,
    "totalPage": 17
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 目录 feed 数组 |
| `data.list[].id` | int | feed ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | 标题 |
| `data.list[].feed_type` | int | feed 类型：3代表 pinterest 目录 feed |
| `data.list[].feed_title` | string | pinterest feed xml title |
| `data.list[].feed_description` | string | feed xml 描述 |
| `data.list[].feed_lang_code` | string | 语言简码 |
| `data.list[].feed_currency_code` | string | 货币简码 |
| `data.list[].default_brand_name` | string | 默认品牌 |
| `data.list[].feed_country_code` | string | 国家简码 |
| `data.list[].product_type` | int | 商品类型：1全部商品，2指定专辑 |
| `data.list[].collection_ids` | string | 商品专辑 id（JSON 字符串格式） |
| `data.list[].feed_url` | string | feed url（相对路径，拼接 public_url 得到完整 url） |
| `data.list[].auto_update` | int | 保持更新：1开启，2关闭（开启后任务脚本每天自动更新一次 feed 文件） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].feed_zip_url` | string | feed 压缩包 url（可能为空） |
| `data.list[].google_product_category_type` | int | Google 产品分类数据类型：1强制使用商品编辑的 product_category，2强制使用当前设置的默认 google product category，3如果商品有值则使用商品数据，否则使用默认的 google product category |
| `data.list[].default_google_product_category` | int | 默认 Google 产品分类 ID（未设置时为空），通过 [商品-google categorys](../products/api/product-google_categorys.md) 获取 |
| `data.list[].image_type` | int | 图片类型：1使用商品默认图，2使用拼图（如果拼图不存在，则使用商品默认图） |
| `data.list[].feed_title_add_date` | int | feed_title 是否加入当前日期：1加入，2不加入 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `feed_url` 为相对路径，想要得到完整的 feed url，需要通过 [得到网站基础URL](../shop-info/site_base_url.md) 得到 public url，然后 `public_url + feed_url` 拼接。
2. 生成 feed xml 文件使用 [生成feed](../feed/generate.md) 接口（task 方式执行）。
3. pageNum、pageSize 均为选填：缺省 pageNum = 1、pageSize = 20。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-pinterest/get-feed-list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
