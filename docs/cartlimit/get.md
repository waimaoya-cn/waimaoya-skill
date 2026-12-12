# 商品加购限制-获取配置

> 路径：`GET /api/skill/addons-cartlimit/get`
> 获取商品加购限制插件的开启状态，以及「Buy Now 最低起购金额」「购物车最低起购金额」两个限制的配置。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "status": 1,
    "shop_base_currency_code": "USD",
    "buy_now_min_amount_status": 2,
    "buy_now_min_amount": 10,
    "cart_min_amount_status": 2,
    "cart_min_amount": 10
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data.status` | int | 商品加购限制插件开启状态，1开启，2关闭 |
| `data.shop_base_currency_code` | string | 店铺基础货币代码（如 USD），两个最低起购金额字段均以此货币为单位 |
| `data.buy_now_min_amount_status` | int | 商品详情页通过 Buy Now 按钮生成订单，最低起购金额的开启状态，1开启，2关闭 |
| `data.buy_now_min_amount` | number | 商品详情页通过 Buy Now 按钮生成订单，最低起购金额（buy_now_min_amount_status 为 1 时生效） |
| `data.cart_min_amount_status` | int | 购物车商品生成订单，最低起购金额的开启状态，1开启，2关闭 |
| `data.cart_min_amount` | number | 购物车商品生成订单，最低起购金额（cart_min_amount_status 为 1 时生效） |
| `message` | string | 提示信息 |

## 注意

1. `status` 为插件总开关：1 开启，2 关闭。开启后，前台商城对商品购买金额生效。
2. `buy_now_min_amount_status` 开启后：前台商城商品详情页，点击 Buy Now 按钮生成订单时，当金额低于 `buy_now_min_amount` 设置的金额，将会报错提示。该限制只针对 Buy Now 立即购买生成订单有效，对 Add to Cart 按钮无效。
3. `cart_min_amount_status` 开启后：购物车页面点击 Checkout 按钮生成订单时，将会进行金额检测，当金额低于 `cart_min_amount` 设置的金额，将会报错提示。
4. 未设置过最低起购金额时，`buy_now_min_amount`、`cart_min_amount` 返回空字符串 `""`；`status`、`buy_now_min_amount_status`、`cart_min_amount_status` 默认返回 2（关闭）。
5. `buy_now_min_amount`、`cart_min_amount` 金额均以店铺基础货币（`shop_base_currency_code`）为单位。
6. 本接口与 [商品加购限制-保存配置](./set.md) 接口配对使用：先调用本接口获取当前配置，修改后再调用保存配置接口保存。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-cartlimit/get' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
