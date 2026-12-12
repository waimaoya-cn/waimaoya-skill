# google feed-详细

> 路径：`GET /api/skill/addons-google/get-feed-info`
> 根据 feed ID 获取单个 Google Merchant Center（GMC）feed 的完整详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | feed ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 220,
    "shop_id": 15,
    "title": "3232",
    "feed_type": 1,
    "feed_title": "321",
    "feed_description": "3213213",
    "feed_lang_code": "de",
    "feed_currency_code": "USD",
    "default_brand_name": "3232",
    "feed_country_code": "AL",
    "product_type": 2,
    "collection_ids": "[234]",
    "feed_url": "/tmp/feed/15/google/de/u80n841i6cgl6hfjplus.xml",
    "auto_update": 1,
    "created_at": "1970-01-01 08:32:50",
    "updated_at": "2026-05-06 14:36:14",
    "feed_title_add_date": 2,
    "product_id_prex": "3232",
    "product_use_custom_feed": 2,
    "product_title_type": 1,
    "product_description_type": 1,
    "product_variant_sync_type": 1,
    "product_title_auto_lower": 2,
    "google_product_category_type": 3,
    "default_google_product_category": 3,
    "default_age_group": "newborn",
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
    "product_g_mpn_type": 1,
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
| `data.title` | string | 标题，用于后台使用 |
| `data.feed_type` | int | feed 类型：1代表 google feed |
| `data.feed_title` | string | feed xml title |
| `data.feed_description` | string | feed xml description |
| `data.feed_lang_code` | string | 语言简码 |
| `data.feed_currency_code` | string | 货币简码 |
| `data.default_brand_name` | string | 默认品牌 |
| `data.feed_country_code` | string | 国家简码 |
| `data.product_type` | int | 商品范围：1所有商品，2指定专辑 |
| `data.collection_ids` | string | 商品专辑 id（JSON 字符串格式） |
| `data.feed_url` | string | feed url（相对路径） |
| `data.auto_update` | int | 自动更新：1自动更新（每天一次），2否 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.feed_title_add_date` | int | 标题是否加入当前时间：1是，2否 |
| `data.product_id_prex` | string | 产品 id 前缀 |
| `data.product_use_custom_feed` | int | 优先使用商品 feed 自定义信息：1是，2否 |
| `data.product_title_type` | int | 商品 title 类型：1常规产品标题，2seo 产品标题 |
| `data.product_description_type` | int | 商品 description 类型：1常规产品描述，2seo 产品描述 |
| `data.product_variant_sync_type` | int | 同步变体范围：1所有变体，2只同步第一个变体 |
| `data.product_title_auto_lower` | int | 产品标题自动转换大小写：1是，2否 |
| `data.google_product_category_type` | int | google product category 类型：1强制商品编辑值，2强制默认值，3商品有值用商品值否则用默认值 |
| `data.default_google_product_category` | int | 默认的 google product category |
| `data.default_age_group` | string | 年龄组：newborn、infant、toddler、kids、adult |
| `data.default_sex` | string | 性别：male、female、unisex |
| `data.condition` | string | 商品条件：new、refurbished、used |
| `data.identifier_exists` | string | 值：yes、no |
| `data.product_title_use_variant_title` | int | feed 商品标题是否附加变体标题 |
| `data.show_none_google_varint_as_one` | int | google 不支持的变体属性：1作为一个 item 展示，2忽略 |
| `data.certification_status` | int | 是否编辑能效等级：1是，2否 |
| `data.certification_type` | int | 能效等级类型：1欧盟 EPREL 数据库，2自定义能效等级 |
| `data.certification_content` | object | 能效等级内容（code/energy/min/max） |
| `data.product_g_id_type` | int | G:ID 类型 |
| `data.product_item_group_id_type` | int | G:item_group_id 类型 |
| `data.product_g_mpn_type` | int | G:mpn 类型 |
| `data.product_g_mpn_custom` | string | 自定义公式（product_g_mpn_type=4 时有效） |
| `data.product_is_set_clothes_default_value` | int | 是否设置服装商品默认值：1是，2否 |
| `data.clothes_color_default_value` | object | 服装商品颜色值（多语言字段） |
| `data.clothes_size_default_value` | object | 服装商品尺码值（多语言字段） |
| `data.exclude_product_ids` | string | 专辑中排除的商品 id |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的 feed ID，可通过 [google feed-列表](./feed-list.md) 获取。
2. 详细接口返回的数据结构可作为 [google feed-保存](./feed-save.md) 请求体的参考。
3. `feed_url` 为相对路径，拼接 public url 得到完整 url。
4. 更新 feed 时，建议先调用本接口获取完整数据，修改字段后调用 [google feed-保存](./feed-save.md) 接口（携带 id）提交。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-google/get-feed-info?id=220' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
