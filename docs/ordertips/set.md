# 订单小费-保存配置

> 路径：`POST /api/skill/addons-ordertips/set`
> 保存订单小费插件的配置信息（状态、小费比例、前台文案）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件状态：1开启，2关闭 |
| `rates` | array | 是 | 小费比例数组 |
| `diy` | object | 是 | 前台商城订单小费文案配置 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `rates[].rate` | int | 是 | 小费比例值，代表订单商品金额的百分比（如 10 代表 10%作为小费） |
| `rates[].is_default` | bool | 是 | 是否默认选择：true代表是，false代表否 |
| `diy.title` | object | 是 | 标题，支持多语言 |
| `diy.checkbox_name` | object | 是 | 复选框文字，支持多语言 |
| `diy.placeholder_text` | object | 是 | 输入框文字，支持多语言 |
| `diy.thank_text` | object | 是 | 感谢文字，支持多语言 |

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
| `data` | array | 返回空数组 |
| `message` | string | 提示信息 |

## 注意
1. `status`、`rates`、`diy` 均为必填。
2. `rates` 数组支持多个小费比例，每个比例可设置 `is_default` 是否默认选中（建议仅一个为 true）。
3. `diy` 中的 4 个文案字段（title/checkbox_name/placeholder_text/thank_text）均为多语言字段（结构为 { "name": "默认语言内容", "lang_params": { "语言代码": "内容" } }），语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
4. 保存前建议先通过 [订单小费-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
5. 未提交的字段保持原值，空请求体也返回成功但不修改任何配置；文档标为必填表示插件运行所需，建议完整提交。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-ordertips/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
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
}'
```

## 补充说明（实测/建议）
1. `rates` 数组支持多个小费比例，每个比例可设置 `is_default` 是否默认选中（建议仅一个为 true）。
2. 保存前建议先通过 [订单小费-获取配置](./get.md) 获取当前配置，在此基础上修改后提交。
3. 未提交的字段保持原值，空请求体也返回成功但不修改任何配置；文档标为必填表示插件运行所需，建议完整提交。
4. **按字段更新（实测确认）**：未提交字段保留原值；空请求体返回成功但**不修改任何配置**。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `rates` | Array | 是 | `[{rate(百分比), is_default(bool)}]`，建议仅一个默认 |