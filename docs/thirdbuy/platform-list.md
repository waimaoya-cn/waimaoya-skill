# 电商平台导流-平台-列表

> 路径：`GET /api/skill/addons-thirdbuy/get-platform-list`
> 获取店铺已添加的电商平台列表（含平台状态、排序、按钮颜色、商品个数等）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "platform_info": [
      {
        "id": 87,
        "shop_id": 15,
        "type": "tmall",
        "position": 0,
        "status": 1,
        "product_count": 0,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 86,
        "shop_id": 15,
        "type": "jd",
        "position": 0,
        "status": 1,
        "product_count": 0,
        "button_color_type": 1,
        "button_color_custom": "#E41713"
      },
      {
        "id": 84,
        "shop_id": 15,
        "type": "temu",
        "position": 3,
        "status": 1,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 83,
        "shop_id": 15,
        "type": "walmart",
        "position": 4,
        "status": 1,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": "#0071DC"
      },
      {
        "id": 82,
        "shop_id": 15,
        "type": "wish",
        "position": 5,
        "status": 1,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 81,
        "shop_id": 15,
        "type": "whatsapp",
        "position": 6,
        "status": 1,
        "product_count": 0,
        "button_color_type": 1,
        "button_color_custom": "#25D366"
      },
      {
        "id": 80,
        "shop_id": 15,
        "type": "shein",
        "position": 2,
        "status": 1,
        "product_count": 3,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 79,
        "shop_id": 15,
        "type": "lazada",
        "position": 7,
        "status": 1,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 76,
        "shop_id": 15,
        "type": "alibaba",
        "position": 10,
        "status": 1,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 64,
        "shop_id": 15,
        "type": "kakobuy",
        "position": 11,
        "status": 1,
        "product_count": 1,
        "button_color_type": 2,
        "button_color_custom": "#9F084C"
      },
      {
        "id": 63,
        "shop_id": 15,
        "type": "mulebuy",
        "position": 13,
        "status": 2,
        "product_count": 1,
        "button_color_type": 2,
        "button_color_custom": "#B018E7"
      },
      {
        "id": 62,
        "shop_id": 15,
        "type": "joyagoo",
        "position": 12,
        "status": 1,
        "product_count": 1,
        "button_color_type": 2,
        "button_color_custom": "#5E0CD7"
      },
      {
        "id": 61,
        "shop_id": 15,
        "type": "cssbuy",
        "position": 14,
        "status": 2,
        "product_count": 1,
        "button_color_type": 2,
        "button_color_custom": "#91A0B4"
      },
      {
        "id": 60,
        "shop_id": 15,
        "type": "acbuy",
        "position": 15,
        "status": 2,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 58,
        "shop_id": 15,
        "type": "cnfans",
        "position": 17,
        "status": 2,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 57,
        "shop_id": 15,
        "type": "amazon",
        "position": 18,
        "status": 2,
        "product_count": 2,
        "button_color_type": 2,
        "button_color_custom": "#095BC8"
      },
      {
        "id": 56,
        "shop_id": 15,
        "type": "ebay",
        "position": 19,
        "status": 2,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 53,
        "shop_id": 15,
        "type": "aliexpress",
        "position": 20,
        "status": 2,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      },
      {
        "id": 52,
        "shop_id": 15,
        "type": "shopee",
        "position": 21,
        "status": 2,
        "product_count": 1,
        "button_color_type": 1,
        "button_color_custom": ""
      }
    ]
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 平台数据 |
| `data.platform_info` | array | 平台数组 |
| `data.platform_info[].id` | int | 平台 ID |
| `data.platform_info[].shop_id` | int | 店铺 ID |
| `data.platform_info[].type` | string | 平台类型简码（amazon、jd、custom、temu 等） |
| `data.platform_info[].position` | int | 排序值 |
| `data.platform_info[].status` | int | 状态：1开启，2关闭 |
| `data.platform_info[].product_count` | int | 已关联商品个数 |
| `data.platform_info[].button_color_type` | int | 按钮颜色类型：1默认，2自定义 |
| `data.platform_info[].button_color_custom` | string | 按钮自定义颜色（button_color_type=2 时有值） |
| `message` | string | 提示信息 |

## 注意
1. 平台类型简码 `type` 为平台标识，如 `amazon`、`jd`、`custom` 等。
2. 平台详情（优惠券文案、订阅配置等）通过 [电商平台导流-平台-详细](./platform-info.md) 获取。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-thirdbuy/get-platform-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
