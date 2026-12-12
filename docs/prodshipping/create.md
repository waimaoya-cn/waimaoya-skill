# 商品详情页运费-创建

> 路径：`POST /api/skill/addons-prodshipping/create`
> 新增一条运费方案。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 运费方案状态，1开启，2关闭 |
| `name` | string | 是 | 方案名称 |
| `position` | int | 是 | 权重，0 为最小值，值越大排序越靠前 |
| `product_type` | int | 是 | 关联的商品：1代表全部商品，2代表指定专辑，3代表指定商品 |
| `product_value` | Array | 是 | 具体的值：product_type 为 1 时为空数组即可；为 2 时这里为商品专辑 id 数组；为 3 时这里为商品 id 数组 |
| `content` | Array | 是 | 具体的运输文字条款，详见下方说明 |
| `icon_type` | int | 是 | 图标类型：1常用图标 |
| `icon_value` | string | 是 | 图标具体的值，从可用的值里面选择一个。可用的值为：icon-saleorderreturnManage、icon-a-30、icon-zhiliangguanli、icon-mianfeiling、icon-zhekouquan、icon-xinyongqia、icon-meiyuan4、icon-qianbao、icon-a-ziyuan81、icon-shuaka、icon-renzhenghege、icon-liwu、icon-huojian、icon-suo、icon-xueli、icon-huanjing、icon-tongji、icon-youjian1、icon-fapiao、icon-fenxiang |
| `title` | object | 是 | 标题，支持多语言。含 `name`（默认文字）和 `lang_params`（多语言翻译对象），店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取 |
| `note` | object | 是 | 说明文字，支持多语言。含 `name`（默认文字）和 `lang_params`（多语言翻译对象），店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取 |
| `url` | string | 否 | 跳转链接。跳转完整链接请输入 http:// 或 https:// 开头；站内跳转时链接必须以 / 开头（譬如 /product/xxxx、/coupon/xxxxx） |

## 返回示例

```json
{
  "code": 200,
  "data": {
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
            "cn": "30天内退货和换货"
          }
        },
        "note": {
          "name": "Any return for unsatisfied item(s) is available within 30 days",
          "lang_params": {
            "cn": "任何不满意项目的退货都可以在30天内获得"
          }
        },
        "url": "https://www.baidu.com/"
      }
    ],
    "created_at": "2026-08-02 20:03:20",
    "updated_at": "2026-08-02 20:03:20",
    "id": 15
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 创建成功后的运费方案数据（含新生成的 `id`、`created_at`、`updated_at`） |
| `message` | string | 提示信息 |

data 字段说明与 [商品详情页运费-详情](./info.md) 的 data 字段一致。

## 附加表格（枚举/配置）

| 图标值 | 含义 |
|--------|------|
| icon-saleorderreturnManage | 免费退货 |
| icon-a-30 | 无条件退款 |
| icon-zhiliangguanli | 质量保证 |
| icon-mianfeiling | 免运费 |
| icon-zhekouquan | 秒杀折扣 |
| icon-xinyongqia | 信用卡 |
| icon-meiyuan4 | 美元付款 |
| icon-qianbao | 支付 |
| icon-a-ziyuan81 | 信用 |
| icon-shuaka | 快捷购买 |
| icon-renzhenghege | 检验合格 |
| icon-liwu | 节日礼物 |
| icon-huojian | 极速发货 |
| icon-suo | 安全保障 |
| icon-xueli | 机构认证 |
| icon-huanjing | 环境保护 |
| icon-tongji | 统计分析 |
| icon-youjian1 | 邮件 |
| icon-fapiao | 发票 |
| icon-fenxiang | 分享 |

## 注意
1. `product_type` 关联商品类型：1 全部商品（product_value 为空数组）、2 指定专辑（product_value 为专辑 id 数组）、3 指定商品（product_value 为商品 id 数组）。
2. `content` 子项的 `icon_value` 只能从 20 个固定值中选择：icon-saleorderreturnManage、icon-a-30、icon-zhiliangguanli、icon-mianfeiling、icon-zhekouquan、icon-xinyongqia、icon-meiyuan4、icon-qianbao、icon-a-ziyuan81、icon-shuaka、icon-renzhenghege、icon-liwu、icon-huojian、icon-suo、icon-xueli、icon-huanjing、icon-tongji、icon-youjian1、icon-fapiao、icon-fenxiang。
3. `content` 子项的 `title` 和 `note` 支持多语言，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
4. `content` 子项的 `url` 为跳转链接：完整链接以 http:// 或 https:// 开头；站内跳转以 / 开头（如 /product/xxxx、/coupon/xxxxx）。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-prodshipping/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "name": "通用方案",
  "product_type": 3,
  "product_value": [
    4185
  ],
  "position": 3,
  "content": [
    {
      "icon_type": 1,
      "icon_value": "icon-a-30",
      "title": {
        "name": "Returns & Exchanges within 30 days",
        "lang_params": {
          "cn": "30天内退货和换货"
        }
      },
      "note": {
        "name": "Any return for unsatisfied item(s) is available within 30 days",
        "lang_params": {
          "cn": "任何不满意项目的退货都可以在30天内获得"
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
  ]
}'
```
