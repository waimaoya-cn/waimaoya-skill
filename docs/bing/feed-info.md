# bing-feed-详细

> 路径：`GET /api/skill/addons-bing/get-feed-info`
> 获取单个 bing feed 的详细信息（按 feed ID）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | feed ID |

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
    "collection_ids": "[114]",
    "feed_url": "/tmp/feed/15/bing/de/rzl4a8a6wx3x2vc9vi69.xml",
    "auto_update": 1,
    "created_at": "1970-01-01 08:33:44",
    "updated_at": "2024-08-18 15:09:12",
    "shipping_cost": "666",
    "feed_title_add_date": 1
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | bing feed 详细信息 |
| `data.id` | int | feed ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 标题 |
| `data.feed_type` | int | feed 类型，bing 固定为 4 |
| `data.feed_title` | string | feed xml 标题 |
| `data.feed_description` | string | feed description |
| `data.feed_lang_code` | string | 语言简码 |
| `data.feed_currency_code` | string | 货币简码 |
| `data.default_brand_name` | string | 品牌 |
| `data.feed_country_code` | string | 国家简码 |
| `data.product_type` | int | 商品类型：1全部商品，2指定商品专辑 |
| `data.collection_ids` | string | 商品专辑 id 数组（JSON 字符串，如 `"[114]"`），product_type=2 时有效 |
| `data.feed_url` | string | feed 文件相对路径，完整 URL 需拼接 public_url（见下方注意事项） |
| `data.auto_update` | int | 自动更新：1开启，2关闭 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `data.shipping_cost` | string | 运费金额（sub_attr 中展开） |
| `data.feed_title_add_date` | int | feed xml 标题是否加入当前日期：1加入，2不加入 |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的 feed ID，可通过 [bing-feed-列表](./feed-list.md) 获取。
2. 完整的 feed URL 需要 `public_url + feed_url`，public_url 通过 [得到网站基础URL](../shop-info/site_base_url.md) 获取。
3. 编辑 feed 时，建议先调用本接口获取完整数据，修改后再通过 [bing-feed-保存](./feed-save.md) 接口提交。
4. **错误码**：`id` 为空时返回 `102201001`（feed id is empty）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-bing/get-feed-info?id=173' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```

## 补充说明（实测/建议）
1. 编辑 feed 时，建议先调用本接口获取完整数据，修改后再通过 [bing-feed-保存](./feed-save.md) 接口提交。
2. 可作为 [feed-save](./feed-save.md) 请求体参考；`id` 空报 `102201001`；`id` 不存在返回 code=200、`data=null`（非错误，均实测）。