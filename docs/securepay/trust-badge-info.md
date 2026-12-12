# 信任徽章-详细

> 路径：`GET /api/skill/addons-securepay/trust-badge-info`
> 获取信任徽章详细信息（按徽章 ID）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 徽章 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 17,
    "shop_id": 15,
    "status": 1,
    "name": "结账页老图标",
    "weight": 1,
    "title": {
      "name": "结账页老图标（默认）",
      "lang_params": {
        "cn": "结账页老图标（中文）",
        "ja": "结账页老图标（日语）",
        "ko": "结账页老图标（韩语）",
        "tw": "结账页老图标（繁体）",
        "en": "结账页老图标（英语）"
      }
    },
    "icon": [
      "/system/payment/alipay.svg",
      "/system/payment/wechat-pay.svg",
      "/system/payment/paypal.svg",
      "/system/payment/klarna.png",
      "/system/payment/cod.svg",
      "/system/payment/google-pay.svg",
      "/system/payment/apple-pay.svg",
      "/system/payment/mastercard.svg",
      "/system/payment/amex.svg",
      "/system/payment/jcb.svg"
    ],
    "size_type": 2,
    "width_type": 1,
    "width_max": "",
    "align_type": 1,
    "icon_type": 3,
    "title_color": "#000000",
    "client_type": [1, 2, 3],
    "page_type": "checkout",
    "show_detail_type": 2,
    "detail_title": {
      "name": "View Details",
      "lang_params": []
    },
    "detail_url": "",
    "created_at": "2023-12-11 17:07:02",
    "updated_at": "2024-05-19 13:47:25"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 徽章详细信息 |
| `data.id` | int | 徽章 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 状态：1开启，2关闭 |
| `data.name` | string | 方案名称（仅商家端后台使用） |
| `data.weight` | int | 权重（优先级），数字越大优先级越高 |
| `data.title` | object | 标题（前台显示），支持多语言 |
| `data.icon` | array | 图标路径数组（相对路径，需拼接 api_base_url） |
| `data.size_type` | int | 徽章尺寸：1常规，2小尺寸，3大尺寸（仅 PC 端生效） |
| `data.width_type` | int | 徽章宽度：1自动铺满，2限制最大宽度 |
| `data.width_max` | string | 最大宽度（px），width_type 为 2 时有效 |
| `data.align_type` | int | 对齐方式：1左对齐，2居中，3右对齐（width_type 为 2 时有效） |
| `data.icon_type` | int | 图标样式：1无边框，3有边框 |
| `data.title_color` | string | 标题颜色（如 #000000） |
| `data.client_type` | array | 显示端口：1 PC 端，2 移动端，3 平板端 |
| `data.page_type` | string | 显示的页面：checkout（结账页）、cart（购物车）、product（商品详情页） |
| `data.show_detail_type` | int | 显示详情：1开启，2关闭 |
| `data.detail_title` | object | 查看文案（按钮文字），支持多语言 |
| `data.detail_url` | string | 跳转链接（http 开头的 URL） |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 注意

1. `id` 为徽章 ID，可通过 [信任徽章-列表](./trust-badge-list.md) 接口获取。
2. 与列表接口不同，本接口返回的 `client_type` 为**数组形式**（如 `[1,2,3]`）。
3. 编辑徽章时，建议先调用本接口获取完整数据，修改后再通过 [信任徽章-保存](./trust-badge-save.md) 接口提交（全量更新）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-securepay/trust-badge-info?id=17' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
