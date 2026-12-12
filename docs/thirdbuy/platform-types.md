# 电商平台导流-平台类型-下拉条列表

> 路径：`GET /api/skill/addons-thirdbuy/get-platform-types`
> 获取平台类型下拉条列表（以对象形式返回，key 为平台简码），用于添加平台时的下拉选择。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "whatsapp": {
      "text": "WhatsApp",
      "code": "whatsapp",
      "logo": ""
    },
    "amazon": {
      "text": "Amazon",
      "code": "amazon",
      "logo": ""
    },
    "aliexpress": {
      "text": "Aliexpress",
      "code": "aliexpress",
      "logo": ""
    },
    "shopee": {
      "text": "Shopee",
      "code": "shopee",
      "logo": ""
    },
    "alibaba": {
      "text": "Alibaba",
      "code": "alibaba",
      "logo": ""
    },
    "jd": {
      "text": "JD",
      "code": "jd",
      "logo": ""
    },
    "tmall": {
      "text": "Tmall",
      "code": "tmall",
      "logo": ""
    },
    "lazada": {
      "text": "Lazada",
      "code": "lazada",
      "logo": ""
    },
    "shein": {
      "text": "Shein",
      "code": "shein",
      "logo": ""
    },
    "wish": {
      "text": "Wish",
      "code": "wish",
      "logo": ""
    },
    "ebay": {
      "text": "Ebay",
      "code": "ebay",
      "logo": ""
    },
    "walmart": {
      "text": "Walmart",
      "code": "walmart",
      "logo": ""
    },
    "temu": {
      "text": "Temu",
      "code": "temu",
      "logo": ""
    },
    "custom": {
      "text": "Custom",
      "code": "custom",
      "logo": ""
    },
    "kakobuy": {
      "text": "Kakobuy",
      "code": "kakobuy",
      "img": "/custom_24/15/image/2025/08/19/c346190bc414da6623acb58a318bd247.png"
    },
    "mulebuy": {
      "text": "Mulebuy",
      "code": "mulebuy",
      "img": "/custom_24/15/image/2025/08/19/a8c6c3666fd64afdf1b15951e7a02f03.jpeg"
    },
    "joyagoo": {
      "text": "Joyagoo",
      "code": "joyagoo",
      "img": "/custom_24/15/image/2025/08/19/716cf37927ddc9be7135b47fe5284244.png"
    },
    "cssbuy": {
      "text": "Cssbuy",
      "code": "cssbuy",
      "img": "/custom_24/15/image/2025/08/19/a94e9b71458f01916dc3be4f2903b318.webp"
    },
    "acbuy": {
      "text": "Acbuy",
      "code": "acbuy",
      "img": "/custom_24/15/image/2025/08/19/9231e35147ca697cb15d081aecdb1741.png"
    },
    "oopbuy": {
      "text": "Oopbuy",
      "code": "oopbuy",
      "img": "/custom_24/15/image/2025/08/19/57e9fe3fe3d7cf3ad9365f7156bc4fe7.png"
    },
    "cnfans": {
      "text": "Cnfans",
      "code": "cnfans",
      "img": "/custom_24/15/image/2025/08/19/776700d4571a314183eaf18ae9514a0d.webp"
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 平台类型对象，key 为平台简码 |
| `data.{code}.text` | string | 平台显示名称 |
| `data.{code}.code` | string | 平台简码 |
| `data.{code}.logo` | string | 平台 logo（系统平台，通常为空字符串） |
| `data.{code}.img` | string | 平台 logo 图片路径（自定义平台使用 img 字段） |
| `message` | string | 提示信息 |

## 注意
1. 系统平台使用 `logo` 字段（通常为空），自定义平台使用 `img` 字段存放 logo 图片路径。
2. 对象的 key 即平台简码，添加平台时 [电商平台导流-添加多个平台](./platform-add-mutil.md) 的 `platform_types` 数组使用该值。
3. 自定义平台的 img 图片路径如果不是 http 开头，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-thirdbuy/get-platform-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
