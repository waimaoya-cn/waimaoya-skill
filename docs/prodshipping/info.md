# 商品详情页运费-详情

> 路径：`GET /api/skill/addons-prodshipping/info`
> 获取单条运费方案的详细信息。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 方案 ID |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 9,
    "shop_id": 15,
    "status": 1,
    "name": "通用方案",
    "position": 3,
    "product_type": 3,
    "product_value": [
      4185
    ],
    "content": [
      {
        "icon_type": 1,
        "icon_value": "icon-a-30",
        "title": {
          "name": "Returns & Exchanges within 30 days",
          "lang_params": {
            "cn": "30天内退货和换货",
            "en": "Returns & Exchanges within 30 days"
          }
        },
        "note": {
          "name": "Any return for unsatisfied item(s) is available within 30 days",
          "lang_params": {
            "cn": "任何不满意项目的退货都可以在30天内获得",
            "en": "Any return for unsatisfied item(s) is available within 30 days"
          }
        },
        "url": "https://www.baidu.com/"
      },
      {
        "icon_type": 1,
        "icon_value": "icon-saleorderreturnManage",
        "title": {
          "name": "Money Back Guarantee",
          "lang_params": []
        },
        "note": {
          "name": "A full refund within one week upon receiving your return",
          "lang_params": []
        },
        "url": "https://www.baidu.com/"
      }
    ],
    "created_at": "2024-01-24 23:42:06",
    "updated_at": "2025-08-24 09:24:49"
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.id` | int | 方案 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.status` | int | 方案状态，1开启，2关闭 |
| `data.name` | string | 方案名称 |
| `data.position` | int | 权重，0 为最小值，值越大排序越靠前 |
| `data.product_type` | int | 关联的商品：1代表全部商品，2代表指定专辑，3代表指定商品 |
| `data.product_value` | Array | 具体的值：product_type 为 1 时为空数组；为 2 时是商品专辑 id 数组；为 3 时是商品 id 数组 |
| `data.content` | Array | 具体的运输文字条款，详见下方说明 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |
| `icon_type` | int | 图标类型：1常用图标 |
| `icon_value` | string | 图标具体的值，从可用的值里面选择一个 |
| `title` | object | 标题，支持多语言。含 `name`（默认文字）和 `lang_params`（多语言翻译对象） |
| `note` | object | 说明文字，支持多语言。含 `name`（默认文字）和 `lang_params`（多语言翻译对象） |
| `url` | string | 跳转链接 |

## 注意
1. `product_type` 关联商品类型：1 全部商品（product_value 为空数组）、2 指定专辑（product_value 为专辑 id 数组）、3 指定商品（product_value 为商品 id 数组）。
2. `content` 子项的 `title` 和 `note` 支持多语言，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. `content` 子项的 `url` 为跳转链接：完整链接以 http:// 或 https:// 开头；站内跳转以 / 开头（如 /product/xxxx、/coupon/xxxxx）。
4. 查询不存在的 id 时，接口返回 code = 200、data = []（空数组，并非错误）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodshipping/info?id=9' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
