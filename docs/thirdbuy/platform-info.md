# 电商平台导流-平台-详细

> 路径：`GET /api/skill/addons-thirdbuy/get-platform-info`
> 获取单个平台的完整配置详情（含优惠券文案、按钮颜色、订阅配置、WhatsApp 信息等）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 平台 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "info": {
      "id": 85,
      "shop_id": 15,
      "status": 2,
      "type": "custom",
      "position": 0,
      "button_color_type": 1,
      "button_color_custom": "#FF6000",
      "coupon_status": 2,
      "coupon_title": {
        "name": "Grab a coupon for {title}",
        "lang_params": []
      },
      "coupon_description": {
        "name": "This coupon allows the holder to give it to anyone. No refund",
        "lang_params": []
      },
      "coupon_button_title": {
        "name": "GO TO {title}",
        "lang_params": []
      },
      "coupon_button_color_type": 1,
      "coupon_button_color_custom": "#000000",
      "coupon_is_subscribe": 2,
      "coupon_subscribe_button_title": {
        "name": "GET THE DEAL",
        "lang_params": []
      },
      "coupon_subscribe_has_name": 2,
      "whatsapp_info": {
        "account": "",
        "coupon": "",
        "name": {
          "name": "Custom1",
          "lang_params": []
        },
        "message": {
          "name": "Customize the buy2",
          "lang_params": []
        }
      },
      "product_count": 1,
      "created_at": "2026-03-08 14:32:26",
      "updated_at": "2026-03-23 21:23:11"
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 平台数据 |
| `data.info` | object | 平台详情 |
| `data.info.id` | int | 平台 ID |
| `data.info.shop_id` | int | 店铺 ID |
| `data.info.status` | int | 状态：1开启，2关闭 |
| `data.info.type` | string | 平台类型简码 |
| `data.info.position` | int | 排序值 |
| `data.info.button_color_type` | int | 按钮颜色类型：1默认，2自定义 |
| `data.info.button_color_custom` | string | 按钮自定义颜色（button_color_type=2 时有值） |
| `data.info.coupon_status` | int | 优惠券状态：1开启，2关闭 |
| `data.info.coupon_title` | object | 优惠券标题名称，多语言字段 |
| `data.info.coupon_description` | object | 优惠券备注说明，多语言字段 |
| `data.info.coupon_button_title` | object | 优惠券按钮名称，多语言字段 |
| `data.info.coupon_button_color_type` | int | 优惠券-按钮颜色类型：1默认，2自定义 |
| `data.info.coupon_button_color_custom` | string | 优惠券-按钮自定义颜色（coupon_button_color_type=2 时有值） |
| `data.info.coupon_is_subscribe` | int | 是否订阅：1订阅，2不订阅 |
| `data.info.coupon_subscribe_button_title` | object | 订阅按钮名称，多语言字段 |
| `data.info.coupon_subscribe_has_name` | int | 是否需要姓名：1需要，2不需要 |
| `data.info.whatsapp_info` | object | WhatsApp 平台专属信息（type 为 whatsapp 时有值） |
| `data.info.whatsapp_info.account` | string | WhatsApp 账号 |
| `data.info.whatsapp_info.coupon` | string | WhatsApp 优惠券 |
| `data.info.whatsapp_info.name` | object | WhatsApp 名称，多语言字段 |
| `data.info.whatsapp_info.message` | object | WhatsApp 预填消息内容，多语言字段 |
| `data.info.product_count` | int | 已关联商品个数 |
| `data.info.created_at` | string | 创建时间 |
| `data.info.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意
1. 多语言字段结构为 `{"name": "...", "lang_params": {...}}`，语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
2. 优惠券文案支持 `{title}` 占位符，展示时会替换为平台名称。
3. 该接口返回的数据可作为 [电商平台导流-平台-更新](./platform-update.md) 请求体的参考。
4. `id` 为空或不存在时，接口返回 code = 200、data.info = null（并非错误）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-thirdbuy/get-platform-info?id=85' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
