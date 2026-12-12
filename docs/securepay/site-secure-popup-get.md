# 网站安全-弹窗-获取配置

> 路径：`GET /api/skill/addons-securepay/site-secure-popup-get`
> 获取网站安全**弹窗设置**。网站安全弹窗，是点击安全标识后显示的弹窗，本接口返回弹窗内的文字信息配置。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "popup_status": 1,
    "popup_description": {
      "name": "This store has earned the following certifications.",
      "lang_params": {
        "fi": "Tämä kauppa on ansainnut seuraavat sertifikaatit.",
        "ja": "この店は以下の认定を取得しています。",
        "lo": "ມ.",
        "cn": "该商店已获得以下认证。",
        "id": "Toko ini telah mendapatkan sertifikasi berikut.",
        "sv": "Denna butik har fått följande certifieringar.",
        "pl": "Ten sklep zdobył następujące certyfikaty.",
        "en": "This store has earned the following certifications."
      }
    },
    "popup_title_text": {
      "name": "Certified",
      "lang_params": {
        "cn": "中文"
      }
    },
    "popup_copywriting": [
      {
        "name": "Certified Secure",
        "lang_params": {
          "cn": "Certified Secure 中文"
        }
      },
      {
        "name": "100% Issue-Free Orders",
        "lang_params": {
          "cn": "100% Issue-Free Orders 中文"
        }
      },
      {
        "name": "Verified Business",
        "lang_params": []
      },
      {
        "name": "Data Protection",
        "lang_params": []
      }
    ],
    "popup_detail_show": 1,
    "popup_detail_show_a": {
      "name": "View Details",
      "lang_params": {
        "cn": "更多"
      }
    },
    "popup_detail_show_url": "https://www.baidu.com"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 弹窗配置信息 |
| `data.popup_status` | int | 弹窗开启状态：1开启，2关闭 |
| `data.popup_description` | object | 描述内容，支持多语言 |
| `data.popup_title_text` | object | 已认证文案，支持多语言 |
| `data.popup_copywriting` | array | 自定义文案，每一个子项是一个文字行的配置，支持多语言 |
| `data.popup_detail_show` | int | 是否锚文本（显示详情）：1是，2否。开启后，在弹窗的底部有一个锚文本，可以点击跳转 |
| `data.popup_detail_show_a` | object | 锚文本的文字，支持多语言，当 popup_detail_show 值为 1 时有效 |
| `data.popup_detail_show_url` | string | 锚文本的 URL，http 开头，用于跳转，当 popup_detail_show 值为 1 时有效 |
| `message` | string | 提示信息 |

### 多语言字段结构（popup_description / popup_title_text / popup_copywriting[].name / popup_detail_show_a）

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言内容 |
| `lang_params` | object | 各语言内容，key 为语言代码（fi/ja/lo/cn/id/sv/pl/en 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

## 注意

1. 本接口为**弹窗设置**（点击安全标识后显示的安全内容弹窗）。
2. 保存配置使用 [网站安全-弹窗-保存配置](./site-secure-popup-set.md) 接口（post 参数都是必填）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-securepay/site-secure-popup-get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
