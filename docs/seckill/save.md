# 限时促销-保存

> 路径：`POST /api/skill/addons-seckill/save`
> 新增或更新限时促销活动。携带 `id` 为更新已有活动，不带 `id` 为新增活动。

## 请求参数

### 活动基本信息

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 活动 ID，**更新时必传**，创建时不填 |
| `name` | string | 是 | 活动名称，最大长度 25 字符 |
| `begin_at` | string | 是 | 活动开始时间，格式 `YYYY-MM-DD HH:mm:ss`，编辑时不可修改 |
| `end_at` | string | 是 | 结束时间，格式 `YYYY-MM-DD HH:mm:ss`；长期有效（is_long_time=1）时传空字符串 `""` 或 `0` |
| `is_long_time` | int | 是 | 是否长期有效：1=长期有效（活动永不结束，不展示倒计时），2=非长期有效（需设置结束时间） |
| `seckill_type` | int | 是 | 促销类型：1=固定折扣，2=固定减价，3=固定价格，编辑时不可切换 |
| `product_type` | int | 是 | 适用范围：2=商品专辑，3=指定商品（**注意：没有 1**） |
| `product_value` | array | 是 | 当 product_type=2 时存储商品专辑 id 数组（如 `[403]`）；product_type=3 时传空数组 `[]` |
| `product_variants` | array | 是 | 商品促销信息数组，详见下方说明 |
| `product_sort` | int | 是 | 排序方式：1A-Z，2Z-A，3价格从低到高，4价格从高到低，5销量从高到低，6实际销量从高到低 |

### product_variants 子项说明

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `product_id` | int | 是 | 商品 ID |
| `variant_id` | int | 是 | 变体 ID（SKU ID） |
| `discount_value` | int | 是 | 折扣值，含义取决于 seckill_type：1（固定折扣）为折扣百分比，2（固定减价）为减价金额，3（固定价格）为促销价格。传小数会被后端取整，请传整数 |
| `default_sale_count` | int | 是 | 默认销量（用于进度条计算），传 `0` 表示使用系统默认值 |
| `stock_type` | int | 是 | 库存类型：1=同商品库存，2=自定义库存 |
| `stock_qty_count` | int | 是 | 自定义库存数量，当 stock_type=2 时有效，stock_type=1 时传 `0` |

> **说明**：**没有 `promotional_price` 字段**。促销价（special_price）由后端根据 `discount_value` 和商品的划线价（compare_at_price）自动计算，无需提交。

### 页面装修字段（Step2）

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `banner_image` | string | 是 | Banner 图片路径，推荐尺寸 1920 × 300 px |
| `banner_image_show_type` | int | 是 | Banner 显示方式：1=两边留白（居中），2=铺满全屏 |
| `banner_text_status` | int | 是 | 文字横幅开关：1=开启，2=关闭 |
| `banner_text_title` | object | 是 | 促销文案，支持多语言（name + lang_params） |
| `banner_text_color_type` | int | 是 | 横幅配色类型：1=默认，2=自定义 |
| `banner_text_color_value` | object | 是 | 横幅自定义配色（timeType/text_color/countdown 等） |
| `sale_bar_status` | int | 是 | 进度条开关：1=开启，2=关闭 |
| `sale_bar_show_type` | int | 是 | 进度条展示方式：1=百分比，2=数字 |
| `sale_bar_color_value` | object | 是 | 进度条配色（含左上角标签颜色） |
| `product_detail_color_type` | int | 是 | 详情页横幅配色类型：1=默认，2=自定义 |
| `product_detail_color_value` | object | 是 | 详情页横幅配色 |
| `product_detail_title` | object | 是 | 详情页促销文案，支持多语言 |
| `product_detail_sale_bar_status` | int | 是 | 详情页进度条开关：1=开启，2=关闭 |
| `product_detail_sale_bar_show_type` | int | 是 | 详情页进度条展示方式：1=百分比，2=数字 |
| `product_detail_sale_bar_color_value` | object | 是 | 详情页进度条配色（仅背景色和渐变色） |

> 页面装修字段的详细说明和默认配色参考见 [限时促销-字段说明](./field.md) 第三、四章。

## 颜色处理

保存时若用户未指定 `banner_text_color_value` / `sale_bar_color_value` / `product_detail_color_value` / `product_detail_sale_bar_color_value` 等具体颜色，必须先运行 `node scripts/marketing/theme-colors.js` 读取模版装修主体配置并计算配色（详见 [限时促销-字段说明](./field.md) 的「配色自动生成规则」章节），禁止凭空编造颜色值。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-seckill/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 57,
  "name": "1111",
  "begin_at": "2024-05-23 11:14:23",
  "end_at": "2026-05-16 09:26:59",
  "is_long_time": 2,
  "seckill_type": 1,
  "product_type": 2,
  "product_value": [403],
  "product_sort": 1,
  "product_variants": [
    {
      "product_id": 7056,
      "variant_id": 48974,
      "discount_value": 33,
      "default_sale_count": 2,
      "stock_type": 1,
      "stock_qty_count": 0
    }
  ],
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
  }
}'
```

## 返回示例

```json
{
  "code": 200,
  "data": {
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
    "updated_at": "2026-08-05 12:01:04"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 保存后的活动完整数据 |
| `data.id` | int | 活动 ID（更新时保持不变，新增时为新生成的 ID） |
| `message` | string | 提示信息 |

data 字段说明与 [限时促销-列表](./list.md) 的 list 元素一致。

## 注意

1. 商品选择逻辑：指定专辑时通过 [限时促销-已勾选商品专辑](./get-selected-collection-ids.md) 查冲突，再通过 [限时促销-得到专辑下的商品列表](./get-selected-collection-product-ids.md) 得到商品；指定商品时通过 [限时促销-已勾选商品](./get-selected-product-ids.md) 查冲突，再通过 [限时促销-得到商品列表](./get-product-list.md) 得到商品数据。
2. 商品没有划线价格（compare_at_price）时无法参与限时促销，需丢弃该商品行。
3. 更新时建议先通过 [限时促销-详细](./info.md) 获取活动完整数据（含 product_variants），在此基础上修改后提交。
4. 活动开始/结束通过任务脚本执行（5 分钟检测一次，最大延时 5 分钟），开始/结束时会刷新系统缓存和 cf 缓存。
5. **错误码**：保存失败时返回 `106501002`（seckill save fail，具体错误见 message，如 `begin_at error`、`seckill_type error`、`product_variants is empty`、`banner_image_show_type error`）；活动时间与其他活动重叠时返回 `106501007`（该时段已存在其他范围的活动）。
