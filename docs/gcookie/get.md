# Cookie意见征求-获取配置

> 路径：`GET /api/skill/addons-gcookie/get`
> 获取 Cookie 意见征求弹窗的完整配置信息，包括开关、国家范围、拒绝逻辑、多语言文本、颜色定制等。

## 请求参数

本接口为 `GET` 请求，无需传递 Body 参数。

## 返回字段

### 基础配置

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，`200` 表示成功 |
| `message` | string | 执行结果的文字描述 |
| `data` | Object | 返回数据 |
| `data.status` | int | 插件开关：`1` 开启，`2` 关闭。关闭后不进行弹窗 |
| `data.country_type` | int | 国家选择类型：`1` 全部国家，`2` 勾选国家 |
| `data.country_codes` | array | 国家简码列表，`country_type = 2` 时有效。如 `["CN", "US", "GB"]` |

### 拒绝按钮配置

| 字段 | 类型 | 说明 |
|------|------|------|
| `data.is_show_refuse` | int | 是否显示拒绝按钮：`1` 显示，`2` 不显示（仅显示 Accept 按钮） |
| `data.refuse_logic_type` | int | 拒绝按钮逻辑类型（`is_show_refuse = 1` 时有效）：`1` 全部拒绝，`2` 全部允许，`3` 部分拒绝 |
| `data.refuse_ad_storage` | int | 部分拒绝子项（`refuse_logic_type = 3` 时有效）：`1` granted，`2` denied |
| `data.refuse_ad_user_data` | int | 部分拒绝子项（`refuse_logic_type = 3` 时有效）：`1` granted，`2` denied |
| `data.refuse_ad_personalization` | int | 部分拒绝子项（`refuse_logic_type = 3` 时有效）：`1` granted，`2` denied |
| `data.refuse_analytics_storage` | int | 部分拒绝子项（`refuse_logic_type = 3` 时有效）：`1` granted，`2` denied |

### 文本配置

| 字段 | 类型 | 说明 |
|------|------|------|
| `data.text_template` | object | 文字介绍模板，支持多语言。`name` 为默认文本，`lang_params` 为各语言版本。使用 `{{anchor_text}}` 变量嵌入锚文本 |
| `data.text_anchor` | object | 锚文本，用于替换模板中的 `{{anchor_text}}`，支持多语言 |
| `data.text_page_handle` | string | 锚文本对应的 URL（page handle） |
| `data.click_new_page` | int | 链接打开方式：`1` 新页面打开，`2` 当前页面 |

### 颜色配置

| 字段 | 类型 | 说明 |
|------|------|------|
| `data.color_diy.background` | string | 模块背景色 |
| `data.color_diy.approved_button_bg` | string | 同意按钮背景色 |
| `data.color_diy.approved_button_text` | string | 同意按钮文字颜色 |
| `data.color_diy.reject_button_bg` | string | 拒绝按钮背景色 |
| `data.color_diy.reject_button_text` | string | 拒绝按钮文字颜色 |
| `data.color_diy.text_anchor_color` | string | 锚文本文字颜色 |
| `data.color_diy.explain_text` | string | 特别说明文字颜色 |

## 注意

1. 配对接口：[Cookie意见征求-保存配置](./set.md)；使用流程：先通过本接口获取当前配置 → 修改 → 调用 Set 接口保存。
2. 本接口为 `GET` 请求，无需传递 Body 参数。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-gcookie/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
