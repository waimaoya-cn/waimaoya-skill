# 电商平台导流-保存配置

> 路径：`POST /api/skill/addons-thirdbuy/set`
> 保存电商平台导流插件的配置信息（展示方式、弹窗模式、跳转模式、强制模式缺省文字）。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `show_type` | int | 是 | 展示方式：1默认模式，2弹窗模式 |
| `redirect_type` | int | 是 | 跳转模式：1当前页面跳转，2浏览器新 tab 跳转 |
| `popup_type` | int | 条件必填 | 弹窗模式：1默认，2强制（当 show_type=2 时有效且必填） |
| `popup_no_url_text` | object | 条件必填 | 强制模式的缺省文字（当 show_type=2 且 popup_type=2 时有效且必填），多语言字段，结构：`{"text": "...", "lang_params": {...}}` |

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
1. `popup_type` 和 `popup_no_url_text` 为条件必填：仅当 `show_type=2`（弹窗模式）时 `popup_type` 有效且必填；仅当 `show_type=2` 且 `popup_type=2`（强制模式）时 `popup_no_url_text` 有效且必填。
2. `popup_no_url_text` 为多语言字段，语言 key 可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. 保存前建议先调用 [电商平台导流-获取配置](./get.md) 获取当前配置，在此基础上修改后提交（获取配置与保存配置配对使用）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-thirdbuy/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "show_type": 1,
  "redirect_type": 2,
  "popup_type": 1,
  "popup_no_url_text": {
    "text": "There is no returnable platform",
    "lang_params": {
      "cn": "11111"
    }
  }
}'
```

## 补充说明（实测/建议）
1. 保存前建议先调用 [电商平台导流-获取配置](./get.md) 获取当前配置，在此基础上修改后提交（获取配置与保存配置配对使用）。
2. 建议先 [get](./get.md) 当前配置再修改提交（get/set 配对使用）。
3. **按字段更新（实测确认）**：只提交部分字段时，未提交字段保持原值，不会重置。
4. `popup_type`/`popup_no_url_text` 官方标注为条件必填（show_type=2 时），但 API 实测**不强制**：缺省时保留旧值。建议按官方语义补全字段，避免前台弹窗缺文字。