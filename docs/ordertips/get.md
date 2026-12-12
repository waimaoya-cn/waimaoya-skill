# 订单小费-获取配置

> 路径：`GET /api/skill/addons-ordertips/get`
> 获取订单小费插件的配置信息（状态、小费比例、前台文案）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "rates": [
      {
        "rate": 10,
        "is_default": false
      },
      {
        "rate": 20,
        "is_default": false
      },
      {
        "rate": 30,
        "is_default": true
      }
    ],
    "diy": {
      "title": {
        "name": "Tip",
        "lang_params": {
          "cn": "添加小费",
          "ja": "チップを追加する",
          "tw": "添加小费",
          "it": "Aggiungi un consiglio",
          "de": "Fügen Sie einen Tipp hinzu",
          "fr": "Ajouter un pourboire"
        }
      },
      "checkbox_name": {
        "name": "Thank you for your support of the team",
        "lang_params": {
          "cn": "感谢您对团队的支持",
          "ja": "チームのご支援ありがとうございます",
          "tw": "感謝您對團隊的支持",
          "it": "Grazie per il vostro sostegno alla squadra",
          "de": "Vielen Dank für Ihre Unterstützung des Teams",
          "fr": "Merci pour votre soutien de l'équipe"
        }
      },
      "placeholder_text": {
        "name": "Tip amount",
        "lang_params": {
          "cn": "小费量",
          "ja": "ヒント量",
          "tw": "小費量",
          "it": "Importo mancia",
          "de": "Trinkgeld betrag",
          "fr": "Montant du pourboire"
        }
      },
      "thank_text": {
        "name": "thank you very much",
        "lang_params": {
          "cn": "非常感谢！",
          "ja": "thank you very much ja"
        }
      }
    }
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 插件状态：1开启，2关闭 |
| `data.rates` | array | 小费比例数组 |
| `data.rates[].rate` | int | 小费比例值，代表订单商品金额的百分比（如 10 代表 10%） |
| `data.rates[].is_default` | bool | 是否默认选择：true代表是，false代表否 |
| `data.diy` | object | 前台商城订单小费文案配置 |
| `data.diy.title` | object | 标题，多语言字段 |
| `data.diy.checkbox_name` | object | 复选框文字，多语言字段 |
| `data.diy.placeholder_text` | object | 输入框文字，多语言字段 |
| `data.diy.thank_text` | object | 感谢文字，多语言字段 |
| `message` | string | 提示信息 |

## 注意
1. 多语言字段的语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
2. 保存配置使用 [订单小费-保存配置](./set.md) 接口。
3. `diy` 内各字段（title/checkbox_name/placeholder_text/thank_text）为多语言字段，结构为 { "name": "默认语言内容", "lang_params": { "语言代码": "内容" } }。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-ordertips/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
