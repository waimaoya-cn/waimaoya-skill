# 虚拟物流-列表

> 路径：`GET /api/skill/addons-virtualshipping/list`
> 获取虚拟物流节点列表。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "list": [
      {
        "id": 2,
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
        "created_at": "2024-01-10 19:47:30",
        "updated_at": "2026-05-07 09:34:34"
      }
    ]
  },
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.list` | array | 虚拟物流节点列表 |
| `data.list[].id` | int | 虚拟物流节点 ID |
| `data.list[].shop_id` | int | 店铺 ID |
| `data.list[].trigger_time` | int | 付款成功后多长时间显示该节点，单位秒。如值为 3600，代表顾客付款 1 小时后在订单详情页显示该节点 |
| `data.list[].icon_type` | int | 图标类型：1常用图标，2不使用图标 |
| `data.list[].icon_info` | string | 图标值（icon_type 值为 1 时有效），见下方图标对照表 |
| `data.list[].title` | object | 节点标题，支持多语言（含 `name` 默认文字和 `lang_params` 多语言翻译对象） |
| `data.list[].content` | object | 物流内容，支持多语言（含 `name` 默认文字和 `lang_params` 多语言翻译对象） |
| `data.list[].created_at` | string | 创建时间 |
| `data.list[].updated_at` | string | 更新时间 |
| `message` | string | 提示信息 |
| `name` | string | 默认文字 |
| `lang_params` | object | 多语言翻译对象（如 cn / en / ja / de / fr 等） |

## 注意
1. 虚拟物流节点按 `trigger_time` 从小到大排列展示，付款后到达设定时间即显示对应节点的物流信息。
2. `trigger_time` 为 0 的节点（如"付款成功"），代表付款后立即显示。
3. `title`、`content` 的 `lang_params` 多语言翻译对象，店铺支持的多语言列表可通过 [店铺支持的多语言列表](../shop-info/languages.md) 获取。
4. 图标值 `icon_info` 对照说明见 [虚拟物流-创建](./create.md) 文档。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-virtualshipping/list' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
