# google feed-保存

> 路径：`POST /api/skill/addons-google/save-feed`
> 新增或更新 Google Merchant Center（GMC）feed。携带 `id` 为更新已有 feed，不带 `id` 为新增 feed。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | feed ID，**更新时必传**，新增时无需传递 |
| `title` | string | 是 | 标题，用于后台使用 |
| `feed_title` | string | 是 | feed xml title |
| `feed_description` | string | 是 | feed xml description |
| `feed_lang_code` | string | 是 | 语言简码（需为店铺已启用的语言） |
| `feed_country_code` | string | 是 | 国家简码 |
| `feed_currency_code` | string | 是 | 货币简码 |
| `default_brand_name` | string | 条件必填 | 默认品牌（`identifier_exists=yes` 时必须填写；商品已填写 vendor 时优先使用 vendor 值） |
| `product_type` | int | 是 | 商品范围：1代表所有商品，2代表指定专辑 |
| `collection_ids` | array | 条件必填 | 商品专辑 id 数组（product_type=2 时有效，这里存储专辑的 id 数组） |
| `exclude_product_ids` | array | 否 | 专辑中排除的商品 id |
| `auto_update` | int | 是 | 自动更新：1代表自动更新（每天一次），2代表否 |
| `product_g_id_type` | int | 是 | G:ID：1使用商品规格变体 ID 作为 G:ID（默认值），2使用商品规格变体 SKU 作为 G:ID（备注：如果 SKU 不存在，则使用商品规格变体 ID） |
| `product_item_group_id_type` | int | 是 | G:item_group_id：1商品 id，2spu（spu 如果为空，则使用商品 id） |
| `product_g_mpn_type` | int | 是 | G:mpn：1变体 id，2sku（如果为空则使用变体 id，前台商城商品详情页 google 结构化数据 mpn 的值使用 SKU 作为 mpn，因此强烈建议勾选 SKU 作为 mpn），3spu（如果为空则使用商品 id），4自定义公式 |
| `product_g_mpn_custom` | string | 条件必填 | 自定义公式（product_g_mpn_type=4 时有效） |
| `product_use_custom_feed` | int | 是 | 优先使用商品 feed 自定义信息：1是，2否（默认选择否） |
| `product_title_type` | int | 是 | 商品 title 类型：1同步常规的产品标题到 feed 标题，2同步 seo 产品标题到 feed 标题 |
| `product_description_type` | int | 是 | 商品 description 类型：1同步常规的产品描述到 feed 描述，2同步 seo 产品描述到 feed 描述 |
| `product_variant_sync_type` | int | 是 | 同步变体范围：1同步所有变体，2只同步第一个变体 |
| `product_title_auto_lower` | int | 是 | 产品标题自动转换大小写：1是，2否 |
| `product_title_use_variant_title` | int | 是 | feed 商品标题：1附加变体标题，2不附加变体标题（商品标题附加变体属性值，如商品标题 my dress + 变体 red、L → my dress red / L） |
| `show_none_google_varint_as_one` | int | 是 | google 不支持的变体属性：1作为一个 item 展示出来，2不作为一个 item 展示出来，忽略（google 支持的规格属性为：颜色[color]、图案[pattern]、材料[material]、年龄组[age_group]、性别[gender]、尺寸[size]；如果商品变体属性名称不在这个范围内，通过该配置决定是否展示） |
| `feed_title_add_date` | int | 是 | 标题是否加入当前的时间：1是，2否 |
| `product_id_prex` | string | 否 | 产品 id 前缀 |
| `product_is_set_clothes_default_value` | int | 是 | 是否设置服装商品默认值：1是，2否（google 对服装类商品要求必须存在颜色和尺码变体属性，否则无法提交；勾选"是"后，商品不存在 google 支持的变体属性时，使用下面的默认值） |
| `clothes_color_default_value` | object | 条件必填 | 服装商品颜色值（product_is_set_clothes_default_value=1 时有效），支持多语言 |
| `clothes_size_default_value` | object | 条件必填 | 服装商品尺码值（product_is_set_clothes_default_value=1 时有效），支持多语言 |
| `google_product_category_type` | int | 是 | 1强制使用商品编辑的 product_category，2强制使用当前设置的默认 google product category，3如果商品有值则使用商品的数据，如果没有值则使用默认的 google product category |
| `default_google_product_category` | int | 是 | 默认的 google product category |
| `identifier_exists` | string | 是 | 值：yes、no（详细说明见下文） |
| `default_sex` | string | 是 | 性别：male、female、unisex |
| `condition` | string | 是 | 商品条件：new、refurbished、used |
| `default_age_group` | string | 是 | 年龄组：newborn、infant、toddler、kids、adult |
| `certification_status` | int | 是 | 是否编辑能效等级：1是，2否 |
| `certification_type` | int | 条件必填 | 能效等级类型：1欧盟 EPREL 数据库，2自定义能效等级（certification_status=1 则必填） |
| `certification_content` | object | 条件必填 | 能效等级（certification_status=1 则必填） |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `certification_content.code` | string | 条件必填 | code 值（certification_status=1 且 certification_type=1 欧盟 EPREL 数据库时必填） |
| `certification_content.energy` | string | 条件必填 | 能效值（certification_status=1 且 certification_type=2 自定义能效等级时必填） |
| `certification_content.min` | string | 条件必填 | 最小值（certification_status=1 且 certification_type=2 自定义能效等级时必填） |
| `certification_content.max` | string | 条件必填 | 最大值（certification_status=1 且 certification_type=2 自定义能效等级时必填） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 225
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存结果 |
| `data.id` | int | feed ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

## identifier_exists 字段重点说明

如果您想要设置 feed 中显示 `<g:mpn>`、`<g:gtin>`、`<g:brand>` 等，您需要将该选项设置为 **YES**。设置 YES 后：

1. **品牌 vendor 参数必填**：如果商品填写了 vendor 字段，将会使用商品的 vendor 值作为品牌，否则使用配置的品牌字段 `default_brand_name`。
2. `identifier_exists` 设置为 Yes，那么（品牌+mpn）或者（品牌+gtin），必须有一种必须有值，第 1 步的逻辑已经保证品牌有值。
3. **mpn = gid 前缀（上面的配置项）+ 变体 id** 生成的，因此 mpn 是肯定有值的。
4. **gtin 是商品编辑、变体编辑部分的条形码的值**。如果商品填写了条形码，则会添加 `<g:gtin>`，否则 feed 中该商品将没有 `<g:gtin>`。

## 生成 feed xml 文件

对于 feed 文件创建（保存）后，需要生成具体的 feed 的 xml 文件，需要使用下面的 2 个 api：

1. **生成 feed xml 文件**：生成后，可以访问 feed：[生成feed](../feed/generate.md)，该方式是 task 的方式执行。
2. **更改 feed 自动更新状态**：对于 feed 的自动更新状态，您可以通过这个 api 更改：[更改feed自动更新状态](../feed/change-auto-update.md)。

## 注意
1. `collection_ids` 为商品专辑 id 数组（product_type=2 时有效），专辑列表可通过 [商品专辑-列表](../collections/list.md) 获取。
2. 多语言字段（clothes_color_default_value、clothes_size_default_value）的语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. 更新时建议先通过 [google feed-详细](./feed-info.md) 获取 feed 完整数据，在此基础上修改后提交。
4. 保存 feed 后如需获取完整数据（含系统生成的 feed 地址），可通过 [google feed-详细](./feed-info.md) 查询，feed 文件地址由系统自动生成，无需在保存时提交。
5. B2B 店铺没有 GMC feed 功能。
6. 请求示例为更新 feed（携带 id）；新增 feed 时省略 id 字段即可。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-google/save-feed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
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
  "feed_title_add_date": 2,
  "product_id_prex": "",
  "certification_status": 2,
  "certification_type": 1,
  "certification_content": {
    "code": "",
    "energy": "",
    "min": "",
    "max": ""
  },
  "feed_lang_code": "en",
  "feed_country_code": "BB",
  "feed_currency_code": "CAD",
  "collection_ids": [402],
  "exclude_product_ids": [],
  "auto_update": 1,
  "product_use_custom_feed": 2,
  "product_title_type": 1,
  "product_description_type": 1,
  "product_variant_sync_type": 1,
  "product_title_auto_lower": 2,
  "product_type": 2,
  "google_product_category_type": 3,
  "default_google_product_category": 4217,
  "identifier_exists": "yes",
  "default_sex": "unisex",
  "default_brand_name": "341243",
  "condition": "new",
  "default_age_group": "infant",
  "show_none_google_varint_as_one": 1,
  "product_title_use_variant_title": 1,
  "id": 225,
  "title": "324324",
  "feed_title": "3214",
  "feed_description": "321412"
}'
```

## 补充说明（实测/建议）
1. 更新时建议先通过 [google feed-详细](./feed-info.md) 获取 feed 完整数据，在此基础上修改后提交。
2. **商品字段**：`product_g_id_type`（1变体ID/2SKU）、`product_item_group_id_type`（1商品id/2spu）、`product_g_mpn_type`（1变体id/2sku/3spu/4自定义，建议2）、`product_g_mpn_custom`（type=4 时）、`product_use_custom_feed`、`product_title_type`（1常规/2SEO）、`product_description_type`、`product_variant_sync_type`（1所有/2首个）、`product_title_auto_lower`、`product_title_use_variant_title`、`show_none_google_varint_as_one`、`feed_title_add_date`、`product_id_prex`。
3. **更新必须全量提交（实测）**：仅 id+部分字段（缺 feed_title 等）→ `102001002`（feed save fail，message 含具体原因）且不生效；更新前先 [feed-info](./feed-info.md) 取完整数据再整体提交。
4. **identifier_exists=yes 且未传 default_brand_name → `102001002`**（default brand name can not empty，实测）。