# pinterest-Rss feed-保存

> 路径：`POST /api/skill/addons-pinterest/save-rss-feed`
> 新增或更新 pinterest Rss feed。携带 `id` 为更新已有 feed，不带 `id` 为新增 feed。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | feed ID，**更新时必传**，新增时无需传递 |
| `title` | string | 否 | 标题 |
| `feed_title` | string | 是 | pinterest feed xml title |
| `feed_description` | string | 是 | pinterest feed xml description |
| `feed_lang_code` | string | 是 | 语言简码 |
| `default_brand_name` | string | 否 | 默认品牌 |
| `product_type` | int | 是 | 商品类型：1全部商品，2指定专辑 |
| `collection_ids` | array | 条件必填 | 商品专辑 id 数组（product_type=2 时必填，product_type=1 时传空数组或空字符串）；接口返回时为 JSON 字符串格式 |
| `auto_update` | int | 否 | 保持更新：1开启，2关闭，默认 1。开启后，任务脚本每天将会自动更新一次 feed 文件 |
| `ttl` | int | 否 | 过期时间，单位：分钟（TTL = time to live），默认 1800。元素指定在 feed 源更新此 feed 之前，feed 可被缓存的分钟数，就是告诉 pinterest 这段时间不要来抓取。建议您根据商品的更新频率，尽量将时间设置的大一点，否则将导致 pinterest 爬虫频繁访问，给服务器带来压力。建议最小值：1440（分钟，即 24 小时），您可以根据商品的更新频率将这个值设置的更大一点，进而降低服务器压力 |
| `image_type` | int | 否 | 图片类型：1使用商品默认图，2使用拼图（如果拼图不存在，则使用商品默认图） |
| `feed_title_add_date` | int | 否 | feed_title 是否加入当前日期：1加入，2不加入 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 213,
    "shop_id": 15,
    "title": "111",
    "feed_type": 6,
    "feed_title": "22",
    "feed_description": "333",
    "feed_lang_code": "cn",
    "feed_currency_code": "USD",
    "default_brand_name": "444",
    "feed_country_code": "",
    "product_type": 2,
    "collection_ids": [199],
    "feed_url": "/tmp/feed/15/pinterestrss/cn/cdghfdne9ptc11cfv8mv.xml",
    "auto_update": 1,
    "created_at": "2025-05-22 10:21:50",
    "updated_at": "2025-05-22 10:21:50",
    "sub_attr": "{\"ttl\":1440,\"image_type\":1,\"feed_title_add_date\":2}"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的 Rss feed 完整数据 |
| `data.id` | int | feed ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

## 注意
1. `feed_type` 由系统固定为 6（pinterest rss feed），保存时无需提交。
2. `feed_url` 由系统自动生成（相对路径），保存时无需提交；想要得到完整的 feed url，需要 `public_url + feed_url`，通过 [得到网站基础URL](../shop-info/site_base_url.md) 得到 public url。
3. `collection_ids` 为商品专辑 id 数组（product_type=2 时必填），专辑列表可通过 [商品专辑-列表](../collections/list.md) 获取。
4. `ttl`（过期时间）为选填，默认 1800 分钟；建议最小值 1440 分钟（24 小时），根据商品更新频率可设置更大值，以降低 pinterest 爬虫频繁访问给服务器带来的压力。
5. 保存后的 `ttl`、`image_type`、`feed_title_add_date` 配置存放在 `sub_attr` 字段中（JSON 字符串格式）。
6. 更新时建议先通过 [pinterest-Rss feed-详细](./rss-feed-info.md) 获取 feed 完整数据，在此基础上修改后提交。
7. 保存 feed 后，需要生成具体的 feed xml 文件，使用 [生成feed](../feed/generate.md) 接口（task 方式执行）；自动更新状态可通过 [更改feed自动更新状态](../feed/change-auto-update.md) 更改。
8. 必填字段：`feed_title`、`feed_description`、`feed_lang_code`、`product_type`（`product_type=2` 时 `collection_ids` 必填）；其余字段为选填（`auto_update` 默认 1、`ttl` 默认 1800）。`feed_currency_code` 由系统固定为 USD，本接口不接收该字段。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-pinterest/save-rss-feed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 213,
  "title": "111",
  "feed_title": "22",
  "feed_description": "333",
  "feed_lang_code": "cn",
  "default_brand_name": "444",
  "product_type": 2,
  "collection_ids": [199],
  "auto_update": 1,
  "ttl": 1440,
  "image_type": 1,
  "feed_title_add_date": 2
}'
```

## 补充说明（实测/建议）
1. `ttl`（过期时间）为选填，默认 1800 分钟；建议最小值 1440 分钟（24 小时），根据商品更新频率可设置更大值，以降低 pinterest 爬虫频繁访问给服务器带来的压力。
2. 更新时建议先通过 [pinterest-Rss feed-详细](./rss-feed-info.md) 获取 feed 完整数据，在此基础上修改后提交。
3. 选填：`id`（更新时必传）、`title`、`default_brand_name`、`collection_ids`、`auto_update`（默认 1）、`ttl`（缓存分钟，默认 1800，建议 ≥1440）、`image_type`（1默认图/2拼图）、`feed_title_add_date`。
4. `ttl` 建议 ≥1440（24h），按商品更新频率可调大，降低爬虫访问压力。
5. **更新必须全量提交（实测）**：缺 feed_title 等必填字段 → `102301002` 且不生效。
6. **feed_currency_code 提交会被忽略（实测）**：接口强制 USD，即使传 EUR 也保存为 USD。