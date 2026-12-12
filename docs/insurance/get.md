# 订单保险-获取配置

> 路径：`GET /api/skill/addons-insurance/get`
> 获取订单保险服务插件的配置信息（开启状态、保险比率、默认开启状态、保险内容设置）。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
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
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 插件配置信息 |
| `data.status` | int | 开启状态：1开启，2关闭 |
| `data.rate` | number | 保险比率，可为小数（如 5.5）。保险费 = 订单金额 × 比率 / 100 |
| `data.default_open_status` | int | 默认开启状态：1开启，2关闭。开启后，订单结账页面默认打开保险功能 |
| `data.diy` | object/string | 保险内容设置（订单结账页保险部分显示的内容）。已配置时为对象，未配置时为空字符串 `""` |
| `data.diy.title` | object | 标题，支持多语言 |
| `data.diy.subtitle` | object | 副标题，支持多语言 |
| `data.diy.desc_title` | object | 描述信息标题，支持多语言 |
| `data.diy.desc` | object | 描述信息，支持多语言 |
| `data.diy.link_txt` | object | 跳转链接文字，支持多语言 |
| `data.diy.path_url` | object | 跳转链接，链接选择器结构 |
| `data.diy.path_url.url_type` | int | 链接类型 code |
| `data.diy.path_url.url_value` | string | 链接值 |
| `data.diy.path_url.object_id` | int | 链接类型对应的实体 ID（如商品 ID、页面 ID 等） |
| `data.diy.path_url.object_title` | string | 对应实体的标题 |
| `message` | string | 提示信息 |

### 多语言字段说明

`title`、`subtitle`、`desc_title`、`desc`、`link_txt` 均为多语言字段，结构如下：

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言内容 |
| `lang_params` | object | 各语言内容，key 为语言代码（cn/ja/ko/tw/en 等） |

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

## 注意

1. 保险费用公式：**保险费 = 订单金额 × 比率 / 100**。
2. 保存配置使用 [订单保险-保存配置](./set.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-insurance/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
