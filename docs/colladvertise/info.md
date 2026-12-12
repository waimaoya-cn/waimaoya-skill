# 专辑商品广告-详情

> 路径：`GET /api/skill/addons-colladvertise/info`
> 获取单条专辑广告的详细信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 广告 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 5,
    "shop_id": 15,
    "status": 1,
    "collection_id": 235,
    "page_num": 1,
    "position": 5,
    "image": "/common/15/image/2024/10/22/3b5178fb56c3d352628279d8cd2d5020.webp",
    "title": {
      "name": "advertise png",
      "lang_params": {
        "cn": "广告图片"
      }
    },
    "url": {
      "url_type": 3,
      "url_value": "/products/95eikl0fr233333",
      "object_id": 2877,
      "object_title": "测试图片翻译"
    },
    "created_at": "2024-10-22 16:22:20",
    "updated_at": "2025-11-01 17:25:12"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.id` | int | 广告 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态，1开启，2关闭 |
| `data.collection_id` | int | 商品专辑 ID |
| `data.page_num` | int | 显示在第几页 |
| `data.position` | int | 显示在第几个位置 |
| `data.image` | string | 广告图路径（非 http 开头时需通过 api_base_url 拼接得到完整 url） |
| `data.title` | object | 广告文字标题，支持多语言（含 `name` 默认文字和 `lang_params` 多语言翻译对象） |
| `data.url` | object | 点击图片和文字触发的链接，链接选择器对象（含 `url_type`、`url_value`、`object_id`、`object_title`） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |
| `name` | string | 默认文字 |
| `lang_params` | object | 多语言翻译对象，如 `{"cn": "广告图片"}` |
| `url_type` | int | 链接类型 code |
| `url_value` | string | 链接值 |
| `object_id` | int | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `object_title` | string | 对应实体的标题 |

## 附加表格（枚举/配置）

| code | 类型 | url 格式 | 说明 |
|------|------|----------|------|
| 1 | 首页 | `/` | 网站首页 |
| 2 | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| 3 | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| 4 | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| 5 | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| 6 | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| 7 | 查询订单 | `/account/order-query` | 固定页面 |
| 8 | 自定义 URL | （手动输入） | 可输入任意 URL |
| 9 | Contacts | `/contacts` | 联系我们 |
| 10 | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| 11 | 商品评论页 | `/review/all` | 所有评论 |
| 12 | 专辑列表页 | `/collections` | 专辑列表入口 |

> 完整链接类型信息可通过 [菜单-Url选择器](../menu/url-select.md) 获取。

## 注意
1. `image` 为广告图路径，如果图片值不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到图片的完整 url。
2. `collection_id` 为商品专辑 ID，通过 [商品专辑-列表](../collections/list.md) 获取。
3. 查询不存在的 id 时，接口返回 code = 200、data = null（并非错误）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-colladvertise/info?id=5' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
