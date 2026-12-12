# 弹窗公告-得到满减活动详情

> 路径：`GET /api/skill/addons-popup/get-by-rebate-id`
> 根据满减活动 ID（rebate_id）获取关联的弹窗公告详情。用于满减活动弹窗（type 为 `campaign_rebate`）与满减活动的关联查询。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `rebate_id` | int | 是 | 满减活动 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "popup": {
      "id": 88,
      "shop_id": 15,
      "name": "活动测试满件打折",
      "status": 1,
      "type": "campaign_rebate",
      "diy_style": {
        "global": {
          "device": 1,
          "bg_color": "rgba(0, 0, 0, 0.6)",
          "width": 480,
          "manual_control": 1
        },
        "before": {
          "bg_color1": "#FF704F",
          "bg_color2": "#FF274B",
          "bg_image": "",
          "bg_image_size": 1,
          "bg_image_align": "center",
          "title": {
            "name": "SPECIAL OFFER",
            "lang_params": []
          },
          "tip_msg": {
            "name": "*Discounts would automatically apply when placing an order",
            "lang_params": []
          },
          "shop_now_text": {
            "name": "COLLECT ALL",
            "lang_params": []
          },
          "rebate_id": 44,
          "shop_now_url": {
            "url_type": "",
            "url_value": "",
            "object_id": "",
            "object_title": ""
          },
          "title_color": "#fefffe",
          "coupon_bg_color": "#FFFBF2",
          "coupon_color": "#FF2F4B",
          "coupon_color2": "#b06410",
          "shop_now_text_color": "#FF0022",
          "shop_now_bg_color": "#FFF3BE",
          "tip_msg_color": "#FFFFFF"
        }
      },
      "trigger_condition": {
        "page_view_type": 1,
        "specify_page": {
          "page_type": [],
          "url": [
            {
              "type": 1,
              "url_key": ""
            }
          ]
        },
        "trigger_type": 1,
        "delay_type": 1,
        "delay_value": 8,
        "frequency_type": 2,
        "frequency_value": "",
        "stop": [
          {
            "type": 3,
            "value": ""
          }
        ]
      },
      "target_customer": [
        {
          "type": 1,
          "value": 1
        },
        {
          "type": 2,
          "value": 1
        },
        {
          "type": 3,
          "value_type": 1,
          "value_begin": 1,
          "value_end": ""
        }
      ],
      "active_begin": 1775894728,
      "active_end": 0,
      "rebate_id": 44,
      "created_at": "2026-08-03 10:34:48",
      "updated_at": "2026-08-03 10:43:33"
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.popup` | object | 与满减活动关联的弹窗公告数据 |
| `data.popup.id` | int | 弹窗公告 ID |
| `data.popup.shop_id` | int | 店铺 ID |
| `data.popup.name` | string | 弹窗公告名称 |
| `data.popup.status` | int | 状态：1开启，2关闭 |
| `data.popup.type` | string | 弹窗公告类型（此处为 campaign_rebate 满减活动） |
| `data.popup.diy_style` | object | 弹窗样式，见 [弹窗公告-字段说明](./field.md) |
| `data.popup.trigger_condition` | object | 触发条件，见 [弹窗公告-字段说明](./field.md) |
| `data.popup.target_customer` | array | 顾客范围，见 [弹窗公告-字段说明](./field.md) |
| `data.popup.active_begin` | int | 生效时间-开始时间（时间戳） |
| `data.popup.active_end` | int | 生效时间-结束时间（时间戳），0 代表长期有效 |
| `data.popup.rebate_id` | int | 关联的满减活动 ID |
| `data.popup.created_at` | string | 创建时间 |
| `data.popup.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意
1. `rebate_id` 为必填参数，传入满减活动 ID。
2. 该接口用于查询与满减活动关联的弹窗公告；若该满减活动未创建关联的弹窗公告，返回结果中的 `popup` 可能为空，请以实际返回为准。
3. `rebate_id` 获取流程：先调用 [满减活动-类型](../rebate/types.md) 得到满减活动类型，再调用 [满减活动-列表](../rebate/list.md)（rebate_status=2）获取**进行中**的满减活动列表，取 `list[0].id` 填入（详见 [弹窗公告-字段说明](./field.md)）。
4. `diy_style`、`trigger_condition`、`target_customer` 为复杂嵌套字段，字段说明详见 [弹窗公告-字段说明](./field.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-popup/get-by-rebate-id?rebate_id=44' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```

## 补充说明（实测/建议）
1. ⚠️ 该接口返回的 `active_begin` 为**时间戳**（int），与 info/list 返回的字符串格式不同。