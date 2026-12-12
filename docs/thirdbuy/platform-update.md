# 电商平台导流-平台-更新

> 路径：`POST /api/skill/addons-thirdbuy/update-platform`
> 更新平台配置（状态、按钮颜色、优惠券文案、订阅配置、WhatsApp 信息等）。建议先通过 [电商平台导流-平台-详细](./platform-info.md) 获取信息，然后再更新。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 平台 ID |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `type` | string | 否 | 平台类型值（更新不需要改动） |
| `position` | int | 否 | 排序值（更新不需要改动） |
| `button_color_type` | int | 是 | 按钮颜色类型：1默认，2自定义 |
| `button_color_custom` | string | 条件必填 | 按钮自定义颜色，当 button_color_type=2 时有效且必填 |
| `coupon_status` | int | 是 | 优惠券状态：1开启，2关闭 |
| `coupon_title` | object | 是 | 优惠券标题名称，多语言字段 |
| `coupon_description` | object | 是 | 优惠券备注说明，多语言字段 |
| `coupon_button_title` | object | 是 | 优惠券按钮名称，多语言字段 |
| `coupon_button_color_type` | int | 是 | 优惠券-按钮颜色类型：1默认，2自定义 |
| `coupon_button_color_custom` | string | 条件必填 | 优惠券-按钮自定义颜色，当 coupon_button_color_type=2 时有效且必填 |
| `coupon_is_subscribe` | int | 是 | 是否订阅：1代表订阅，2代表不订阅 |
| `coupon_subscribe_button_title` | object | 条件必填 | 订阅按钮名称，多语言字段（coupon_is_subscribe=1 时有效且必填） |
| `coupon_subscribe_has_name` | int | 条件必填 | 是否需要姓名：1需要姓名，2不需要（coupon_is_subscribe=1 时有效且必填） |
| `whatsapp_info` | object | 条件必填 | WhatsApp 信息（type 为 whatsapp 时必填，其他平台不需要填写） |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `whatsapp_info.account` | string | 否 | WhatsApp 账号 |
| `whatsapp_info.coupon` | string | 否 | WhatsApp 优惠券 |
| `whatsapp_info.message` | object | 否 | 预填消息内容，多语言字段 |

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `type`、`position` 更新时不需要改动，传原值即可。
2. 多语言字段结构为 `{"name": "...", "lang_params": {...}}`，语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. 优惠券文案支持 `{title}` 占位符，展示时会替换为平台名称。
4. `whatsapp_info` 仅 type 为 whatsapp 的平台需要填写。
5. `custom_info`、`product_count` 已废弃，接口不接收这两个字段。
6. 建议先通过 [电商平台导流-平台-详细](./platform-info.md) 获取平台当前配置，在此基础上修改后提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/update-platform' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "type": "jd",
  "position": 0,
  "button_color_type": 1,
  "button_color_custom": "#E41713",
  "coupon_status": 2,
  "coupon_title": {
    "name": "Grab a coupon for {title}",
    "lang_params": {}
  },
  "coupon_description": {
    "name": "This coupon allows the holder to give it to anyone. No refund",
    "lang_params": {}
  },
  "coupon_button_title": {
    "name": "GO TO {title}",
    "lang_params": {}
  },
  "coupon_button_color_type": 1,
  "coupon_button_color_custom": "#000000",
  "coupon_is_subscribe": 2,
  "coupon_subscribe_button_title": {
    "name": "GET THE DEAL",
    "lang_params": {}
  },
  "coupon_subscribe_has_name": 2,
  "whatsapp_info": {
    "account": "",
    "coupon": "",
    "message": {
      "name": "",
      "lang_params": {}
    }
  },
  "id": 86
}'
```

## 补充说明（实测/建议）
1. > 更新平台配置（状态、按钮颜色、优惠券文案、订阅配置、WhatsApp 信息等）。建议先通过 [电商平台导流-平台-详细](./platform-info.md) 获取信息，然后再更新。
2. 建议先通过 [电商平台导流-平台-详细](./platform-info.md) 获取平台当前配置，在此基础上修改后提交。
3. 建议先 [platform-info](./platform-info.md) 获取当前配置，在此基础上修改提交。