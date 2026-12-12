# 商品加购限制-保存配置

> 路径：`POST /api/skill/addons-cartlimit/set`
> 保存商品加购限制插件的开启状态，以及「Buy Now 最低起购金额」「购物车最低起购金额」两个限制的配置。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `status` | int | 是 | 商品加购限制插件开启状态，1开启，2关闭 |
| `buy_now_min_amount_status` | int | 是 | 商品详情页通过 Buy Now 按钮生成订单，最低起购金额的开启状态，1开启，2关闭 |
| `buy_now_min_amount` | number | 条件必填 | 商品详情页通过 Buy Now 按钮生成订单，最低起购金额（buy_now_min_amount_status 为 1 的时候必填，以店铺基础货币为单位） |
| `cart_min_amount_status` | int | 是 | 购物车商品生成订单，最低起购金额的开启状态，1开启，2关闭 |
| `cart_min_amount` | number | 条件必填 | 购物车商品生成订单，最低起购金额（cart_min_amount_status 为 1 的时候必填，以店铺基础货币为单位） |

## 返回示例

```json
{
  "code": 200,
  "data": [],
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | array | 返回数据，保存成功后为空数组 |
| `message` | string | 提示信息 |

## 注意

1. `status` 为插件总开关：1 开启，2 关闭。开启后，前台商城对商品购买金额生效。
2. `buy_now_min_amount_status` 为 1 时，`buy_now_min_amount` 必填。开启后：前台商城商品详情页，点击 Buy Now 按钮生成订单时，当金额低于设置的金额，将会报错提示。该限制只针对 Buy Now 立即购买生成订单有效，对 Add to Cart 按钮无效。
3. `cart_min_amount_status` 为 1 时，`cart_min_amount` 必填。开启后：购物车页面点击 Checkout 按钮生成订单时，将会进行金额检测，当金额低于设置的金额，将会报错提示。
4. 注意：该插件限制的是**金额**（最低起购金额），不是购买个数。
5. 建议先调用 [商品加购限制-获取配置](./get.md) 接口获取当前配置，在此基础上修改后保存。
6. 金额字段（`buy_now_min_amount`、`cart_min_amount`）以店铺基础货币为单位，可通过 [获取配置](./get.md) 接口的 `shop_base_currency_code` 字段确认。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-cartlimit/set' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "status": 1,
  "buy_now_min_amount_status": 2,
  "buy_now_min_amount": 10,
  "cart_min_amount_status": 2,
  "cart_min_amount": 10
}'
```
