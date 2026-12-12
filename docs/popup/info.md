# 弹窗公告-详细

> 路径：`GET /api/skill/addons-popup/info`
> 获取单个弹窗公告详情。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 弹窗公告 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 85,
    "shop_id": 15,
    "name": "订阅弹窗",
    "status": 1,
    "type": "subscribe_1",
    "diy_style": {
      "global": {
        "device": 1,
        "bg_color": "rgba(0, 0, 0, 0.6)",
        "width": 610,
        "manual_control": 1
      },
      "before": {
        "title": {
          "name": "Subscribe for Newsletter",
          "lang_params": []
        },
        "description": {
          "name": "Join our email list to receive updates and exclusive offers directly in your inbox.",
          "lang_params": []
        },
        "subscribe_text": {
          "name": "subscribe",
          "lang_params": []
        },
        "nothanks_text": {
          "name": "No thanks",
          "lang_params": []
        },
        "title_color": "#000000",
        "bg_color": "#FFFFFF",
        "description_color": "#999999",
        "bg_image": "",
        "bg_image_size": 1,
        "bg_image_align": "center",
        "input_bg_color": "#FFFFFF",
        "input_text_color": "#333333",
        "input_border_color": "#000000",
        "subscribe_text_color": "#FFFFFF",
        "subscribe_bg_color": "#000000",
        "subscribe_border_color": "#000000",
        "nothanks_color": "#000000"
      },
      "after": {
        "bg_color": "#FFFFFF",
        "bg_image": "",
        "bg_image_size": 1,
        "bg_image_align": "center",
        "title": {
          "name": "Thank you for subscribing",
          "lang_params": []
        },
        "title_color": "#000000",
        "description": {
          "name": "We look forward to keeping you posted.",
          "lang_params": []
        },
        "description_color": "#000000",
        "coupon_info": {
          "id": "",
          "code": "",
          "name": ""
        },
        "coupon_color": "#D80000",
        "continue_text": {
          "name": "Continue Shopping",
          "lang_params": []
        },
        "continue_text_color": "#FFFFFF",
        "continue_bg_color": "#000000",
        "continue_border_color": "#000000",
        "continue_url": {
          "url_type": "",
          "url_value": "",
          "object_id": "",
          "object_title": ""
        }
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
    "active_begin": "2026-08-02 23:48:18",
    "active_end": 0,
    "rebate_id": 0,
    "created_at": "2026-08-02 23:48:28",
    "updated_at": "2026-08-02 23:48:28"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.id` | int | 弹窗公告 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.name` | string | 弹窗公告名称 |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.type` | string | 弹窗公告类型，见 [弹窗公告-类型列表](./types.md) |
| `data.diy_style` | object | 弹窗样式，见 [弹窗公告-字段说明](./field.md) |
| `data.trigger_condition` | object | 触发条件，见 [弹窗公告-字段说明](./field.md) |
| `data.target_customer` | array | 顾客范围，见 [弹窗公告-字段说明](./field.md) |
| `data.active_begin` | string | 生效时间-开始时间（格式 `YYYY-MM-DD HH:mm:ss`） |
| `data.active_end` | string | 生效时间-结束时间：长期有效时返回 `"0"`；有结束时间时返回字符串时间（格式 `YYYY-MM-DD HH:mm:ss`） |
| `data.rebate_id` | int | 满减活动 ID（type 为 campaign_rebate 时有效），0 代表未关联 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意
1. `id` 为必填参数，传入弹窗公告 ID。
2. `diy_style`、`trigger_condition`、`target_customer` 为复杂嵌套字段，字段说明详见 [弹窗公告-字段说明](./field.md)。
3. 通过该接口可以获取弹窗公告的完整数据，创建/更新弹窗时可在此基础上修改后提交。
4. 多语言字段店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
5. **错误码**：`id` 为空时返回 `105001001`（popup id is empty）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-popup/info?id=85' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
