# 网站安全-弹窗-保存配置

> 路径：`POST /api/skill/addons-securepay/site-secure-popup-set`
> 保存网站安全**弹窗设置**。网站安全弹窗，是点击安全标识后显示的安全内容弹窗，本接口配置弹窗里面的文字信息。post 参数都是必填。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `popup_status` | int | 是 | 弹窗开启状态：1开启，2关闭 |
| `popup_description` | object | 是 | 描述内容，支持多语言 |
| `popup_title_text` | object | 是 | 已认证文案，支持多语言 |
| `popup_copywriting` | array | 是 | 自定义文案，每一个子项是一个文字行的配置，支持多语言 |
| `popup_detail_show` | int | 是 | 是否锚文本（显示详情）：1是，2否。开启后，在弹窗的底部有一个锚文本，可以点击跳转 |
| `popup_detail_show_a` | object | 条件必填 | 锚文本的文字，支持多语言，当 popup_detail_show 值为 1 时有效（必填） |
| `popup_detail_show_url` | string | 条件必填 | 锚文本的 URL，http 开头，用于跳转，当 popup_detail_show 值为 1 时有效（必填） |

### 多语言字段结构（popup_description / popup_title_text / popup_copywriting[].name / popup_detail_show_a）

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言内容 |
| `lang_params` | object | 各语言内容，key 为语言代码（fi/ja/lo/cn/id/sv/pl/en 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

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
| `data` | array | 返回数据，保存成功时为空数组 |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：post 参数都是必填，建议先调用 [网站安全-弹窗-获取配置](./site-secure-popup-get.md) 获取当前配置，修改后再提交。
2. `popup_detail_show_a` / `popup_detail_show_url` 为条件必填：仅当 `popup_detail_show` 为 1（开启锚文本显示详情）时必填、有效。
3. `popup_detail_show_url` 必须是 http 开头的 URL。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-securepay/site-secure-popup-set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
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
}'
```
