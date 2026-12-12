# 弹窗公告-类型列表

> 路径：`GET /api/skill/addons-popup/get-types`
> 获取弹窗公告支持的所有类型列表，创建弹窗公告时 `type` 字段从该接口返回的 `code` 中选择。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": [
    {
      "text": "订阅弹窗-1",
      "code": "subscribe_1"
    },
    {
      "text": "订阅弹窗-2",
      "code": "subscribe_2"
    },
    {
      "text": "订阅弹窗-3",
      "code": "subscribe_3"
    },
    {
      "text": "顾客挽留弹窗",
      "code": "hold_customer"
    },
    {
      "text": "购物车挽留弹窗",
      "code": "hold_cart"
    },
    {
      "text": "限时促销",
      "code": "limit_sale"
    },
    {
      "text": "假期折扣",
      "code": "holiday_discount"
    },
    {
      "text": "营销活动",
      "code": "campaign_marketing"
    },
    {
      "text": "折扣活动",
      "code": "campaign_discount"
    },
    {
      "text": "满减活动",
      "code": "campaign_rebate"
    }
  ],
  "message": "success"
}
```

## 返回字段
| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 弹窗公告类型列表 |
| `data[].text` | string | 类型名称（中文描述） |
| `data[].code` | string | 类型 code，创建弹窗公告时 `type` 字段传该值 |
| `message` | string | 提示信息 |

## 弹窗公告类型说明

| code | 类型 | 说明 |
|------|------|------|
| subscribe_1 | 订阅弹窗-1 | 订阅弹窗样式 1 |
| subscribe_2 | 订阅弹窗-2 | 订阅弹窗样式 2 |
| subscribe_3 | 订阅弹窗-3 | 订阅弹窗样式 3 |
| hold_customer | 顾客挽留弹窗 | PC 下有效，鼠标滑出浏览器页面部分时自动弹出 |
| hold_cart | 购物车挽留弹窗 | PC 下有效，鼠标滑出浏览器页面部分时自动弹出 |
| limit_sale | 限时促销 | 限时促销活动弹窗 |
| holiday_discount | 假期折扣 | 假期折扣活动弹窗 |
| campaign_marketing | 营销活动 | 营销活动弹窗 |
| campaign_discount | 折扣活动 | 折扣活动弹窗 |
| campaign_rebate | 满减活动 | 需要店铺存在满减活动插件（rebate）并创建了满减活动，需填写 `rebate_id`（获取流程见 [弹窗公告-字段说明](./field.md)） |

## 注意
1. 创建/更新弹窗公告时，`type` 字段必须为该接口返回的 `code` 之一。
2. `campaign_rebate`（满减活动）类型需要填写 `rebate_id`，获取流程：先调用 [满减活动-类型](../rebate/types.md) 得到满减活动类型，再调用 [满减活动-列表](../rebate/list.md)（rebate_status=2）获取**进行中**的满减活动列表，取 `list[0].id` 填入（详见 [弹窗公告-字段说明](./field.md)）。
3. `hold_customer`、`hold_cart` 仅 PC 端有效（鼠标滑出浏览器页面部分时自动弹出）。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-popup/get-types' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
