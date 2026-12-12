# 订单保险-保存配置

> 路径：`POST /api/skill/addons-insurance/set`
> 保存订单保险服务插件的配置信息（开启状态、保险比率、默认开启状态、保险内容设置）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 开启状态：1开启，2关闭 |
| `rate` | number | 否 | 保险比率，可为小数（如 5.5）。保险费 = 订单金额 × 比率 / 100。不传保持原值 |
| `default_open_status` | int | 否 | 默认开启状态：1开启，2关闭。开启后，订单结账页面默认打开保险功能。不传保持原值 |
| `diy` | object | 否 | 保险内容设置（订单结账页保险部分显示的内容）。不传保持原值；提交时**整体替换**，需携带完整结构 |
| `diy.title` | object | 条件必填 | 标题，支持多语言（提交 diy 时必填） |
| `diy.subtitle` | object | 条件必填 | 副标题，支持多语言（提交 diy 时必填） |
| `diy.desc_title` | object | 条件必填 | 描述信息标题，支持多语言（提交 diy 时必填） |
| `diy.desc` | object | 条件必填 | 描述信息，支持多语言（提交 diy 时必填） |
| `diy.link_txt` | object | 条件必填 | 跳转链接文字，支持多语言（提交 diy 时必填） |
| `diy.path_url` | object | 条件必填 | 跳转链接，链接选择器结构（提交 diy 时必填） |
| `diy.path_url.url_type` | int | 条件必填 | 链接类型 code |
| `diy.path_url.url_value` | string | 条件必填 | 链接值 |
| `diy.path_url.object_id` | int | 否 | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `diy.path_url.object_title` | string | 否 | 对应实体的标题 |

### 多语言字段结构

`title`、`subtitle`、`desc_title`、`desc`、`link_txt` 均为多语言字段，结构如下：

| 字段 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `name` | string | 是 | 默认语言内容 |
| `lang_params` | object | 否 | 各语言内容，key 为语言代码（cn/ja/ko/tw/en 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

### path_url url_type 类型枚举

| code | 类型 | url 格式 | 说明 |
|------|------|----------|------|
| 1 | 首页 | `/` | 网站首页 |
| 2 | 商品专辑页 | `/collections/{handle}` | 需选择具体专辑 |
| 3 | 商品详情页 | `/products/{handle}` | 需选择具体商品 |
| 4 | 博客专辑页 | `/blogs/{handle}` | 需选择具体博客专辑 |
| 5 | 博客文章页 | `/blog/{handle}` | 需选择具体文章 |
| 6 | 自定义页面 | `/pages/{handle}` | 需选择具体页面 |
| 7 | 查询订单 | `/account/order-query` | 固定页面 |
| 8 | 自定义 URL | （手动输入） | 可输入任意 URL |
| 9 | Contacts | `/contacts` | 联系我们 |
| 10 | 商品专辑页(所有商品) | `/collections/all` | 展示所有商品 |
| 11 | 商品评论页 | `/review/all` | 所有评论 |
| 12 | 专辑列表页 | `/collections` | 专辑列表入口 |

> 完整链接类型信息可通过 [菜单-Url选择器](../menu/url-select.md) 获取。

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

1. 本接口为**按字段更新（部分更新）**：仅更新提交的字段，未提交的字段保持原值。建议先调用 [订单保险-获取配置](./get.md) 获取当前配置，再只提交需要变更的字段。
2. **diy 为整体替换**：提交 `diy` 对象时，会整体覆盖原有的 diy 配置（内部字段不合并）。若只提交部分字段（如只传 title），其他字段（subtitle、desc_title、desc、link_txt、path_url）将被清空。因此提交 diy 时必须携带完整结构；diy 传非对象（如字符串）时会被忽略，不覆盖原配置。
3. **接口不校验参数**：`status`、`default_open_status` 传非 1/2 的值（如 5）也会原样保存；`rate` 传字符串也会原样保存（建议使用数字）；空请求体也会返回成功。请调用方自行校验参数。
4. **0 值不会被保存**：字段传 `0` 或空字符串时接口不报错，但该字段不会被更新（保留原值）。例如 `rate` 传 `0` 时比率保持原值，如需调整请传大于 0 的数值。
5. 保险费用公式：**保险费 = 订单金额 × 比率 / 100**。
6. 开启 `default_open_status`（1开启）后，订单结账页面将默认打开保险功能，顾客可手动取消。


## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-insurance/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 2,
  "rate": 10,
  "default_open_status": 1,
  "diy": {
    "title": {
      "name": "Shipping Protection",
      "lang_params": {
        "cn": "Shipping Protection （中文）",
        "ja": "Shipping Protection （日语）",
        "ko": "Shipping Protection （韩语）",
        "tw": "Shipping Protection （繁体）",
        "en": "Shipping Protection （英语）"
      }
    },
    "subtitle": {
      "name": "Protect against loss, damage, delay",
      "lang_params": {
        "cn": "Protect against loss, damage, delay（中文）",
        "ja": "Protect against loss, damage, delay（日语）",
        "ko": "Protect against loss, damage, delay（韩语）",
        "tw": "Protect against loss, damage, delay（繁体）",
        "en": "Protect against loss, damage, delay（英语）"
      }
    },
    "desc_title": {
      "name": "Description",
      "lang_params": {
        "cn": "Description（中文）",
        "ja": "Description（日语）",
        "ko": "Description（韩语）",
        "tw": "Description（繁体）",
        "en": "Description（英语）"
      }
    },
    "desc": {
      "name": "Shipping Protection will provide insurance protection for the loss of your products during transportation. After successfully purchasing insurance, the policy details will be sent to your email.",
      "lang_params": {
        "cn": "Shipping Protection will provide insurance protection for the loss of your products during transportation. After successfully purchasing insurance, the policy details will be sent to your email.（简体中文）",
        "ja": "Shipping Protection will provide insurance protection for the loss of your products during transportation. After successfully purchasing insurance, the policy details will be sent to your email.（日语）",
        "ko": "Shipping Protection will provide insurance protection for the loss of your products during transportation. After successfully purchasing insurance, the policy details will be sent to your email.（韩语）",
        "tw": "Shipping Protection will provide insurance protection for the loss of your products during transportation. After successfully purchasing insurance, the policy details will be sent to your email.（繁体中文）",
        "en": "Shipping Protection will provide insurance protection for the loss of your products during transportation. After successfully purchasing insurance, the policy details will be sent to your email.（英语）"
      }
    },
    "link_txt": {
      "name": "Terms of Service",
      "lang_params": {
        "cn": "Terms of Service（简体中文）",
        "ja": "Terms of Service（日语）",
        "ko": "Terms of Service（韩语）",
        "tw": "Terms of Service（繁体中文）",
        "en": "Terms of Service（英语）"
      }
    },
    "path_url": {
      "url_type": 6,
      "url_value": "/pages/terms-and-conditions",
      "object_id": 224,
      "object_title": "Terms and Conditions"
    }
  }
}'
```
