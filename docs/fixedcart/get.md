# 购物车悬浮栏-获取配置

> 路径：`GET /api/skill/addons-fixedcart/get`
> 获取购物车悬浮栏插件的状态、显示设备端、按钮文字、按钮操作、颜色类型及 PC/移动端样式配置。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "client_type": 2,
    "button_text": {
      "name": "Buy Now",
      "language": {
        "fr": "Acheter maintenant",
        "ko": "지금 구매",
        "ja": "今すぐ購入",
        "de": "Jetzt kaufen",
        "tw": "現在購買",
        "it": "Acquista ora",
        "lo": "ອົດຈໍ່",
        "th": "ซื้อตอนนี้เลย",
        "cn": "立即购买",
        "ar": "شراء الآن",
        "en": "Buy Now"
      }
    },
    "click_type": 2,
    "color_type": 2,
    "color_info": {
      "background": "#ffffff",
      "button_background": "#FF5A00",
      "button_text": "#ffffff",
      "price": "#f5222d",
      "original_price": "#9ca0b0",
      "border_color": "#d9d9d9",
      "attribute_color": "#939393",
      "other_text": "#212b36"
    },
    "pc_type": 3,
    "h5_type": 3,
    "diy_view": ""
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.status` | int | 插件状态，1开启，2关闭 |
| `data.client_type` | int | 选择显示购物车悬浮栏的设备端：1.pc端和手机端，2.pc端，3.移动端 |
| `data.button_text` | object | 悬浮购物车的按钮文字，支持多语言（含 `name` 默认文字和 `language` 多语言翻译对象） |
| `data.click_type` | int | 悬浮购物车的按钮操作：1加入购物车，2直接购买 |
| `data.color_type` | int | 颜色类型：1代表默认，2代表自定义颜色 |
| `data.color_info` | object | 自定义颜色（color_type 值为 2 时有效），详见下方说明 |
| `data.pc_type` | int | PC端样式，值：1、2、3，只能从里面选择一个值 |
| `data.h5_type` | int | 移动端样式，值：1、2、3，只能从里面选择一个值 |
| `data.diy_view` | string | 该字段暂无用处，传递空即可 |
| `message` | string | 提示信息 |
| `name` | string | 默认文字 |
| `language` | object | 多语言翻译对象（如 cn / en / ja / de / fr 等） |
| `background` | string | 模块背景色 |
| `button_background` | string | 按钮背景色 |
| `button_text` | string | 按钮文字颜色 |
| `price` | string | 售价文字颜色 |
| `original_price` | string | 原价文字颜色 |
| `border_color` | string | 边框颜色 |
| `attribute_color` | string | 规格变体名颜色 |
| `other_text` | string | 其他文字颜色 |

## 注意
1. `status` 为插件总开关：1 开启，2 关闭。
2. `button_text` 的 `language` 多语言翻译对象，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. `color_info` 仅在 `color_type` 值为 2（自定义颜色）时有效。
4. `pc_type` 和 `h5_type` 的值只能从 1、2、3 中选择一个。
5. `diy_view` 当前无实际用途，通常返回空值。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-fixedcart/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
