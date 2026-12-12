# bing-feed-列表

> 路径：`GET /api/skill/addons-bing/get-feed-list`
> 分页获取 bing feed 列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，缺省 1 |
| `pageSize` | int | 否 | 每页数量，缺省 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
        "sub_attr": "{\"shipping_cost\":\"666\",\"feed_title_add_date\":1}"
      }
    ],
    "total": 12,
    "pageSize": 2,
    "totalPage": 6
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | bing feed 列表 |
| `data.list[].id` | int | feed ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | 标题 |
| `data.list[].feed_type` | int | feed 类型，bing 固定为 4 |
| `data.list[].feed_title` | string | feed xml 标题 |
| `data.list[].feed_description` | string | feed description |
| `data.list[].feed_lang_code` | string | 语言简码 |
| `data.list[].feed_currency_code` | string | 货币简码 |
| `data.list[].default_brand_name` | string | 品牌 |
| `data.list[].feed_country_code` | string | 国家简码 |
| `data.list[].product_type` | int | 商品类型：1全部商品，2指定商品专辑 |
| `data.list[].collection_ids` | string | 商品专辑 id 数组（JSON 字符串，如 `"[114]"`），product_type=2 时有效 |
| `data.list[].feed_url` | string | feed 文件相对路径，完整 URL 需拼接 public_url（见下方注意事项） |
| `data.list[].auto_update` | int | 自动更新：1开启，2关闭 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].sub_attr` | string | 附加属性 JSON 字符串（含 shipping_cost 运费金额、feed_title_add_date 标题是否加入日期） |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. 完整的 feed URL 需要 `public_url + feed_url`，public_url 通过 [得到网站基础URL](../shop-info/site_base_url.md) 获取。
2. 查看单个 feed 详情使用 [bing-feed-详细](./feed-info.md) 接口（按 id）。
3. feed 创建后需要生成 xml 文件，参考 [生成feed](../feed/generate.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-bing/get-feed-list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
