# 商品详情页运费-列表

> 路径：`GET /api/skill/addons-prodshipping/list`
> 分页获取运费方案列表。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `pageNum` | int | 否 | 当前页码，从 1 开始，缺省为 1 |
| `pageSize` | int | 否 | 每页条数，缺省为 20 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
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
                "fi": "Palauttaa ja vaihtoja 30 päivän kuluessa",
                "ja": "30日以内の返品と交換",
                "lo": "ເກີດຂໍ້ຜິດພາດພາດ",
                "cn": "30天内退货和换货",
                "id": "Retur & penukaran dalam 30 hari",
                "sv": "Returner & Exchanges inom 30 dagar",
                "pl": "Zwroty i giełdy w ciągu 30 dni",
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
      {
        "id": 7,
        "shop_id": 15,
        "status": 1,
        "name": "方案名称",
        "position": 1,
        "product_type": 1,
        "product_value": [],
        "content": [
          {
            "icon_type": 1,
            "icon_value": "icon-huanjing",
            "title": {
              "name": "标题43",
              "lang_params": {
                "cn": "标题"
              }
            },
            "note": {
              "name": "自定义说明43",
              "lang_params": {
                "cn": "自定义说明"
              }
            },
            "url": "https://www.google.com/"
          }
        ],
        "created_at": "2024-01-24 20:38:46",
        "updated_at": "2025-10-31 11:34:54"
      }
    ],
    "total": 7,
    "pageSize": 2,
    "totalPage": 4
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `list` | Array | 运费方案列表 |
| `total` | int | 总记录数 |
| `pageSize` | int | 每页条数 |
| `totalPage` | int | 总页数 |
| `id` | int | 方案 ID |
| `shop_id` | int | 店铺 ID |
| `status` | int | 方案状态，1开启，2关闭 |
| `name` | string | 方案名称 |
| `position` | int | 权重，0 为最小值，值越大排序越靠前 |
| `product_type` | int | 关联的商品：1代表全部商品，2代表指定专辑，3代表指定商品 |
| `product_value` | Array | 具体的值：product_type 为 1 时为空数组；为 2 时是商品专辑 id 数组；为 3 时是商品 id 数组 |
| `content` | Array | 具体的运输文字条款，详见下方说明 |
| `created_at` | string | 创建时间 |
| `updated_at` | string | 更新时间 |
| `icon_type` | int | 图标类型：1常用图标 |
| `icon_value` | string | 图标具体的值，从可用的值里面选择一个 |
| `title` | object | 标题，支持多语言。含 `name`（默认文字）和 `lang_params`（多语言翻译对象） |
| `note` | object | 说明文字，支持多语言。含 `name`（默认文字）和 `lang_params`（多语言翻译对象） |
| `url` | string | 跳转链接 |

## 注意
1. `product_type` 关联商品类型：1 全部商品（product_value 为空数组）、2 指定专辑（product_value 为专辑 id 数组）、3 指定商品（product_value 为商品 id 数组）。
2. `content` 子项的 `title` 和 `note` 支持多语言，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
3. `content` 子项的 `url` 为跳转链接：完整链接以 http:// 或 https:// 开头；站内跳转以 / 开头（如 /product/xxxx、/coupon/xxxxx）。
4. pageNum、pageSize 均为选填：缺省 pageNum = 1、pageSize = 20。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-prodshipping/list?pageNum=1&pageSize=2' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
