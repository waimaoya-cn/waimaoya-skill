# 商品购买弹幕-获取配置

> 路径：`GET /api/skill/addons-barrage/get`
> 获取商品购买弹幕插件的配置信息（开关状态、时长、间隔、顾客信息、购买文案、样式颜色等）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 2,
    "duration": 3,
    "interval_time": 1,
    "background_transparency": 84,
    "customer_type": 2,
    "customers": [
      {
        "name": "Quinn Ward",
        "country_code": "SM"
      },
      {
        "name": "Charles Moore",
        "country_code": "MP"
      },
      {
        "name": "Lia Mack2",
        "country_code": "NR"
      },
      {
        "name": "Diana Wright",
        "country_code": "SM"
      },
      {
        "name": "Kaitlyn Young",
        "country_code": "SM"
      },
      {
        "name": "Joseph Wilson",
        "country_code": "NE"
      },
      {
        "name": "Donald Martin",
        "country_code": "SM"
      },
      {
        "name": "Ari Greer",
        "country_code": "MK"
      },
      {
        "name": "Victoria Gonzalez",
        "country_code": "MP"
      },
      {
        "name": "Camila Riley",
        "country_code": "NE"
      },
      {
        "name": "Greg Bowman",
        "country_code": "NE"
      },
      {
        "name": "Lia Mack",
        "country_code": "SM"
      },
      {
        "name": "Tim Moss",
        "country_code": "MP"
      },
      {
        "name": "Arthur Mathis",
        "country_code": "MK"
      },
      {
        "name": "Ashley Thompson",
        "country_code": "MP"
      },
      {
        "name": "Barbara Davis",
        "country_code": "MP"
      },
      {
        "name": "Marissa Lucas",
        "country_code": "MK"
      },
      {
        "name": "Mary Smith",
        "country_code": "NE"
      },
      {
        "name": "Trinity Ferguson",
        "country_code": "MK"
      },
      {
        "name": "Gary Young",
        "country_code": "MK"
      }
    ],
    "purchase_copywriting": {
      "name": "{{name}} bought this items 112",
      "language": {
        "cn": "{{name}} 购买了此商品sss",
        "ja": "{{name}} sssssはこのアイテムを購入しました",
        "ko": "{{name}} sssss는 이 아이템을 구매했습니다."
      }
    },
    "color_type": 1,
    "background_color": "#29A6F9",
    "text_color": "#FFFFFF"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.duration` | int | 弹幕持续时间（秒） |
| `data.interval_time` | int | 间隔时间（弹幕切换，秒） |
| `data.background_transparency` | int | 背景透明，百分比（如 84 代表 84% 透明度） |
| `data.customer_type` | int | 顾客来源：1真实顾客，2真实顾客+虚拟顾客，3虚拟顾客 |
| `data.customers` | array | 商品购买弹幕顾客信息（虚拟顾客列表） |
| `data.customers[].name` | string | 顾客姓名 |
| `data.customers[].country_code` | string | 国家代码 |
| `data.purchase_copywriting` | object | 购买文案，多语言字段 |
| `data.purchase_copywriting.name` | string | 购买文案默认语言内容，支持 `{{name}}` 占位符（顾客姓名） |
| `data.purchase_copywriting.language` | object | 多语言参数，key 为语言代码，如 `cn`、`ja`、`ko` |
| `data.color_type` | int | 自定义样式类型：1默认，2自定义 |
| `data.background_color` | string | 背景色 |
| `data.text_color` | string | 文字颜色 |
| `message` | string | 提示信息 |

## 注意

1. 购买文案支持 `{{name}}` 占位符，展示时会替换为顾客姓名。
2. 多语言字段的语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. 本接口与 [商品购买弹幕-保存配置](./set.md) 接口配对使用：先调用本接口获取当前配置，修改后再调用保存配置接口保存。
4. 未配置过时，`customers`、`purchase_copywriting` 返回空字符串 `""`；配置后分别返回数组、对象。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-barrage/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
