# pinterest-目录feed-保存

> 路径：`POST /api/skill/addons-pinterest/save-feed`
> 新增或更新 pinterest 目录 feed（Catalog Feed）。携带 `id` 为更新已有 feed，不带 `id` 为新增 feed。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | feed ID，**更新时必传**，新增时无需传递 |
| `title` | string | 否 | 标题 |
| `feed_title` | string | 是 | pinterest feed xml title |
| `feed_lang_code` | string | 是 | 语言简码 |
| `feed_currency_code` | string | 是 | 货币简码 |
| `default_brand_name` | string | 否 | 默认品牌 |
| `product_type` | int | 是 | 商品类型：1全部商品，2指定专辑 |
| `collection_ids` | array | 条件必填 | 商品专辑 id 数组（product_type=2 时必填，product_type=1 时传空数组或空字符串）；接口返回时为 JSON 字符串格式 |
| `auto_update` | int | 否 | 保持更新：1开启，2关闭，默认 1。开启后，任务脚本每天将会自动更新一次 feed 文件 |
| `feed_title_add_date` | int | 否 | feed_title 是否加入当前日期：1加入，2不加入 |
| `google_product_category_type` | int | 否 | Google 产品分类数据类型：1强制使用商品编辑的 product_category，2强制使用当前设置的默认 google product category，3如果商品有值则使用商品数据，否则使用默认的 google product category |
| `default_google_product_category` | int | 否 | 默认 Google 产品分类 ID，通过 [商品-google categorys](../products/api/product-google_categorys.md) 获取；不设置时传空字符串 |
| `image_type` | int | 否 | 图片类型：1使用商品默认图，2使用拼图（如果拼图不存在，则使用商品默认图） |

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
    "sub_attr": "{\"google_product_category_type\":3,\"default_google_product_category\":\"\",\"image_type\":1,\"feed_title_add_date\":2}"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的目录 feed 完整数据 |
| `data.id` | int | feed ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

## 注意
1. `feed_type` 由系统固定为 3（pinterest 目录 feed），保存时无需提交。
2. `feed_url` 由系统自动生成（相对路径），保存时无需提交；想要得到完整的 feed url，需要 `public_url + feed_url`，通过 [得到网站基础URL](../shop-info/site_base_url.md) 得到 public url。
3. `collection_ids` 为商品专辑 id 数组（product_type=2 时必填），专辑列表可通过 [商品专辑-列表](../collections/list.md) 获取。
4. `default_google_product_category` 通过 [商品-google categorys](../products/api/product-google_categorys.md) 获取。
5. 保存后的 `google_product_category_type`、`default_google_product_category`、`image_type`、`feed_title_add_date` 配置存放在 `sub_attr` 字段中（JSON 字符串格式）。
6. 更新时建议先通过 [pinterest-目录feed-详细](./catalog-feed-info.md) 获取 feed 完整数据，在此基础上修改后提交。
7. 保存 feed 后，需要生成具体的 feed xml 文件，使用 [生成feed](../feed/generate.md) 接口（task 方式执行）；自动更新状态可通过 [更改feed自动更新状态](../feed/change-auto-update.md) 更改。
8. 必填字段：`feed_title`、`feed_lang_code`、`feed_currency_code`、`product_type`（`product_type=2` 时 `collection_ids` 必填）；其余字段为选填（`auto_update` 默认 1），缺省时使用系统默认值。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-pinterest/save-feed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 223,
  "title": "2121",
  "feed_title": "213123",
  "feed_lang_code": "en",
  "feed_currency_code": "EUR",
  "default_brand_name": "brandddd",
  "product_type": 1,
  "collection_ids": "",
  "auto_update": 1,
  "feed_title_add_date": 2,
  "google_product_category_type": 3,
  "default_google_product_category": "",
  "image_type": 1
}'
```

## 补充说明（实测/建议）
1. 更新时建议先通过 [pinterest-目录feed-详细](./catalog-feed-info.md) 获取 feed 完整数据，在此基础上修改后提交。
2. **更新必须全量提交（实测）**：仅 id+部分字段（缺 feed_title 等）→ `102301002`（feed save fail，message 含具体原因）且不生效；更新前先 info 取完整数据再整体提交。