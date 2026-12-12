# google advertise-获取配置

> 路径：`GET /api/skill/addons-google/advertise-get`
> 获取 Google Ads 广告转化配置（conversions 转化目标数组）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "conversions": [
      {
        "conversion_id": "AW-1019036495",
        "conversion_label": "Yjp2CMGtlYEYEM-G9eUD",
        "conversion_goal": "purchase"
      },
      {
        "conversion_goal": "cart",
        "conversion_id": "AW-1019036495",
        "conversion_label": "zSIOCKWvlYEYEM-G9eUD"
      },
      {
        "conversion_goal": "checkout",
        "conversion_id": "AW-1019036495",
        "conversion_label": "IQNQCKivlYEYEM-G9eUD"
      },
      {
        "conversion_goal": "person",
        "conversion_id": "AW-1019036495",
        "conversion_label": "22222"
      },
      {
        "conversion_goal": "inquiry",
        "conversion_id": "AW-1019036495",
        "conversion_label": "33333"
      },
      {
        "conversion_goal": "email",
        "conversion_id": "AW-1019036495",
        "conversion_label": "44444"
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
| `data` | object | 广告转化配置 |
| `data.conversions` | array | 转化目标数组 |
| `data.conversions[].conversion_id` | string | Conversion ID |
| `data.conversions[].conversion_label` | string | Conversion Label |
| `data.conversions[].conversion_goal` | string | Conversion Goal（转化目标类型，通过 [google advertise-Conversion Goal](./advertise-goal-types.md) 获取） |
| `message` | string | 提示信息 |

## 注意

> 配置 Google ads 之前，必须配置 GA（google analysis），否则 google advertise 将无法使用！

1. `conversion_goal` 为下拉条格式，需要通过 [google advertise-Conversion Goal](./advertise-goal-types.md) 接口获取数据，然后选择一个。
2. 本接口与 [google advertise-保存配置](./advertise-set.md) 接口配对使用：先调用本接口获取当前转化配置，修改后再调用保存配置接口保存。
3. B2B 和 B2C 店铺的广告转化目标不同，配置前请确认店铺类型。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-google/advertise-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
