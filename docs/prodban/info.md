# 商品禁售-详细

> 路径：`GET /api/skill/addons-prodban/info`
> 获取单个禁售方案的详细信息。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `id` | int | 是 | 禁售方案 ID |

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
| `data` | object | 返回数据 |
| `data.id` | int | 方案 ID |
| `data.shop_id` | int | 店铺 ID |
| `data.title` | string | 方案标题 |
| `data.status` | int | 方案状态：1 = 开启，2 = 关闭 |
| `data.payment_method` | array | 禁售的支付方式代码数组，如 `["new_paypal"]`，取值见[系统支付-已激活列表](../payment/active-list.md) |
| `data.country` | array | 禁售的国家和省数组，元素结构见下表 |
| `data.shipping_method` | array | 禁售的货运方式 ID 数组，如 `[53]`，取值见[系统物流-列表](../shipping/shipping-list.md) |
| `data.created_at` | string | 创建时间 |
| `data.updated_at` | string | 更新时间 |

### data.country 元素字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `country` | string | 国家代码（如 AL），取值见[得到国家和省列表](../shop-info/country_list.md) |
| `province` | array | 省/州代码数组；为空数组表示禁止整个国家，填写了则仅禁止这些省/州 |

## 注意

- 该接口返回的 data 结构与「列表」接口的 list 元素一致
- 修改方案前建议先调用该接口获取完整数据，再基于返回结果修改后调用「保存」接口提交（保存为全量更新）
- 查询不存在的方案时，接口返回 code = 200、data = null（并非错误）

## 请求示例

```bash
curl --location --request GET 'https://your-domain.com/apimanager666/api/skill/addons-prodban/info?id=15' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json'
```
