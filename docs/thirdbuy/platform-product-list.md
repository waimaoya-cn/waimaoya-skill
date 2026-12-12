# 电商平台导流-平台-商品列表

> 路径：`GET /api/skill/addons-thirdbuy/get-platform-product-list`
> 分页获取指定平台下已关联的商品列表（含跳转链接、优惠券、国家信息等）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 是 | 页码，从 1 开始 |
| `pageSize` | int | 是 | 每页数量 |
| `platform_id` | int | 是 | 平台 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 246,
        "shop_id": 15,
        "platform_id": 80,
        "product_id": 4620,
        "redirect_url": "https://www.ebay.com/",
        "coupon_code": "",
        "country_info": [],
        "created_at": "2026-03-06 16:29:24",
        "updated_at": "2026-03-06 16:29:29",
        "product": null
      }
    ],
    "total": 3,
    "pageSize": 20,
    "totalPage": 1
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 分页数据 |
| `data.list` | array | 平台商品数组 |
| `data.list[].id` | int | 平台商品记录 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].platform_id` | int | 平台 ID |
| `data.list[].product_id` | int | 商品 ID |
| `data.list[].redirect_url` | string | 商品跳转链接（第三方平台链接） |
| `data.list[].coupon_code` | string | 优惠券码 |
| `data.list[].country_info` | array | 国家信息数组（按国家配置的跳转链接和优惠券） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].product` | object | 商品信息（可能为 null） |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `platform_id` 为平台 ID，可通过 [电商平台导流-平台-列表](./platform-list.md) 获取。
2. 返回的 `id`（平台商品记录 ID）用于 [电商平台导流-平台-更新商品跳转链接](./platform-product-update-url.md)、[电商平台导流-平台-更新国家信息](./platform-update-country-info.md)、[电商平台导流-更新优惠券](./update-coupon.md) 等接口。
3. 示例为节选，实际返回该平台全部关联商品。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-thirdbuy/get-platform-product-list?pageNum=1&pageSize=20&platform_id=80' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
