# 订单强化召回-消息模版-邮件变量

> 路径：`GET /api/skill/addons-emailrecall/get-email-vars`
> 获取订单强化召回**邮件模版中可以使用的变量列表**（liquid 变量，`{{ }}` 格式），用于编辑邮件模版时插入对应变量。

## 请求参数

无请求参数。

## 返回示例

```json
{
  "code": 200,
  "data": {
    "vars": [
      {
        "var": "{{ shop.email_logo_url }}",
        "label": "商城logo Url",
        "cn": "商城logo Url",
        "tw": "商城logo Url",
        "en": "Mall logo URL"
      },
      {
        "var": "{{ shop.url }}",
        "label": "商城首页Url",
        "cn": "商城首页Url",
        "tw": "商城首頁Url",
        "en": "Mall homepage URL"
      },
      {
        "var": "{{ order.view_url }}",
        "label": "订单结账页面url（如果填写优惠券，url将附带优惠券自动生效）",
        "cn": "订单结账页面url（如果填写优惠券，url将附带优惠券自动生效）",
        "tw": "訂單結帳頁面url（如果填寫優惠券，url將附帶優惠券自動生效）",
        "en": "Order checkout page URL (if you fill in a coupon, the URL will be automatically valid with the coupon)"
      },
      {
        "var": "{{ order.items }}",
        "label": "商品数组（您需要通过语法进行循环：`{% for line in order.items %}`,每个子项的变量名称为line）",
        "cn": "商品数组（您需要通过语法进行循环：`{% for line in order.items %}`,每个子项的变量名称为line）",
        "tw": "商品數組（您需要透過語法進行循環：`{% for line in order.items %}`,每個子項的變數名稱為line）",
        "en": "Array of items (you need to loop using the syntax: `{% for line in order.items %}`, where the variable name for each item is line)"
      }
    ]
  },
  "message": "success"
}
```

> 说明：返回示例仅展示部分变量，完整变量列表见下方"邮件变量速查表"。

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.vars` | array | 邮件变量列表 |
| `data.vars[].var` | string | 变量代码（liquid 语法，直接插入模版使用） |
| `data.vars[].label` | string | 变量说明（默认语言） |
| `data.vars[].cn / tw / en` | string | 变量说明的多语言（简体/繁体/英文） |
| `message` | string | 提示信息 |

## 邮件变量速查表

### 店铺信息

| 变量 | 说明 |
|------|------|
| `{{ shop.email_logo_url }}` | 商城 logo Url |
| `{{ shop.email_logo_width }}` | logo 图片宽度 |
| `{{ shop.url }}` | 商城首页 Url |
| `{{ shop.name }}` | 商城名称 |
| `{{ shop.email }}` | 联系邮箱 |
| `{{ shop.phone }}` | 联系电话 |

### 召回信息

| 变量 | 说明 |
|------|------|
| `{{ order_recall_img }}` | Banner 图（召回横幅图） |
| `{{ coupon_code }}` | 优惠券券码 |
| `{{ coupon_discount }}` | 优惠金额或优惠比例 |

### 订单信息

| 变量 | 说明 |
|------|------|
| `{{ order.view_url }}` | 订单结账页面 url（如果填写优惠券，url 将附带优惠券自动生效） |
| `{{ order.recalled_at }}` | 成功下单时间（召回成功时间），即订单字段 `recall_status` 更改为 `3` 时的时间 |
| `{{ order.symbol }}` | 货币符号 |
| `{{ order.order_number }}` | 订单编号 |
| `{{ order.txn_id }}` | 支付交易号 |
| `{{ order.track_image }}` | 追踪邮件用户打开状态（**必须在邮件中存在**） |
| `{{ order.curr_subtotal }}` | 订单商品总金额 |
| `{{ order.curr_shipping_total }}` | 订单运费 |
| `{{ order.curr_subtotal_with_discount }}` | 订单折扣 |
| `{{ order.curr_tax }}` | 订单税费 |
| `{{ order.curr_insurance }}` | 订单保险费 |
| `{{ order.curr_tips }}` | 订单小费 |
| `{{ order.curr_grand_total }}` | 订单总额 |

### 收货地址

| 变量 | 说明 |
|------|------|
| `{{ order.shippingAddress.first_name }}` | 收货地址：名 |
| `{{ order.shippingAddress.last_name }}` | 收货地址：姓 |
| `{{ order.shippingAddress.address_1 }}` | 收货地址：详细地址-1 |
| `{{ order.shippingAddress.address_2 }}` | 收货地址：详细地址-2 |
| `{{ order.shippingAddress.city }}` | 收货地址：城市 |
| `{{ order.shippingAddress.zip }}` | 收货地址：邮编 |
| `{{ order.shippingAddress.province_name }}` | 收货地址：省名称 |
| `{{ order.shippingAddress.country_name }}` | 收货地址：国家名称 |

### 商品循环（必须嵌套在循环内）

| 变量 | 说明 |
|------|------|
| `{{ order.items }}` | 商品数组，通过 `{% for line in order.items %}` 循环，每个子项的变量名称为 line |
| `{{ line.image }}` | 商品图片（必须嵌套在 `{% for line in order.items %}` 循环里面） |
| `{{ line.product_title }}` | 商品标题（必须嵌套在循环里面） |
| `{{ line.variant_title }}` | 商品规格标题（必须嵌套在循环里面） |
| `{{ line.curr_price }}` | 商品单价（必须嵌套在循环里面） |
| `{{ line.qty }}` | 商品个数（必须嵌套在循环里面） |
| `{{ line.curr_row_price }}` | 商品小计（必须嵌套在循环里面） |

## 注意

1. **本接口返回可以在邮件模版中使用的变量列表**（`{{ }}` liquid 格式），编辑邮件模版时插入对应变量即可。
2. `{{ order.track_image }}` 用于追踪邮件用户打开状态，**必须在邮件中存在**。
3. `{{ order.view_url }}` 为订单结账页面 url，如果填写了优惠券，url 将附带优惠券自动生效。
4. `line.*` 系列变量必须嵌套在 `{% for line in order.items %}` 循环里面使用。
5. 默认邮件模版见 [订单强化召回-消息模版-默认邮件模版](./message-email-default-theme.md)，系统示例模版见 [订单强化召回-消息模版-系统示例邮件模版列表](./message-system-example-email-theme.md)。

## 请求示例

```bash
curl --location --request GET '{your-site-url}/api/skill/addons-emailrecall/get-email-vars' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw ''
```
