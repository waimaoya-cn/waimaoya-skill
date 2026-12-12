# Cookie意见征求-保存配置

> 路径：`POST /api/skill/addons-gcookie/set`
> 保存/更新 Cookie 意见征求弹窗的完整配置。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 插件开关：`1` 开启，`2` 关闭 |
| `country_type` | int | 是 | 国家选择类型：`1` 全部国家，`2` 勾选国家 |
| `country_codes` | array | 条件 | 国家简码列表，`country_type = 2` 时必填 |
| `is_show_refuse` | int | 是 | 是否显示拒绝按钮：`1` 显示，`2` 不显示 |
| `refuse_logic_type` | int | 是 | 拒绝按钮逻辑类型：`1` 全部拒绝，`2` 全部允许，`3` 部分拒绝。仅 `is_show_refuse = 1` 时生效 |
| `refuse_ad_storage` | int | 是 | 部分拒绝子项 ad_storage：`1` granted，`2` denied。仅 `refuse_logic_type = 3` 时生效 |
| `refuse_ad_user_data` | int | 是 | 部分拒绝子项 ad_user_data：`1` granted，`2` denied。仅 `refuse_logic_type = 3` 时生效 |
| `refuse_ad_personalization` | int | 是 | 部分拒绝子项 ad_personalization：`1` granted，`2` denied。仅 `refuse_logic_type = 3` 时生效 |
| `refuse_analytics_storage` | int | 是 | 部分拒绝子项 analytics_storage：`1` granted，`2` denied。仅 `refuse_logic_type = 3` 时生效 |
| `text_template` | object | 是 | 文字介绍模板，`name` 为默认文本，`lang_params` 为各语言版本。使用 `{{anchor_text}}` 嵌入锚文本 |
| `text_anchor` | object | 是 | 锚文本对象，`name` 为默认值，`lang_params` 为各语言版本 |
| `text_page_handle` | string | 是 | 锚文本对应的页面 handle |
| `click_new_page` | int | 是 | 链接打开方式：`1` 新页面打开，`2` 当前页面 |
| `color_diy` | object | 是 | 定制颜色对象 |

### 子字段/嵌套参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `color_diy.background` | string | 是 | 模块背景色（如 `#524141`） |
| `color_diy.approved_button_bg` | string | 是 | 同意按钮背景色 |
| `color_diy.approved_button_text` | string | 是 | 同意按钮文字颜色 |
| `color_diy.reject_button_bg` | string | 是 | 拒绝按钮背景色 |
| `color_diy.reject_button_text` | string | 是 | 拒绝按钮文字颜色 |
| `color_diy.text_anchor_color` | string | 是 | 锚文本文字颜色 |
| `color_diy.explain_text` | string | 是 | 特别说明文字颜色 |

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
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | array | 成功时为空数组 `[]` |

## 注意
1. 获取当前配置后，按需修改字段再提交保存
2. `country_type = 1`（全部国家）时 `country_codes` 无需关注；`country_type = 2` 时需传入勾选的国家简码列表
3. `is_show_refuse = 2`（不显示拒绝按钮）时，拒绝相关配置（`refuse_logic_type` 等）不再生效但建议保持原值
4. `text_template` 中 `{{anchor_text}}` 会被 `text_anchor` 对应的语言版本替换
5. 颜色值使用十六进制格式，如 `#524141`

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-gcookie/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
    "status": 1,
    "country_type": 1,
    "country_codes": ["CN","US","GB"],
    "is_show_refuse": 2,
    "refuse_logic_type": 3,
    "refuse_ad_storage": 2,
    "refuse_ad_user_data": 1,
    "refuse_ad_personalization": 2,
    "refuse_analytics_storage": 2,
    "click_new_page": 2,
    "text_template": {
        "name": "this website uses cookies. {{anchor_text}}",
        "lang_params": {
            "cn": "本网站使用cookie。{{anchor_text}}",
            "en": "this website uses cookies. {{anchor_text}}"
        }
    },
    "text_anchor": {
        "name": "Privacy Policy",
        "lang_params": {
            "cn": "隐私政策",
            "en": "Privacy Policy"
        }
    },
    "text_page_handle": "returns-refunds",
    "color_diy": {
        "background": "#524141",
        "approved_button_bg": "#F0A13B",
        "approved_button_text": "#000000",
        "reject_button_bg": "#262626",
        "reject_button_text": "#FFFFFF",
        "text_anchor_color": "#F0A13B",
        "explain_text": "#BDE4F2"
    }
}'
```

## 补充说明（实测/建议）
1. `is_show_refuse = 2`（不显示拒绝按钮）时，拒绝相关配置（`refuse_logic_type` 等）不再生效但建议保持原值
2. > **必须先 get 再 set**。set 按字段更新：未提交字段保持原值（实测确认不会清空）；仍建议把 get 返回的全部 14 个字段一起提交（包括 `country_codes`，即使 `country_type=1` 也建议保留）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `country_codes` | array | 条件 | 国家简码数组，`country_type=2` 时必填，简码取自 [国家列表](../shop-info/country_list.md) 的 `code`（如 `["CN","US","GB"]`）；`type=1` 时也建议原样回传 get 的预置列表 |