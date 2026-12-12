# google feed-列表

> 路径：`GET /api/skill/addons-google/get-feed-list`
> 分页获取 Google Merchant Center（GMC）feed 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 是 | 页码，从 1 开始 |
| `pageSize` | int | 是 | 每页数量 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 225,
        "shop_id": 15,
        "title": "324324",
        "feed_type": 1,
        "feed_title": "3214",
        "feed_description": "3214",
        "feed_lang_code": "en",
        "feed_currency_code": "CAD",
        "default_brand_name": "341243",
        "feed_country_code": "BB",
        "product_type": 2,
        "collection_ids": "[402]",
        "feed_url": "/tmp/feed/15/google/en/9bun0kr8x1tuzma95m5q.xml",
        "auto_update": 1,
        "created_at": "2026-08-04 10:40:07",
        "updated_at": "2026-08-04 10:40:07",
        "feed_zip_url": "/tmp/feed/15/google/de/b4ikwgsdl9ub1rx4bd8b.xml.zip",
        "feed_title_add_date": 2,
        "product_id_prex": "",
        "product_use_custom_feed": 2,
        "product_title_type": 1,
        "product_description_type": 1,
        "product_variant_sync_type": 1,
        "product_title_auto_lower": 2,
        "google_product_category_type": 3,
        "default_google_product_category": 4217,
        "default_age_group": "infant",
        "default_sex": "unisex",
        "condition": "new",
        "identifier_exists": "yes",
        "product_title_use_variant_title": 1,
        "show_none_google_varint_as_one": 1,
        "certification_status": 2,
        "certification_type": 1,
        "certification_content": {
          "code": "",
          "energy": "",
          "min": "",
          "max": ""
        },
        "product_g_id_type": 1,
        "product_item_group_id_type": 1,
        "product_g_mpn_type": 2,
        "product_g_mpn_custom": "",
        "product_is_set_clothes_default_value": 2,
        "clothes_color_default_value": {
          "name": "",
          "lang_params": []
        },
        "clothes_size_default_value": {
          "name": "",
          "lang_params": []
        },
        "exclude_product_ids": ""
      }
    ],
    "total": 123,
    "pageSize": 2,
    "totalPage": 62
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | feed 数组 |
| `data.list[].id` | int | feed ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | 标题，用于后台使用 |
| `data.list[].feed_type` | int | feed 类型：1代表 google feed |
| `data.list[].feed_title` | string | feed xml title |
| `data.list[].feed_description` | string | feed xml description |
| `data.list[].feed_lang_code` | string | 语言简码 |
| `data.list[].feed_currency_code` | string | 货币简码 |
| `data.list[].default_brand_name` | string | 默认品牌 |
| `data.list[].feed_country_code` | string | 国家简码 |
| `data.list[].product_type` | int | 商品范围：1所有商品，2指定专辑 |
| `data.list[].collection_ids` | string | 商品专辑 id（JSON 字符串格式） |
| `data.list[].feed_url` | string | feed url（相对路径，拼接 public_url 得到完整 url） |
| `data.list[].auto_update` | int | 自动更新：1自动更新（每天一次），2否 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].feed_zip_url` | string | feed 压缩包 url（可能为空）（相对路径，拼接 public_url 得到完整 url） |
| `data.list[].feed_title_add_date` | int | 标题是否加入当前时间：1是，2否 |
| `data.list[].product_id_prex` | string | 产品 id 前缀 |
| `data.list[].product_use_custom_feed` | int | 优先使用商品 feed 自定义信息：1是，2否 |
| `data.list[].product_title_type` | int | 商品 title 类型：1常规产品标题，2seo 产品标题 |
| `data.list[].product_description_type` | int | 商品 description 类型：1常规产品描述，2seo 产品描述 |
| `data.list[].product_variant_sync_type` | int | 同步变体范围：1所有变体，2只同步第一个变体 |
| `data.list[].product_title_auto_lower` | int | 产品标题自动转换大小写：1是，2否 |
| `data.list[].google_product_category_type` | int | google product category 类型：1强制商品编辑值，2强制默认值，3商品有值用商品值否则用默认值 |
| `data.list[].default_google_product_category` | int | 默认的 google product category |
| `data.list[].default_age_group` | string | 年龄组：newborn、infant、toddler、kids、adult |
| `data.list[].default_sex` | string | 性别：male、female、unisex |
| `data.list[].condition` | string | 商品条件：new、refurbished、used |
| `data.list[].identifier_exists` | string | 值：yes、no（详见 [google feed-保存](./feed-save.md) 说明） |
| `data.list[].product_title_use_variant_title` | int | feed 商品标题是否附加变体标题 |
| `data.list[].show_none_google_varint_as_one` | int | google 不支持的变体属性：1作为一个 item 展示，2忽略 |
| `data.list[].certification_status` | int | 是否编辑能效等级：1是，2否 |
| `data.list[].certification_type` | int | 能效等级类型：1欧盟 EPREL 数据库，2自定义能效等级 |
| `data.list[].certification_content` | object | 能效等级内容（code/energy/min/max） |
| `data.list[].product_g_id_type` | int | G:ID 类型 |
| `data.list[].product_item_group_id_type` | int | G:item_group_id 类型 |
| `data.list[].product_g_mpn_type` | int | G:mpn 类型 |
| `data.list[].product_g_mpn_custom` | string | 自定义公式（product_g_mpn_type=4 时有效） |
| `data.list[].product_is_set_clothes_default_value` | int | 是否设置服装商品默认值：1是，2否 |
| `data.list[].clothes_color_default_value` | object | 服装商品颜色值（多语言字段） |
| `data.list[].clothes_size_default_value` | object | 服装商品尺码值（多语言字段） |
| `data.list[].exclude_product_ids` | string | 专辑中排除的商品 id |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `feed_url` 为相对路径，想要得到完整的 feed url，需要通过 [得到网站基础URL](../shop-info/site_base_url.md) 得到 public url，然后 `public_url + feed_url` 拼接。
2. 各字段的详细含义见 [google feed-保存](./feed-save.md) 的参数说明。
3. B2B 店铺没有 GMC feed 功能。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-google/get-feed-list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
