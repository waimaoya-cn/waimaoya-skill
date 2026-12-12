# 商品禁售-保存

> 路径：`POST /api/skill/addons-prodban/save`
> 新增或更新禁售方案。带 id 为更新已有方案，不带 id 为新增方案。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 否 | 方案 ID；存在则更新该方案，不存在（不带 id）则新增方案 |
| `title` | string | 是 | 方案标题 |
| `status` | int | 是 | 方案状态：1 = 开启，2 = 关闭 |
| `payment_method` | array[string] | 否 | 禁售的支付方式代码数组，如 `["new_paypal"]`，取值见[系统支付-已激活列表](../payment/active-list.md) |
| `country` | array[object] | 否 | 禁售的国家和省数组，元素结构见下表 |
| `shipping_method` | array[int] | 否 | 禁售的货运方式 ID 数组，如 `[53]`，取值见[系统物流-列表](../shipping/shipping-list.md) |

### country 元素结构

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `country` | string | 是 | 国家代码（如 AL），取值见[得到国家和省列表](../shop-info/country_list.md) |
| `province` | array | 否 | 省/州代码数组；为空数组表示禁止整个国家，填写了则仅禁止这些省/州 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "id": 15,
    "shop_id": 15,
    "title": "货运方式禁用",
    "status": 1,
    "payment_method": [
      "new_paypal"
    ],
    "country": [
      {
        "country": "AL",
        "province": []
      }
    ],
    "shipping_method": [
      53
    ],
    "created_at": "2026-07-02 13:34:28",
    "updated_at": "2026-08-07 18:19:19"
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 返回码，200 表示成功 |
| `message` | string | 返回信息 |
| `data` | object | 保存后的方案完整数据（字段同「详细」接口） |

## 注意

- 保存为**全量更新**：更新方案时，先调用「详细」接口获取完整数据，修改后再提交，未提交的字段将被覆盖为空
- 禁售的国家设置后，前台商城订单结账页通过订单商品匹配禁售方案中的商品，匹配后则：
  - 前台商城订单结账页，不显示这里设置的支付渠道
  - 前台商城订单结账页，订单收货地址国家列表，将不显示这里设置的国家
  - 前台商城订单结账页，货运方式将不显示这里设置的货运方式
- 该接口只保存方案的禁售配置，关联商品请调用「更新商品」接口
- title 与 status 为必填：title 缺失或 status 不是 1/2 时接口返回保存失败错误（`prodban save fail`）
- 若省略 payment_method、country、shipping_method 等可选字段，保存接口的即时返回中这些字段可能显示为空字符串 ""，实际落库为数组（经「列表」/「详细」查询为 []），建议显式传 []
- country 元素中的 province 为选填：省略代表该国家所有的省；如果国家存在省，在 province 中指定了省，则代表特指该国家的这几个省，而不是全部的省

## 请求示例

```bash
curl --location --request POST 'https://your-domain.com/apimanager666/api/skill/addons-prodban/save' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "id": 15,
  "title": "货运方式禁用",
  "status": 1,
  "payment_method": [
    "new_paypal"
  ],
  "country": [
    {
      "country": "AL",
      "province": []
    }
  ],
  "shipping_method": [
    53
  ]
}'
```
