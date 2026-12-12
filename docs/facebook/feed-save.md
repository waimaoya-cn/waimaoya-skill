# facebook-feed-保存

> 路径：`POST /api/skill/addons-facebook/save-feed`
> 新增或更新 facebook feed。携带 `id` 为更新已有 feed，不带 `id` 为新增 feed。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | feed ID，**更新时必传**，新增时无需传递 |
| `title` | string | 是 | 标题 |
| `feed_title` | string | 是 | feed xml 标题 |
| `feed_lang_code` | string | 是 | 语言简码 |
| `feed_currency_code` | string | 是 | 货币简码 |
| `default_brand_name` | string | 是 | 默认品牌 |
| `product_type` | int | 是 | 商品执行类型：1全部商品，2指定专辑 |
| `collection_ids` | array[int] | 条件必填 | 商品专辑 id 数组（product_type=2 时有效） |
| `auto_update` | int | 是 | 保持更新：1开启，2关闭。开启后，任务脚本每天将会自动更新一次 feed 文件 |
| `feed_title_add_date` | int | 是 | feed_title 是否加入当前日期：1加入，2不加入 |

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
    "collection_ids": [350],
    "feed_url": "/tmp/feed/15/facebook/de/12jkmgqepslxccoanymb.xml",
    "auto_update": 1,
    "created_at": "1970-01-01 08:32:50",
    "updated_at": "2026-05-06 14:36:49",
    "sub_attr": "{\"feed_title_add_date\":2}"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的 feed 完整数据 |
| `data.id` | int | feed ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

## 注意
1. `feed_type` 由系统固定为 2（facebook 类型），保存时无需提交。
2. `feed_url` 由系统自动生成（相对路径），保存时无需提交；想要得到完整的 feed url，需要 `public_url + feed_url`，通过 [得到网站基础URL](../shop-info/site_base_url.md) 得到 public url。
3. `collection_ids` 为商品专辑 id 数组（product_type=2 时有效），专辑列表可通过 [商品专辑-列表](../collections/list.md) 获取。
4. 更新时建议先通过 [facebook-feed-详细](./feed-info.md) 获取 feed 完整数据，在此基础上修改后提交。
5. 保存后的 `feed_title_add_date` 配置存放在 `sub_attr` 字段中（JSON 字符串格式）。
6. 保存 feed 后，需要生成具体的 feed xml 文件，使用 [生成feed](../feed/generate.md) 接口（task 方式执行）；自动更新状态可通过 [更改feed自动更新状态](../feed/change-auto-update.md) 更改。
7. `feed_title` 为必填，缺失时接口返回保存失败错误（`feed save fail`）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-facebook/save-feed' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 224,
  "title": "1111",
  "feed_title": "1111",
  "feed_lang_code": "de",
  "feed_currency_code": "USD",
  "default_brand_name": "12121",
  "product_type": 2,
  "collection_ids": [350],
  "auto_update": 1,
  "feed_title_add_date": 2
}'
```

## 补充说明（实测/建议）
1. 更新时建议先通过 [facebook-feed-详细](./feed-info.md) 获取 feed 完整数据，在此基础上修改后提交。
2. **更新必须全量提交（实测）**：仅 id+部分字段（缺 feed_title 等）→ `102201002`（feed save fail，message 含具体原因）且不生效；更新前先 [feed-info](./feed-info.md) 取完整数据再整体提交。
3. `default_brand_name` API 不强制（实测：缺省可保存为空串），但 schema 建议必填（品牌缺失影响 feed 质量）。