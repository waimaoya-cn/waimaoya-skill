# bing-feed-保存

> 路径：`POST /api/skill/addons-bing/save-feed`
> 新增或更新 bing feed。携带 `id` 为更新已有 feed，不带 `id` 为新增。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | feed ID，更新时必填，创建时不填 |
| `title` | string | 是 | 标题 |
| `feed_title` | string | 是 | feed xml 标题 |
| `feed_title_add_date` | int | 是 | feed xml 标题中是否加入当前日期：1加入，2不加入。勾选后，feed title 后面将加入 feed 生成的日期（格式：2024-08-15 12:01:09） |
| `feed_lang_code` | string | 是 | 语言简码 |
| `feed_currency_code` | string | 是 | 货币简码 |
| `default_brand_name` | string | 是 | 品牌 |
| `product_type` | int | 是 | 商品类型：1代表全部商品，2代表指定商品专辑 |
| `collection_ids` | array | 条件必填 | 商品专辑 id 数组，代表已选的商品专辑，当 product_type=2 时有效 |
| `auto_update` | int | 是 | 自动更新：1开启，2关闭。开启后，任务脚本每天将会自动更新一次 feed 文件 |
| `shipping_cost` | number | 是 | 运费金额（可为小数，如 `5.5`） |

> **说明**：`feed_type`、`feed_description`、`feed_country_code`、`feed_url`、`shop_id`、`created_at`、`updated_at` 为**返回字段**，不是提交字段（提交会被忽略）：`feed_type` 由后端固定为 4（bing），`feed_url` 由后端生成，`shop_id` 由后端自动获取。
> **校验说明**：`feed_title` 为必填（后端校验非空，否则保存失败返回错误码 `102401002`）；其余字段请按上表完整提交。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 173,
    "shop_id": 15,
    "title": "321",
    "feed_type": 4,
    "feed_title": "321321",
    "feed_description": "",
    "feed_lang_code": "de",
    "feed_currency_code": "JPY",
    "default_brand_name": "321",
    "feed_country_code": "",
    "product_type": 2,
    "collection_ids": [114],
    "feed_url": "/tmp/feed/15/bing/de/rzl4a8a6wx3x2vc9vi69.xml",
    "auto_update": 1,
    "created_at": "1970-01-01 08:33:44",
    "updated_at": "2026-08-08 09:16:17",
    "sub_attr": "{\"shipping_cost\":\"666\",\"feed_title_add_date\":1}"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的 feed 数据（含 `sub_attr` JSON 字符串，内含 `shipping_cost`、`feed_title_add_date`；[bing-feed-详细](./feed-info.md) 接口会将 `sub_attr` 展开为顶层字段） |
| `data.id` | int | feed ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

## 注意
1. 完整 feed URL 需要 `public_url + feed_url`，public_url 通过 [得到网站基础URL](../shop-info/site_base_url.md) 获取。
2. 更新时建议先通过 [bing-feed-详细](./feed-info.md) 获取完整数据，在此基础上修改后提交。
3. feed 创建后需要生成 xml 文件，参考 [生成feed](../feed/generate.md)；自动更新状态可通过 [更改feed自动更新状态](../feed/change-auto-update.md) 接口修改。
4. **错误码**：保存失败时返回 `102401002`（feed save fail）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-bing/save-feed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "title": "321",
  "feed_title": "321321",
  "feed_title_add_date": 1,
  "feed_lang_code": "de",
  "feed_currency_code": "JPY",
  "default_brand_name": "321",
  "product_type": 2,
  "collection_ids": [114],
  "auto_update": 1,
  "shipping_cost": "666"
}'
```

## 补充说明（实测/建议）
1. 更新时建议先通过 [bing-feed-详细](./feed-info.md) 获取完整数据，在此基础上修改后提交。
2. **更新必须全量提交（实测）**：仅 id+部分字段（缺 feed_title 等）→ `102401002` 且不生效；更新前先 [feed-info](./feed-info.md) 取完整数据再整体提交。
3. **shipping_cost API 不强制（实测）**：缺省可保存为 null，但建议按文档提交（运费缺失影响 feed 质量）。