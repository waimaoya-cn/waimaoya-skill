# 虚拟物流-创建

> 路径：`POST /api/skill/addons-virtualshipping/create`
> 创建虚拟物流节点。虚拟物流节点按付款后 `trigger_time` 时间依次展示，形成仓库备货流程。

## 请求参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `trigger_time` | int | 是 | 付款成功后多长时间后，显示该部分的虚拟物流，单位秒。如果值为 3600，则代表顾客付款 1 小时后则在订单详情页面显示该部分的虚拟物流信息 |
| `icon_type` | int | 是 | 图标类型：1常用图标，2不使用图标 |
| `icon_info` | string | 条件必填 | 图标值，`icon_type` 值为 1 时必填。可选值见下方图标对照表 |
| `title` | object | 是 | 节点标题，支持多语言（含 `name` 默认文字和 `lang_params` 多语言翻译对象） |
| `content` | object | 是 | 物流内容，支持多语言（含 `name` 默认文字和 `lang_params` 多语言翻译对象） |
| `name` | string | 是 | 默认文字 |
| `lang_params` | object | 否 | 多语言翻译对象（如 cn / en / ja / de / fr 等） |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "shop_id": 15,
    "trigger_time": 0,
    "icon_type": 1,
    "icon_info": "icon-wancheng",
    "title": {
      "name": "付款成功",
      "lang_params": {
        "fi": "Maksujen menestys",
        "ja": "支払いが成功しました",
        "lo": "ອົດຈໍ່",
        "cn": "付款成功",
        "id": "Pembayaran berhasil",
        "sv": "Framgång i betalningen",
        "pl": "Sukces płatności",
        "en": "Payment success"
      }
    },
    "content": {
      "name": "此订单已提交，等待卖方确认。 ",
      "lang_params": {
        "fi": "Tämä tilaus on toimitettu myyjältä vahvistettavaksi.",
        "ja": "この注文はすでに提出されているので、売り手の確認を待つ。",
        "lo": "ມ.",
        "cn": "此订单已提交，等待卖方确认。 ",
        "id": "Pesanan ini telah disampaikan dan menunggu konfirmasi dari penjual.",
        "sv": "Denna beställning har lämnats in för bekräftelse av säljaren.",
        "pl": "To zamówienie zostało przesłane do potwierdzenia przez sprzedawcę.",
        "en": "This order has been submitted for confirmation by the seller."
      }
    },
    "created_at": "2026-08-02 22:53:48",
    "updated_at": "2026-08-02 22:53:48",
    "id": 10
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.id` | int | 创建的虚拟物流节点 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.trigger_time` | int | 付款成功后多长时间显示该节点，单位秒 |
| `data.icon_type` | int | 图标类型：1常用图标，2不使用图标 |
| `data.icon_info` | string | 图标值 |
| `data.title` | object | 节点标题，支持多语言 |
| `data.content` | object | 物流内容，支持多语言 |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |

## 附加表格（枚举/配置）

| 图标值 | 含义 | 图标值 | 含义 |
|--------|------|--------|------|
| icon-dingdan2 | 订单 | icon-dabaofaban | 打包 |
| icon-shuaka | 刷卡 | icon-chuku | 出库 |
| icon-ruku | 入库 | icon-jiaojie | 物流交接 |
| icon-cangku2 | 仓库 | icon-xiaohuoche | 货车 |
| icon-shangpin1 | 商品 | icon-wancheng | 完成 |
| icon-jianhuo | 拣货 | icon-complete | 完成 |
| icon-zhijian | 质检 | | |
| icon-paizhao | 拍照 | | |

## 注意
1. `trigger_time` 为必填参数，代表付款成功后多长时间显示该节点，单位秒。值为 0 时，代表付款后立即显示。
2. `icon_info` 仅在 `icon_type` 值为 1（常用图标）时必填且有效；`icon_type` 值为 2（不使用图标）时无需传 `icon_info`。
3. `title`、`content` 的 `lang_params` 多语言翻译对象，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
4. 创建节点后，可在订单详情页查看虚拟物流效果；当订单发货后，将显示真实物流追踪信息，虚拟物流信息全部隐藏。
5. 创建成功后返回的 `id` 可用于 [虚拟物流-更新](./update.md) 与 [虚拟物流-删除](./delete.md) 接口。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-virtualshipping/create' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "trigger_time": 0,
  "title": {
    "name": "付款成功",
    "lang_params": {
      "fi": "Maksujen menestys",
      "ja": "支払いが成功しました",
      "lo": "ອົດຈໍ່",
      "cn": "付款成功",
      "id": "Pembayaran berhasil",
      "sv": "Framgång i betalningen",
      "pl": "Sukces płatności",
      "en": "Payment success"
    }
  },
  "content": {
    "name": "此订单已提交，等待卖方确认。 ",
    "lang_params": {
      "fi": "Tämä tilaus on toimitettu myyjältä vahvistettavaksi.",
      "ja": "この注文はすでに提出されているので、売り手の確認を待つ。",
      "lo": "ມ.",
      "cn": "此订单已提交，等待卖方确认。 ",
      "id": "Pesanan ini telah disampaikan dan menunggu konfirmasi dari penjual.",
      "sv": "Denna beställning har lämnats in för bekräftelse av säljaren.",
      "pl": "To zamówienie zostało przesłane do potwierdzenia przez sprzedawcę.",
      "en": "This order has been submitted for confirmation by the seller."
    }
  },
  "icon_type": 1,
  "icon_info": "icon-wancheng"
}'
```
