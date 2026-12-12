# google advertise-Conversion Goal

> 路径：`GET /api/skill/addons-google/get-advertise-goal-types`
> 获取 Google Ads 广告转化目标类型（Conversion Goal）列表，供保存广告转化配置时选择。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "purchase": {
      "text": "购买",
      "code": "purchase"
    },
    "checkout": {
      "text": "开始结账",
      "code": "checkout"
    },
    "cart": {
      "text": "添加到购物车",
      "code": "cart"
    },
    "inquiry": {
      "text": "提交潜在客户表单",
      "code": "inquiry"
    },
    "person": {
      "text": "联系人",
      "code": "person"
    },
    "phone": {
      "text": "联系人-手机号",
      "code": "phone"
    },
    "email": {
      "text": "联系人-邮箱",
      "code": "email"
    },
    "whatsapp": {
      "text": "联系人-whatsapp",
      "code": "whatsapp"
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 转化目标类型对象，key 为转化目标 code |
| `data.{code}.text` | string | 转化目标显示名称 |
| `data.{code}.code` | string | 转化目标 code，保存配置时 `conversion_goal` 使用该值 |
| `message` | string | 提示信息 |

## 附加表格（枚举/配置）

| code | text | 说明 |
|------|------|------|
| purchase | 购买 | 用户完成购买 |
| checkout | 开始结账 | 用户开始结账 |
| cart | 添加到购物车 | 用户添加商品到购物车 |
| inquiry | 提交潜在客户表单 | 用户提交潜在客户表单 |
| person | 联系人 | 用户留下联系人信息 |
| phone | 联系人-手机号 | 用户留下手机号 |
| email | 联系人-邮箱 | 用户留下邮箱 |
| whatsapp | 联系人-whatsapp | 用户留下 whatsapp |

## 注意
1. 返回的 `code` 用于 [google advertise-保存配置](./advertise-set.md) 的 `conversions[].conversion_goal` 字段。
2. B2B 和 B2C 店铺的广告转化目标不同，请根据店铺类型选择合适的转化目标。
3. B2C 店铺返回的目标类型为：purchase、checkout、cart、inquiry、person、phone、email、whatsapp；B2B 店铺返回的目标类型为：inquiry、person、phone、email、whatsapp。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-google/get-advertise-goal-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
