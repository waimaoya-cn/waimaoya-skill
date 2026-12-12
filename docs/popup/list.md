# 弹窗公告-列表

> 路径：`GET /api/skill/addons-popup/list`
> 分页获取弹窗公告列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，从 1 开始。不传默认第 1 页 |
| `pageSize` | int | 否 | 每页数量。不传默认 20 条 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
      }
    ],
    "total": 37,
    "pageSize": 2,
    "totalPage": 19
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.list` | array | 弹窗公告列表 |
| `data.list[].id` | int | 弹窗公告 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].name` | string | 弹窗公告名称 |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].type` | string | 弹窗公告类型，见 [弹窗公告-类型列表](./types.md) |
| `data.list[].diy_style` | object | 弹窗样式，见 [弹窗公告-字段说明](./field.md) |
| `data.list[].trigger_condition` | object | 触发条件，见 [弹窗公告-字段说明](./field.md) |
| `data.list[].target_customer` | array | 顾客范围，见 [弹窗公告-字段说明](./field.md) |
| `data.list[].active_begin` | string | 生效时间-开始时间（格式 `YYYY-MM-DD HH:mm:ss`） |
| `data.list[].active_end` | string | 生效时间-结束时间：长期有效时返回 `"0"`；有结束时间时返回字符串时间（格式 `YYYY-MM-DD HH:mm:ss`） |
| `data.list[].rebate_id` | int | 满减活动 ID（type 为 campaign_rebate 时有效），0 代表未关联 |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总记录数 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意
1. `pageNum`、`pageSize` 为选填参数，不传时默认返回第 1 页、每页 20 条。
2. `diy_style`、`trigger_condition`、`target_customer` 为复杂嵌套字段，字段说明详见 [弹窗公告-字段说明](./field.md)。
3. 多语言字段（title、description 等）店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
4. 满减活动弹窗（type 为 `campaign_rebate`）会关联进行中的满减活动，`rebate_id` 通过 [满减活动-列表](../rebate/list.md) 获取（rebate_status=2）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-popup/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
