# 信任徽章-列表

> 路径：`GET /api/skill/addons-securepay/trust-badge-list`
> 获取信任徽章列表（分页），可查看每个页面的信任徽章组合。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 页码，默认 1 |
| `pageSize` | int | 否 | 每页数量，默认 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
        "client_type": "[1,2,3]",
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
      {
        "id": 16,
        "shop_id": 15,
        "status": 2,
        "name": "商品徽章12个商品",
        "weight": 6,
        "title": {
          "name": "GUARANTEED SAFE CHECKOUT",
          "lang_params": []
        },
        "icon": [
          "/system/payment2/alipay.svg",
          "/system/payment2/dai.svg",
          "/system/payment2/dalaika.svg",
          "/system/payment2/American_express.svg",
          "/system/payment2/apply_pay.svg",
          "/system/payment2/danske_bank.svg",
          "/system/payment2/diners_club.svg",
          "/system/payment2/Bancontact.svg",
          "/system/payment2/bc.svg",
          "/system/payment2/dogecoin.svg",
          "/system/payment2/bitcoin.svg",
          "/system/payment2/elo.svg"
        ],
        "size_type": 3,
        "width_type": 1,
        "width_max": "",
        "align_type": 1,
        "icon_type": 3,
        "title_color": "#000000",
        "client_type": "[1,2,3]",
        "page_type": "product",
        "show_detail_type": 2,
        "detail_title": {
          "name": "View Details",
          "lang_params": []
        },
        "detail_url": "",
        "created_at": "2023-12-11 16:24:20",
        "updated_at": "2024-09-03 15:48:33"
      }
    ],
    "total": 12,
    "pageSize": 2,
    "totalPage": 6
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.list` | array | 信任徽章列表 |
| `data.list[].id` | int | 徽章 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].status` | int | 状态：1开启，2关闭 |
| `data.list[].name` | string | 方案名称（仅商家端后台使用） |
| `data.list[].weight` | int | 权重（优先级），数字越大优先级越高 |
| `data.list[].title` | object | 标题（前台显示），支持多语言 |
| `data.list[].icon` | array | 图标路径数组（相对路径，需拼接 api_base_url） |
| `data.list[].size_type` | int | 徽章尺寸：1常规，2小尺寸，3大尺寸（仅 PC 端生效） |
| `data.list[].width_type` | int | 徽章宽度：1自动铺满，2限制最大宽度 |
| `data.list[].width_max` | string | 最大宽度（px），width_type 为 2 时有效 |
| `data.list[].align_type` | int | 对齐方式：1左对齐，2居中，3右对齐（width_type 为 2 时有效） |
| `data.list[].icon_type` | int | 图标样式：1无边框，3有边框 |
| `data.list[].title_color` | string | 标题颜色（如 #000000） |
| `data.list[].client_type` | string | 显示端口（字符串形式）：1 PC 端，2 移动端，3 平板端 |
| `data.list[].page_type` | string | 显示的页面：checkout（结账页）、cart（购物车）、product（商品详情页） |
| `data.list[].show_detail_type` | int | 显示详情：1开启，2关闭 |
| `data.list[].detail_title` | object | 查看文案（按钮文字），支持多语言 |
| `data.list[].detail_url` | string | 跳转链接（http 开头的 URL） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `data.total` | int | 总数量 |
| `data.pageSize` | int | 每页数量 |
| `data.totalPage` | int | 总页数 |
| `message` | string | 提示信息 |

## 注意

1. `page_type` 可选值：checkout（结账页）、cart（购物车）、product（商品详情页），您可以为每一个页面创建一个或者多个信任徽章组合。
2. `client_type` 在列表接口中为**字符串形式**（如 `"[1,2,3]"`），在详细/保存接口中为**数组形式**（如 `[1,2,3]`）。
3. 图标路径为非 http 开头的相对路径，可通过 [得到网站基础URL](../shop-info/site_base_url.md) 返回的 `api_base_url` 拼接得到完整 URL。
4. 查看单个徽章详细使用 [信任徽章-详细](./trust-badge-info.md) 接口。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-securepay/trust-badge-list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
