# 满减活动-列表

> 路径：`GET /api/skill/addons-rebate/list`
> 分页获取满减活动列表，支持按状态、类型、名称搜索。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |
| `rebate_status` | int | 否 | 状态：1未开始，2进行中，3已结束。空代表全部 |
| `rebate_type` | int | 否 | 满减活动类型，通过 [满减活动-类型](./types.md) 获取 |
| `name` | string | 否 | 按照满减活动的名称搜索 |
| `isAll` | int | 否 | 如果值为 1，则返回全部满减活动，一般不设置为 1，特殊情况下才会用到，因为返回的数据太多 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 44,
        "shop_id": 15,
        "name": "满减活动",
        "status": 1,
        "begin_at": "2026-08-03 10:42:56",
        "end_at": 0,
        "is_long_time": 1,
        "rebate_type": 1,
        "rebate_content": {
          "rules": [
            {
              "buy_amount": 333,
              "discount_amount": 33
            }
          ],
          "not_has_top": 1
        },
        "product_type": 3,
        "product_value": [
          7150,
          7149,
          7148,
          7147,
          7146
        ],
        "product_sort": 1,
        "banner_image": "",
        "banner_image_show_type": 2,
        "banner_text_color_type": 1,
        "banner_text_color_value": {
          "timeType": 2,
          "text_color": "#ffffff",
          "countdown_background_color": "#FFF3CB",
          "countdown_text_color": "#000000",
          "remind_copy_background_color": "#FFF8E3",
          "remind_copy_text_color": "#E70649",
          "underpainting_color1": "#FF4848",
          "underpainting_color2": "#FF0D7D"
        },
        "popup_status": 2,
        "global_banner_status": 2,
        "global_banner_show_type": 0,
        "global_banner_color_type": 1,
        "global_banner_color_value": {
          "text_color": "#ffffff",
          "underpainting_color1": "#FF4848",
          "underpainting_color2": "#FF0D7D"
        },
        "product_detail_color_type": 1,
        "product_detail_color_value": [],
        "created_at": "2026-08-03 10:43:13",
        "updated_at": "2026-08-03 12:01:55",
        "campaign_status": 2
      }
    ],
    "total": 1,
    "pageSize": 2,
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
| `data.list` | array | 满减活动数组 |
| `data.list[].id` | int | 满减活动 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].name` | string | 满减活动名称 |
| `data.list[].status` | int | 活动状态（示例值为 1 启用） |
| `data.list[].begin_at` | string | 活动开始时间 |
| `data.list[].end_at` | string | 活动结束时间（格式 `Y-m-d H:i:s`），0 代表长期有效 |
| `data.list[].is_long_time` | int | 1=长期有效 |
| `data.list[].rebate_type` | int | 满减活动类型，对应 [满减活动-类型](./types.md) 的 code |
| `data.list[].rebate_content` | object | 优惠规则（rules 数组 + not_has_top），**rules 字段名与 rebate_type 强耦合**，5 种类型的字段映射和完整示例见 [满减活动-字段说明](./field.md) 第二章 |
| `data.list[].product_type` | int | 指定商品类型：1全部商品，2指定专辑，3指定商品 |
| `data.list[].product_value` | array | 当 product_type=2 为专辑 id 数组，product_type=3 为商品 id 数组 |
| `data.list[].product_sort` | int | 商品排序展示：1按A-Z，2按Z-A，3价格从低到高，4价格从高到低，5按销量从高到低，6按实际销量从高到低 |
| `data.list[].banner_image` | string | 活动横幅图片 |
| `data.list[].banner_image_show_type` | int | 横幅图片展示类型 |
| `data.list[].banner_text_color_type` | int | 横幅文字颜色类型：1默认，2自定义 |
| `data.list[].banner_text_color_value` | object | 横幅文字颜色配置（倒计时、提醒文案等），详见 [满减活动-字段说明](./field.md) 第三章 |
| `data.list[].popup_status` | int | 弹窗状态（与弹窗公告插件联动） |
| `data.list[].global_banner_status` | int | 全局横幅状态 |
| `data.list[].global_banner_show_type` | int | 全局横幅展示类型 |
| `data.list[].global_banner_color_type` | int | 全局横幅颜色类型：1默认，2自定义 |
| `data.list[].global_banner_color_value` | object | 全局横幅颜色配置 |
| `data.list[].product_detail_color_type` | int | 商品详情页颜色类型：1默认，2自定义 |
| `data.list[].product_detail_color_value` | object | 商品详情页颜色配置 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.list[].campaign_status` | int | 活动进行状态：1未开始，2进行中，3已结束（与搜索参数 rebate_status 对应） |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `rebate_status` 为 2（进行中）时，可获取当前正在进行的满减活动，用于弹窗公告（campaign_rebate 类型）的 `rebate_id` 关联。
2. `isAll=1` 会返回全部满减活动，数据量较大，一般不建议设置。
3. 列表接口不返回 `is_product_page_show` 字段，如需完整数据请调用 [满减活动-详细](./info.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-rebate/list?pageNum=1&pageSize=2&rebate_status=2&rebate_type=1&name=满减' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
