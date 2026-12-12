# 专辑商品广告-创建

> 路径：`POST /api/skill/addons-colladvertise/create`
> 新增一条专辑商品广告。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 状态，1开启，2关闭 |
| `collection_id` | int | 是 | 商品专辑 ID，通过 [商品专辑-列表](../collections/list.md) 得到 |
| `page_num` | int | 是 | 显示在第几页 |
| `position` | int | 是 | 显示在第几个位置 |
| `image` | string | 是 | 广告图路径。如果图片值不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到图片的完整 url。如果想要图片上传，可以通过 [图片-上传图片](../base-images/upload.md) |
| `title` | object | 是 | 广告文字标题，支持多语言（含 `name` 默认文字和 `lang_params` 多语言翻译对象）；缺省提交时接口报错 |
| `url` | object | 是 | 点击图片和文字触发的链接，是链接选择器，下面进行详细的说明 |
| `name` | string | 是 | 默认文字 |
| `lang_params` | object | 否 | 多语言翻译对象，如 `{"cn": "广告图片"}` |
| `url_type` | int | 是 | 链接类型 code。取值详见下表 |
| `url_value` | string | 是 | 链接值 |
| `object_id` | int | 否 | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `object_title` | string | 否 | 对应实体的标题 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "shop_id": 15,
    "status": 1,
    "collection_id": 403,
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
    "created_at": "2026-08-02 17:38:41",
    "updated_at": "2026-08-02 17:38:41",
    "id": 9
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 创建成功后的广告数据（含新生成的 `id`） |
| `message` | string | 提示信息 |
| `data.id` | int | 创建成功后返回的新广告 ID |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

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

> `title` 为必填字段，其中 `name` 为必填，`lang_params` 选填。

> 完整链接类型信息可通过 [菜单-Url选择器](../menu/url-select.md) 获取。

data 字段说明与 [专辑商品广告-详情](./info.md) 的 data 字段一致，额外说明：

## 注意
1. `image` 为广告图路径，如果图片值不是 http 开头，可以通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到图片的完整 url。如果想要图片上传，可以通过 [图片-上传图片](../base-images/upload.md)。
2. `collection_id` 为商品专辑 ID，通过 [商品专辑-列表](../collections/list.md) 得到。
3. `page_num` 表示广告显示在专辑商品列表的第几页，`position` 表示显示在第几个位置。
4. `url` 为链接选择器，点击广告图片和文字时跳转的链接，`url_type` 取值详见上文枚举表，完整链接类型信息可通过 [菜单-Url选择器](../menu/url-select.md) 获取。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-colladvertise/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "collection_id": 403,
  "position": 5,
  "page_num": 1,
  "title": {
    "name": "advertise png",
    "lang_params": {
      "cn": "广告图片"
    }
  },
  "image": "/common/15/image/2024/10/22/3b5178fb56c3d352628279d8cd2d5020.webp",
  "url": {
    "url_type": 3,
    "url_value": "/products/95eikl0fr233333",
    "object_id": 2877,
    "object_title": "测试图片翻译"
  }
}'
```
