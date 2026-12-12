# 信任徽章-保存

> 路径：`POST /api/skill/addons-securepay/trust-badge-save`
> 创建或编辑信任徽章（全量更新）。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 徽章 ID（编辑时传；创建时可不传或传 0） |
| `name` | string | 否 | 方案名称，订单备注名称，仅商家端后台使用 |
| `status` | int | 是 | 状态：1开启，2关闭 |
| `title` | object | 是 | 标题，支持多语言，用于前台显示 |
| `icon` | array | 否 | 图标样式，通过 [信任徽章-icon图标列表](./trust-badge-icon-list.md) 获取 |
| `weight` | int | 是 | 权重（优先级），填写数字即可，数字越大优先级越高 |
| `size_type` | int | 是 | 徽章尺寸：1常规尺寸，2小尺寸，3大尺寸（仅对 PC 端生效，移动端尺寸固定且一排显示 4 个图标） |
| `width_type` | int | 是 | 徽章宽度：1自动铺满，2限制最大宽度（仅对 PC 端生效，移动端固定为自动铺满） |
| `width_max` | string | 否 | 最大宽度（单位 px），当 width_type 值为 2 的时候有效 |
| `align_type` | int | 是 | 对齐方式：1左对齐，2居中，3右对齐（width_type 为 2 时生效） |
| `icon_type` | int | 是 | 图标样式：1代表图标周围没有边框的模式，3代表图标周围有边框的模式。可以使用的值：1、3 |
| `title_color` | string | 否 | 标题颜色（如 #000000） |
| `client_type` | array | 否 | 显示端口：1 PC 端，2 移动端，3 平板端。可以多选，数组格式，建议传全 |
| `page_type` | string | 否 | 显示的页面：checkout（结账页）、cart（购物车）、product（商品详情页）。接口不校验取值（传其他值如 `all` 也能创建成功，但前台无法正常展示，请仍按上述 3 个值使用） |
| `show_detail_type` | int | 是 | 显示详情：1开启，2关闭 |
| `detail_url` | string | 否 | 跳转链接，http 开头的 URL。当 show_detail_type 值为 1 时有效 |
| `detail_title` | object | 否 | 查看文案（按钮文字），支持多语言。当 show_detail_type 值为 1 时有效 |

> **字段边界**：本接口请求参数**仅接受** `id`、`status`、`name`、`weight`、`title`、`icon`、`size_type`、`width_type`、`width_max`、`align_type`、`icon_type`、`title_color`、`client_type`、`page_type`、`show_detail_type`、`detail_title`、`detail_url` 这 17 个字段，其他字段会被忽略/清除。返回数据中的 `shop_id`、`created_at`、`updated_at` 等为后端自动带出，**不可作为请求参数提交**。

### 多语言字段结构（title / detail_title）

| 字段 | 类型 | 说明 |
|------|------|------|
| `name` | string | 默认语言内容 |
| `lang_params` | object | 各语言内容，key 为语言代码（cn/ja/ko/tw/en 等） |

> 语言 key 通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。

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
| `data` | object | 保存后的徽章数据（与提交内容一致） |
| `message` | string | 提示信息 |

## 注意

1. 本接口为**全量更新**：编辑时建议先调用 [信任徽章-详细](./trust-badge-info.md) 获取完整数据，修改后再提交，避免遗漏字段。
2. `icon` 图标通过 [信任徽章-icon图标列表](./trust-badge-icon-list.md) 获取，值为相对路径数组。
3. 必填字段：`status`、`title` 为接口强制校验；`weight`、`size_type`、`width_type`、`align_type`、`icon_type`、`show_detail_type` 缺失时保存失败，必须传全。
4. `name`、`icon`、`title_color`、`client_type`、`page_type` 为选填，但建议传全：`client_type` 缺失时徽章没有展示端口，`page_type` 缺失时无法在对应页面展示，`icon` 缺失时徽章无图标。
5. `width_max` 仅在 `width_type` 为 2（限制最大宽度）时生效。
6. `detail_url` / `detail_title` 仅在 `show_detail_type` 为 1（开启显示详情）时生效。
7. `size_type`、`width_type` 仅对 PC 端生效；移动端尺寸固定且一排显示 4 个图标，宽度固定为自动铺满。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-securepay/trust-badge-save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 17,
  "name": "结账页老图标",
  "status": 1,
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
  "detail_title": {
    "name": "View Details",
    "lang_params": []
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
  "weight": 1,
  "size_type": 2,
  "width_type": 1,
  "width_max": "",
  "align_type": 1,
  "icon_type": 3,
  "title_color": "#000000",
  "client_type": [1, 2, 3],
  "page_type": "checkout",
  "show_detail_type": 2,
  "detail_url": ""
}'
```
