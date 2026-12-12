# 满减活动-复制

> 路径：`POST /api/skill/addons-rebate/copy`
> 复制满减活动，生成一个全新活动。复制时可指定新活动的名称、开始/结束时间和是否长期有效，其余配置（满减类型、优惠规则、商品范围、展示配置等）与原活动保持一致。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 要复制的满减活动 ID（源活动） |
| `new_name` | string | 是 | 新满减活动名称 |
| `new_begin_at` | string | 否 | 新活动-开始时间，如 `2026-09-19 14:10:30` |
| `new_end_at` | string | 否 | 新活动-结束时间，如 `2026-09-29 14:10:29` |
| `new_is_long_time` | int | 是 | 新活动是否长期有效：1=长期有效，2=限时活动 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "shop_id": 15,
    "name": "3232",
    "begin_at": "2026-09-19 14:10:30",
    "end_at": "2026-09-29 14:10:29",
    "is_long_time": 2,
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
    "status": 1,
    "created_at": "2026-08-03 14:11:49",
    "updated_at": "2026-08-03 14:11:49",
    "id": 47
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 复制生成的新满减活动完整数据（含新生成的 `id`、`status`、`created_at`、`updated_at`） |
| `data.id` | int | 新满减活动 ID |
| `message` | string | 提示信息 |

data 字段说明与 [满减活动-详细](./info.md) 的 data 字段一致。

## 注意
1. 复制后生成的是**全新活动**（返回新 `id`），原活动不受影响。
2. `new_begin_at` 支持两种时间格式：`2026-09-19T06:10:30.000Z`（ISO 8601 格式，UTC 时间，系统会自动转换为店铺时区）或 `2026-09-19 14:10:30`（直接传店铺本地时间）。
3. `new_is_long_time=2`（限时活动）时，建议同时设置 `new_begin_at` 和 `new_end_at`。
4. 复制的活动默认状态为启用（status=1），如需停止请调用 [满减活动-结束活动](./end.md)。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-rebate/copy' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 45,
  "new_name": "3232",
  "new_begin_at": "2026-09-19T06:10:30.000Z",
  "new_end_at": "2026-09-29 14:10:29",
  "new_is_long_time": 2
}'
```

## 补充说明（实测/建议）
1. `new_is_long_time=2`（限时活动）时，建议同时设置 `new_begin_at` 和 `new_end_at`。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `new_is_long_time` | int | 是 | 1=长期有效，2=限时（限时建议同时传 begin/end） |