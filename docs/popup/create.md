# 弹窗公告-创建

> 路径：`POST /api/skill/addons-popup/create`
> 创建弹窗公告。需指定弹窗类型、状态、名称、样式（diy_style）、触发条件（trigger_condition）、顾客范围（target_customer）、生效时间等。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `type` | string | 是 | 弹窗公告类型，通过 [弹窗公告-类型列表](./types.md) 获取 |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `name` | string | 是 | 弹窗公告名称 |
| `diy_style` | object | 是 | 弹窗公告的样式配置，详见 [弹窗公告-字段说明](./field.md) |
| `trigger_condition` | object | 是 | 弹窗公告的触发条件配置，详见 [弹窗公告-字段说明](./field.md) |
| `target_customer` | array | 是 | 弹窗公告的顾客范围配置，详见 [弹窗公告-字段说明](./field.md) |
| `active_begin` | string | 是 | 生效时间-开始时间，如 `2026-04-11 16:05:28` |
| `active_end` | string | 否 | 生效时间-结束时间，不传或传 `"0"` 代表长期有效；非长期有效时传 `YYYY-MM-DD HH:mm:ss` 格式 |
| `rebate_id` | int | 条件必填 | 进行中的满减活动 ID，当 type 为 `campaign_rebate`（满减活动）时必填。获取流程：先调用 [满减活动-类型](../rebate/types.md) 得到满减活动类型，再调用 [满减活动-列表](../rebate/list.md)（rebate_status=2）获取进行中满减活动列表，取 `list[0].id` 填入。详细流程见 [弹窗公告-字段说明](./field.md) |

> **注意**：`diy_style`、`trigger_condition`、`target_customer` 为复杂嵌套字段，建议先通过 [弹窗公告-详细](./info.md) 或 [弹窗公告-列表](./list.md) 获取已有弹窗的完整数据，在此基础上修改后提交。

### 三个复杂字段的构造要点

| 字段 | 是否随类型变化 | 构造方法 |
|------|------|------|
| `diy_style` | 是（因类型而异） | 从 [弹窗公告-字段说明](./field.md) 第九章中选择**对应弹窗类型**的 `diy_style` 结构来构造（不同弹窗类型的 JSON 结构存在差异） |
| `trigger_condition` | 否（全类型通用） | 10 种类型的结构完全一样，直接复制 [弹窗公告-字段说明](./field.md) 第三章的通用示例即可 |
| `target_customer` | 否（全类型通用） | 10 种类型的结构完全一样，直接复制 [弹窗公告-字段说明](./field.md) 第四章的通用示例即可 |

**校验说明**：`name`、`status`（1/2）、`type`（合法类型 code）、`diy_style`（非空对象）、`trigger_condition`（非空对象）、`target_customer`（非空数组）、`active_begin` 为必填；`active_end` 选填（默认 0 长期有效）；type 为 `campaign_rebate` 时 `rebate_id` 必填。

**错误码**：保存失败时返回 `105001002`（popup save fail，具体错误见 message，如 `name is empty`、`status error`、`type error`、`rebate_id is empty`、`active_begin is empty`）。

## 返回示例

```json
{
  "code": 200,
  "data": {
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
        "rebate_id": 42,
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
    "active_begin": "2026-04-11 16:05:28",
    "active_end": 0,
    "rebate_id": 42,
    "created_at": "2026-08-03 10:34:48",
    "updated_at": "2026-08-03 10:34:48",
    "id": 88
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 创建成功后的弹窗公告完整数据（含新生成的 `id`、`created_at`、`updated_at`） |
| `data.id` | int | 新创建的弹窗公告 ID |
| `message` | string | 提示信息 |

data 字段说明与 [弹窗公告-详细](./info.md) 的 data 字段一致。

## 附加表格（枚举/配置）

| 字段 | 是否随类型变化 | 构造方法 |
|------|------|------|
| `diy_style` | 是（因类型而异） | 从 [弹窗公告-字段说明](./field.md) 第九章中选择**对应弹窗类型**的 `diy_style` 结构来构造（不同弹窗类型的 JSON 结构存在差异） |
| `trigger_condition` | 否（全类型通用） | 10 种类型的结构完全一样，直接复制 [弹窗公告-字段说明](./field.md) 第三章的通用示例即可 |
| `target_customer` | 否（全类型通用） | 10 种类型的结构完全一样，直接复制 [弹窗公告-字段说明](./field.md) 第四章的通用示例即可 |

## 注意

> `diy_style`、`trigger_condition`、`target_customer` 为复杂嵌套字段，建议先通过 [弹窗公告-详细](./info.md) 或 [弹窗公告-列表](./list.md) 获取已有弹窗的完整数据，在此基础上修改后提交。

1. `type` 必须为 [弹窗公告-类型列表](./types.md) 返回的 code 之一。
2. `rebate_id` 仅在 type 为 `campaign_rebate`（满减活动）时必填，且必须是**进行中**的满减活动。获取流程：先调用 [满减活动-类型](../rebate/types.md) 得到满减活动类型，再调用 [满减活动-列表](../rebate/list.md)（rebate_status=2）获取进行中满减活动列表，取 `list[0].id` 填入（详见 [弹窗公告-字段说明](./field.md)）。
3. `diy_style`、`trigger_condition`、`target_customer` 为复杂嵌套字段，详见 [弹窗公告-字段说明](./field.md)。
4. 多语言字段店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
5. 创建后可对弹窗进行预览、更改状态等操作，并前往前台商城查看具体效果。
6. `diy_style` 必须按弹窗类型对应构造：10 种类型的 `diy_style` JSON 结构存在差异（详见 [弹窗公告-字段说明](./field.md) 第九章）；而 `trigger_condition`、`target_customer` 全类型通用，直接复用字段说明文档中的通用示例即可。
7. **颜色处理**：创建时若用户未指定 `diy_style` 中的具体颜色，必须先运行 `node scripts/marketing/theme-colors.js` 读取模版装修主体配置并计算配色（详见 [弹窗公告-字段说明](./field.md) 的「配色自动生成规则」章节），禁止凭空编造颜色值。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-popup/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "name": "满减活动弹窗",
  "type": "campaign_rebate",
  "status": 1,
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
      "rebate_id": 42,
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
  "active_begin": "2026-04-11 16:05:28",
  "active_end": 0,
  "name": "活动测试满件打折",
  "rebate_id": 42
}'
```
