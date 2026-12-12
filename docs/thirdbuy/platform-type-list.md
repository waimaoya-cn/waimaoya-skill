# 电商平台导流-平台类型-列表

> 路径：`GET /api/skill/addons-thirdbuy/get-platform-type-list`
> 获取平台类型列表（接口不分页，返回全部），包含系统平台（14 种）和店铺自定义平台。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "platform_types": {
      "system": [
        {
          "code": "whatsapp",
          "name": "WhatsApp"
        },
        {
          "code": "amazon",
          "name": "Amazon"
        },
        {
          "code": "aliexpress",
          "name": "Aliexpress"
        },
        {
          "code": "shopee",
          "name": "Shopee"
        },
        {
          "code": "alibaba",
          "name": "Alibaba"
        },
        {
          "code": "jd",
          "name": "JD"
        },
        {
          "code": "tmall",
          "name": "Tmall"
        },
        {
          "code": "lazada",
          "name": "Lazada"
        },
        {
          "code": "shein",
          "name": "Shein"
        },
        {
          "code": "wish",
          "name": "Wish"
        },
        {
          "code": "ebay",
          "name": "Ebay"
        },
        {
          "code": "walmart",
          "name": "Walmart"
        },
        {
          "code": "temu",
          "name": "Temu"
        },
        {
          "code": "custom",
          "name": "Custom"
        }
      ],
      "custom": [
        {
          "id": 15,
          "shop_id": 15,
          "code": "kakobuy",
          "name": "Kakobuy",
          "logo": "/custom_24/15/image/2025/08/19/c346190bc414da6623acb58a318bd247.png",
          "created_at": "2025-08-19 17:29:10",
          "updated_at": "2025-08-19 18:15:13"
        }
      ]
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 平台类型数据 |
| `data.platform_types` | object | 平台类型分组 |
| `data.platform_types.system` | array | 系统平台数组 |
| `data.platform_types.system[].code` | string | 平台简码 |
| `data.platform_types.system[].name` | string | 平台名称 |
| `data.platform_types.custom` | array | 店铺自定义平台数组 |
| `data.platform_types.custom[].id` | int | 自定义平台类型 ID |
| `data.platform_types.custom[].shop_id` | int | 店铺 ID |
| `data.platform_types.custom[].code` | string | 平台简码 |
| `data.platform_types.custom[].name` | string | 平台名称 |
| `data.platform_types.custom[].logo` | string | 平台 logo 图片路径 |
| `data.platform_types.custom[].created_at` | string | 创建时间 |
| `data.platform_types.custom[].updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意
1. **code**：平台简码，添加平台时 `platform_types` 数组使用该值。
2. **name**：平台名称。
3. **logo**：平台 logo 图片路径（自定义平台才有）。如果图片值不是 http 开头，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到图片的完整 URL。
4. 下拉条格式（含 logo/img 字段）请使用 [电商平台导流-平台类型-下拉条列表](./platform-types.md)。
5. 接口不分页，pageNum/pageSize 参数会被忽略；示例中的自定义平台仅为节选，实际返回店铺全部自定义平台。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-thirdbuy/get-platform-type-list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
