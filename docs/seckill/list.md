# 限时促销-列表

> 路径：`GET /api/skill/addons-seckill/list`
> 分页获取限时促销活动列表，支持按名称、状态、促销类型筛选。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |
| `isAll` | int | 否 | 是否返回全部活动：传 1 返回全部（不分页），不传按分页返回 |
| `name` | string | 否 | 按活动名称搜索 |
| `seckill_status` | int | 否 | 活动状态筛选：1未开始，2进行中，3已结束。不传返回全部状态 |
| `seckill_type` | int | 否 | 促销类型：1固定折扣，2固定减价，3固定价格 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 57,
        "shop_id": 15,
        "name": "1111",
        "status": 2,
        "begin_at": "2024-05-23 11:14:23",
        "end_at": "2026-05-16 09:26:59",
        "is_long_time": 2,
        "seckill_type": 1,
        "product_type": 2,
        "product_value": [403],
        "product_sort": 1,
        "banner_image": "https://niches.minimog.co/cdn/shop/files/1_170581bd-e53b-49ba-9e94-296528342965.jpg?v=1623056097&width=2000",
        "banner_image_show_type": 2,
        "banner_text_status": 1,
        "banner_text_title": {
          "name": "FLASH SALE",
          "lang_params": {
            "cn": "FLASH SALE（中文）"
          }
        },
        "banner_text_color_type": 2,
        "banner_text_color_value": {
          "timeType": 2,
          "text_color": "#ffffff",
          "countdown_background_color": "#ffffff",
          "countdown_text_color": "#FF5151",
          "underpainting_color1": "#FA4F6C",
          "underpainting_color2": "#F89A56"
        },
        "sale_bar_status": 1,
        "sale_bar_show_type": 1,
        "sale_bar_color_value": {
          "color_type": 1,
          "sale_bar_background": "#F5F5F5",
          "sale_bar_color_1": "#F89A56",
          "sale_bar_color_2": "#FA4F6C",
          "sale_bar_text_color": "#212B36",
          "left_top_tag_background1": "#FA4F6C",
          "left_top_tag_background2": "#F67057",
          "left_top_tag_color": "#ffffff"
        },
        "product_detail_color_type": 2,
        "product_detail_color_value": {
          "timeType": 1,
          "text_color": "rgba(242, 15, 15, 1)",
          "underpainting_color1": "rgba(234, 239, 230, 1)",
          "underpainting_color2": "rgba(17, 241, 110, 1)",
          "countdown_background_color": "rgba(239, 62, 17, 1)",
          "countdown_text_color": "rgba(255, 255, 255, 1)"
        },
        "product_detail_title": {
          "name": "FLASH SALE",
          "lang_params": {
            "cn": "FLASH SALE 中文"
          }
        },
        "product_detail_sale_bar_status": 1,
        "product_detail_sale_bar_show_type": 1,
        "product_detail_sale_bar_color_value": {
          "color_type": 2,
          "sale_bar_background": "rgba(198, 16, 28, 1)",
          "sale_bar_color_1": "rgba(230, 209, 52, 1)",
          "sale_bar_color_2": "rgba(122, 24, 235, 1)"
        },
        "created_at": "2024-05-23 11:19:50",
        "updated_at": "2026-08-03 12:21:29"
      }
    ],
    "total": 5,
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
| `data.list` | array | 限时促销活动数组 |
| `data.list[].id` | int | 活动 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].name` | string | 活动名称 |
| `data.list[].status` | int | 活动状态：1未开始，2进行中，3已结束 |
| `data.list[].begin_at` | string | 活动开始时间 |
| `data.list[].end_at` | string | 活动结束时间：长期有效（is_long_time=1）时返回 `"0"`；非长期有效时返回字符串时间（格式 `YYYY-MM-DD HH:mm:ss`） |
| `data.list[].is_long_time` | int | 是否长期有效：1长期有效，2非长期有效 |
| `data.list[].seckill_type` | int | 促销类型：1固定折扣，2固定减价，3固定价格 |
| `data.list[].product_type` | int | 适用范围：2商品专辑，3指定商品 |
| `data.list[].product_value` | array | 商品专辑 id 数组（product_type=2 时） |
| `data.list[].product_sort` | int | 商品排序方式：1A-Z，2Z-A，3价格从低到高，4价格从高到低，5销量从高到低，6实际销量从高到低 |
| `data.list[].banner_image` | string | Banner 图片 |
| `data.list[].banner_image_show_type` | int | Banner 显示方式：1两边留白（居中），2铺满全屏 |
| `data.list[].banner_text_status` | int | 文字横幅开关：1开启，2关闭 |
| `data.list[].banner_text_title` | object | 促销文案，多语言字段 |
| `data.list[].banner_text_color_type` | int | 横幅配色类型：1默认，2自定义 |
| `data.list[].banner_text_color_value` | object | 横幅自定义配色（timeType/text_color/countdown 等） |
| `data.list[].sale_bar_status` | int | 进度条开关：1开启，2关闭 |
| `data.list[].sale_bar_show_type` | int | 进度条展示方式：1百分比，2数字 |
| `data.list[].sale_bar_color_value` | object | 进度条配色（含左上角标签颜色） |
| `data.list[].product_detail_color_type` | int | 详情页横幅配色类型：1默认，2自定义 |
| `data.list[].product_detail_color_value` | object | 详情页横幅配色 |
| `data.list[].product_detail_title` | object | 详情页促销文案，多语言字段 |
| `data.list[].product_detail_sale_bar_status` | int | 详情页进度条开关：1开启，2关闭 |
| `data.list[].product_detail_sale_bar_show_type` | int | 详情页进度条展示方式：1百分比，2数字 |
| `data.list[].product_detail_sale_bar_color_value` | object | 详情页进度条配色（仅背景色和渐变色） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. 各字段的详细含义见 [限时促销-字段说明](./field.md)。
2. 活动的商品和变体促销信息（product_variants）通过 [限时促销-详细](./info.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-seckill/list?name=1&pageNum=1&pageSize=20&seckill_status=2&seckill_type=1' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
