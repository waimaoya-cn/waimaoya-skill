# pinterest-Rss feed-列表

> 路径：`GET /api/skill/addons-pinterest/get-rss-feed-list`
> 分页获取 pinterest Rss feed 列表。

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
        "id": 219,
        "shop_id": 15,
        "title": "ceshi pinterest",
        "feed_type": 6,
        "feed_title": "22",
        "feed_description": "333",
        "feed_lang_code": "cn",
        "feed_currency_code": "USD",
        "default_brand_name": "444",
        "feed_country_code": "",
        "product_type": 2,
        "collection_ids": "[234]",
        "feed_url": "/tmp/feed/15/pinterestrss/cn/nqgewhpdqbkg9y118yni.xml",
        "auto_update": 1,
        "created_at": "1970-01-01 08:32:50",
        "updated_at": "2025-05-22 15:52:42",
        "sub_attr": "{\"ttl\":1440,\"image_type\":2,\"feed_title_add_date\":2}",
        "feed_zip_url": "/tmp/feed/15/pinterestrss/cn/nqgewhpdqbkg9y118yni.xml.zip"
      },
      {
        "id": 218,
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
        "collection_ids": "[234]",
        "feed_url": "/tmp/feed/15/pinterestrss/cn/b1vocmjnzuufxf96wjm8.xml",
        "auto_update": 1,
        "created_at": "2025-05-22 10:39:00",
        "updated_at": "2025-05-22 10:39:00",
        "sub_attr": "{\"ttl\":1440,\"image_type\":1,\"feed_title_add_date\":2}",
        "feed_zip_url": ""
      }
    ],
    "total": 19,
    "pageSize": 2,
    "totalPage": 10
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | Rss feed 数组 |
| `data.list[].id` | int | feed ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].title` | string | 标题 |
| `data.list[].feed_type` | int | feed 类型：6代表 pinterest rss feed |
| `data.list[].feed_title` | string | pinterest feed xml title |
| `data.list[].feed_description` | string | pinterest feed xml description |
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
| `data.list[].sub_attr` | string | 子属性配置（JSON 字符串格式，如 `{"ttl":1440,"image_type":2,"feed_title_add_date":2}`，包含 ttl 过期时间、图片类型、feed_title 是否加入日期） |
| `data.list[].feed_zip_url` | string | feed 压缩包 url（可能为空） |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `feed_url` 为相对路径，想要得到完整的 feed url，需要通过 [得到网站基础URL](../shop-info/site_base_url.md) 得到 public url，然后 `public_url + feed_url` 拼接。
2. 列表接口中的 `ttl`、`image_type`、`feed_title_add_date` 配置在 `sub_attr` 字段中（JSON 字符串格式），详细接口则直接返回。
3. 生成 feed xml 文件使用 [生成feed](../feed/generate.md) 接口（task 方式执行）。
4. pageNum、pageSize 均为选填：缺省 pageNum = 1、pageSize = 20。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-pinterest/get-rss-feed-list?pageNum=1&pageSize=20' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
