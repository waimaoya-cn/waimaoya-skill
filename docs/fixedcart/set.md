# 购物车悬浮栏-保存配置

> 路径：`POST /api/skill/addons-fixedcart/set`
> 保存购物车悬浮栏插件的状态、显示设备端、按钮文字、按钮操作、颜色类型及 PC/移动端样式配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件状态，1开启，2关闭 |
| `client_type` | int | 是 | 选择显示购物车悬浮栏的设备端：1.pc端和手机端，2.pc端，3.移动端 |
| `button_text` | object | 是 | 悬浮购物车的按钮文字，支持多语言。多语言参看 [店铺支持的多语言列表](../shop-info/languages.md)，含 `name`（默认文字）和 `language`（多语言翻译对象） |
| `click_type` | int | 是 | 悬浮购物车的按钮操作：1加入购物车，2直接购买 |
| `color_type` | int | 是 | 颜色类型：1代表默认，2代表自定义颜色 |
| `color_info` | object | 条件必填 | 自定义颜色（color_type 值为 2 时必填，值为 2 的时候有效），详细参看下面的说明 |
| `pc_type` | int | 是 | PC端样式，值：1、2、3，只能从里面选择一个值 |
| `h5_type` | int | 是 | 移动端样式，值：1、2、3，只能从里面选择一个值 |
| `diy_view` | object | 否 | 该字段暂无用处，传递空即可 |
| `name` | string | 是 | 默认文字 |
| `language` | object | 否 | 多语言翻译对象（如 cn / en / ja / de / fr 等），店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取 |
| `background` | string | 是 | 模块背景色 |
| `button_background` | string | 是 | 按钮背景色 |
| `button_text` | string | 是 | 按钮文字颜色 |
| `price` | string | 是 | 售价文字颜色 |
| `original_price` | string | 是 | 原价文字颜色 |
| `border_color` | string | 是 | 边框颜色 |
| `attribute_color` | string | 是 | 规格变体名颜色 |
| `other_text` | string | 是 | 其他文字颜色 |

当 `color_type` 值为 2 的时候有效且必填：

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
| `data` | array | 返回数据，保存成功后为空数组 |
| `message` | string | 提示信息 |

## 注意
1. `status` 为插件总开关：1 开启，2 关闭，必填。
2. 本接口会整体覆盖配置：**请一次性提交全部配置项**（`status`、`client_type`、`button_text`、`click_type`、`color_type`、`color_info`、`pc_type`、`h5_type`、`diy_view`），缺少字段会将该字段配置清空。
3. `client_type` 为显示设备端：1 pc端和手机端，2 pc端，3 移动端。
4. `click_type` 为按钮操作：1 加入购物车，2 直接购买。
5. `color_info` 仅在 `color_type` 值为 2（自定义颜色）时必填且有效；8 个颜色字段（模块背景/按钮背景/按钮文字/售价/原价/边框/规格变体名/其他文字）均必填。
6. `pc_type` 和 `h5_type` 的值只能从 1、2、3 中选择一个。
7. `diy_view` 暂无用处，传递空对象 `{}` 即可。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-fixedcart/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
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
  "diy_view": {}
}'
```
