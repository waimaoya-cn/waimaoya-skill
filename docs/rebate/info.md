# 满减活动-详细

> 路径：`GET /api/skill/addons-rebate/info`
> 根据满减活动 ID 获取单个满减活动的完整详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 满减活动 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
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
    "updated_at": "2026-08-03 12:01:55"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 满减活动完整详情 |
| `data.id` | int | 满减活动 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.name` | string | 满减活动名称 |
| `data.status` | int | 活动状态（示例值为 1 启用） |
| `data.begin_at` | string | 活动开始时间 |
| `data.end_at` | string | 活动结束时间（格式 `Y-m-d H:i:s`），0 代表长期有效 |
| `data.is_long_time` | int | 1=长期有效 |
| `data.rebate_type` | int | 满减活动类型，对应 [满减活动-类型](./types.md) 的 code |
| `data.rebate_content` | object | 优惠规则（rules 数组 + not_has_top），详见 [满减活动-字段说明](./field.md) |
| `data.product_type` | int | 指定商品类型：1全部商品，2指定专辑，3指定商品 |
| `data.product_value` | array | 当 product_type=2 为专辑 id 数组，product_type=3 为商品 id 数组 |
| `data.product_sort` | int | 商品排序展示：1按A-Z，2按Z-A，3价格从低到高，4价格从高到低，5按销量从高到低，6按实际销量从高到低 |
| `data.banner_image` | string | 活动横幅图片 |
| `data.banner_image_show_type` | int | 横幅图片展示类型 |
| `data.banner_text_color_type` | int | 横幅文字颜色类型：1默认，2自定义 |
| `data.banner_text_color_value` | object | 横幅文字颜色配置（倒计时、提醒文案等），详见 [满减活动-字段说明](./field.md) 第三章 |
| `data.popup_status` | int | 弹窗状态（与弹窗公告插件联动） |
| `data.global_banner_status` | int | 全局横幅状态 |
| `data.global_banner_show_type` | int | 全局横幅展示类型 |
| `data.global_banner_color_type` | int | 全局横幅颜色类型：1默认，2自定义 |
| `data.global_banner_color_value` | object | 全局横幅颜色配置 |
| `data.product_detail_color_type` | int | 商品详情页颜色类型：1默认，2自定义 |
| `data.product_detail_color_value` | object | 商品详情页颜色配置 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意
1. `id` 必须为已存在的满减活动 ID，可通过 [满减活动-列表](./list.md) 获取。
2. 详细接口返回的数据结构可作为 [满减活动-创建](./create.md) / [满减活动-更新](./update.md) 请求体的参考。
3. 该接口返回的数据可用于弹窗公告（campaign_rebate 类型）中 `rebate_id` 的关联确认。
4. `id` 缺失时返回错误码 `106401001`（rebate id is empty），请确保传入已存在的满减活动 ID。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-rebate/info?id=44' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
