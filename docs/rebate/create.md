# 满减活动-创建

> 路径：`POST /api/skill/addons-rebate/create`
> 创建满减活动。需指定活动名称、活动时间（或长期有效）、满减类型、优惠规则、商品范围、展示配置等。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `name` | string | 是 | 满减活动名称 |
| `begin_at` | string | 是 | 活动时间-开始时间，如 `2026-08-03 10:42:56` |
| `end_at` | string | 否 | 活动时间-结束时间（格式 `Y-m-d H:i:s`），传 `0` 代表长期有效，没有结束时间 |
| `is_long_time` | int | 是 | 1=长期有效，2=限时活动（需设置开始/结束时间） |
| `rebate_type` | int | 是 | 满减活动类型，通过 [满减活动-类型](./types.md) 获取 |
| `rebate_content` | object | 是 | 优惠规则配置（rules 数组 + not_has_top），**rules 字段名与 rebate_type 强耦合**，5 种类型的字段映射和完整示例见 [满减活动-字段说明](./field.md) 第二章 |
| `product_type` | int | 是 | 指定商品类型：1全部商品，2指定专辑，3指定商品 |
| `product_value` | array | 条件必填 | 当 product_type=2，存储商品专辑 id 数组；当 product_type=3，存储商品 id 数组；product_type=1 时为空数组 |
| `product_sort` | int | 是 | 商品排序展示：1按A-Z，2按Z-A，3价格从低到高，4价格从高到低，5按销量从高到低，6按实际销量从高到低 |
| `banner_image` | string | 否 | 活动横幅图片 URL，为空代表不设置 |
| `banner_image_show_type` | int | 否 | 横幅图片展示类型（示例值为 2） |
| `banner_text_color_type` | int | 否 | 横幅文字颜色类型：1默认，2自定义 |
| `banner_text_color_value` | object | 否 | 横幅文字颜色配置，详见 [满减活动-字段说明](./field.md) 第三章 |
| `popup_status` | int | 否 | 弹窗状态（与弹窗公告插件联动，示例值为 2） |
| `global_banner_status` | int | 否 | 全局横幅状态（示例值为 2） |
| `global_banner_color_type` | int | 否 | 全局横幅颜色类型：1默认，2自定义 |
| `global_banner_color_value` | object | 否 | 全局横幅颜色配置 |
| `product_detail_color_type` | int | 否 | 商品详情页颜色类型：1默认，2自定义 |
| `product_detail_color_value` | object | 否 | 商品详情页颜色配置（示例为空数组） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "shop_id": 15,
    "name": "满减活动",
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
    "product_detail_color_value": "",
    "status": 1,
    "created_at": "2026-08-03 14:09:27",
    "updated_at": "2026-08-03 14:09:27",
    "id": 45
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 创建成功后的满减活动完整数据（含新生成的 `id`、`status`、`created_at`、`updated_at`） |
| `data.id` | int | 新创建的满减活动 ID |
| `message` | string | 提示信息 |

data 字段说明与 [满减活动-详细](./info.md) 的 data 字段一致。

## 注意
1. `rebate_type` 必须为 [满减活动-类型](./types.md) 返回的 `code` 之一。
2. `rebate_content` 的 `rules` 数组为优惠规则（1~6 条），**字段名必须与 `rebate_type` 匹配**：满额减元用 `buy_amount`/`discount_amount`，满M件打N折用 `buy_count`/`discount_off`，第M件打N折用 `position`/`discount_off`，满件减元用 `buy_count`/`discount_amount`，满额打折用 `buy_amount`/`discount_off`；每种类型的完整示例见 [满减活动-字段说明](./field.md) 第二章。
3. `product_value` 与 `product_type` 联动：product_type=2 填专辑 id 数组，product_type=3 填商品 id 数组，product_type=1 时为空数组。
4. `is_long_time=1`（长期有效）时 `end_at` 可传 null 或 0；限时活动请设置 `begin_at`、`end_at`。
5. 创建成功后返回新活动的 `id`，可用于后续的更新、复制、结束活动、弹窗公告关联（rebate_id）等操作。
6. `is_product_page_show` 由系统固定为 2（商品详情页不展示），无需提交；创建时若与已存在活动的时段/商品范围冲突，返回错误码 `106401007`（该时段已存在其他范围的活动）。

## 颜色处理

创建时若用户未指定 `banner_text_color_value` / `global_banner_color_value` / `product_detail_color_value` 等具体颜色，必须先运行 `node scripts/marketing/theme-colors.js` 读取模版装修主体配置并计算配色（详见 [满减活动-字段说明](./field.md) 的「配色自动生成规则」章节），禁止凭空编造颜色值。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-rebate/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "name": "满减活动",
  "begin_at": "2026-08-03 10:42:56",
  "end_at": null,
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
  "product_value": [7150, 7149, 7148, 7147, 7146],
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
  "global_banner_status": 2,
  "global_banner_color_type": 1,
  "global_banner_color_value": {
    "text_color": "#ffffff",
    "underpainting_color1": "#FF4848",
    "underpainting_color2": "#FF0D7D"
  },
  "product_detail_color_type": 1,
  "product_detail_color_value": [],
  "popup_status": 2
}'
```
