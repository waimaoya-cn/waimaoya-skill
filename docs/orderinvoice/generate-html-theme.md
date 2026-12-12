# 订单发票invoice-生成发票html模版

> 路径：`POST /api/skill/addons-orderinvoice/generate-order-invoice-html`
> 根据指定订单和备注，将当前保存的发票 html 模版渲染为最终 html 内容（liquid 变量替换为真实订单数据）。可用于"效果预览"，查看发票的实际效果。

## 请求参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|:---:|------|
| `order_number` | string | 是 | 订单编号 |
| `order_note` | string | 否 | 订单备注，填写后显示在发票的 NOTES / MEMO 部分 |

## 返回示例

```json
{
  "code": 200,
  "data": {
    "invoice_default_html": "<div>\r\n <h2>BILL FROM:</h2>\r\n \r\n <div> Global Commerce Ltd.</div>\r\n \r\n\r\n \r\n <div>123 Future Avenue, Business District</div>\r\n \r\n\r\n \r\n <div>New York, New York, 10001</div>\r\n \r\n\r\n \r\n <div>United States</div>\r\n \r\n\r\n \r\n <div>customer@example.com</div>\r\n \r\n\r\n <br><br>\r\n <div style=\"margin-bottom:50px;border-bottom:1px solid #D2D5D9\"></div>\r\n <br>\r\n\r\n <h2>BILL TO:</h2>\r\n <div style=\"display: flex;width: 100%;\">\r\n <div style=\"width: 65%;\">\r\n <div>Terry zhao</div>\r\n <div>chong qing zhong lu 227 432432</div>\r\n <div>qingdao,Jiangsu,323232</div>\r\n <div>China</div>\r\n <div>customer@example.com</div>\r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>INVOICE: <span>ORDER_NUMBER_FROM_API</span></div>\r\n <div>INVOICE DATE:<span>2026-07-26 09:50:37</span></div>\r\n <div class=\"highlight\">AMOUNT DUE: <span>$45.18</span></div>\r\n </div>\r\n </div>\r\n\r\n <table style=\"width: 100%;margin-top:110px;\">\r\n <thead>\r\n <tr>\r\n <th style=\"width: 35%;\">Item</th>\r\n <th style=\"width: 25%;\">Description</th>\r\n <th>Quantity</th>\r\n <th>Unit Cost</th>\r\n <th>Line Total</th>\r\n </tr>\r\n </thead>\r\n <tbody>\r\n \r\n <tr>\r\n <td>Cyberpunk LED Party Glasses | Glowing Luminous Sunglasses for Rave Nightclub | Futuristic Neon Headwear for Halloween Costume 家电</td>\r\n <td>Black / 6.29*6*1.77inches(15.98*15.24*4.50cm)</td>\r\n <td>1</td>\r\n <td>$1.68</td>\r\n <td>$1.68</td>\r\n </tr>\r\n \r\n\r\n </tbody>\r\n </table>\r\n\r\n <br><br>\r\n\r\n <div id=\"table-bottom-total\" style=\"display: flex;width: 100%; min-height: 200px;\">\r\n <div style=\"width: 65%;padding-right: 30px;\" class=\"order-note\">\r\n \r\n <h2>NOTES / MEMO:</h2>\r\n 32323\r\n \r\n </div>\r\n <div style=\" width: 35%;\" class=\"total\">\r\n <div>SUBTOTAL: <span>$1.68</span></div>\r\n <div>SHIPPING COST: <span>$43.00</span></div>\r\n\r\n \r\n <div>TAX: <span>$0.00</span></div>\r\n \r\n\r\n \r\n <div>INSURANCE FEE: <span>$0.00</span></div>\r\n \r\n\r\n \r\n <div>ORDER TIPS: <span>$0.50</span></div>\r\n \r\n\r\n \r\n <div>DISCOUNT: <span>- $0.00</span></div>\r\n \r\n\r\n <div class=\"highlight\">TOTAL: <span>$45.18</span></div>\r\n </div>\r\n\r\n </div>\r\n</div>\r\n",
    "orderInfo": {
      "to": "customer@example.com",
      "order": {
        "lang_code": "en",
        "view_url": "https://your-domain.com/customer_order/ORDER_NUMBER_FROM_API?contact=customer@example.com",
        "symbol": "$",
        "recalled_at": "2026-07-26 09:50:37",
        "order_number": "ORDER_NUMBER_FROM_API",
        "txn_id": "pi_3TxHCZIyi1yvgHm21rjRSCbp",
        "customer_email": "customer@example.com",
        "shippingAddress": {
          "first_name": "Terry",
          "last_name": "zhao",
          "address_1": "chong qing zhong lu 227",
          "address_2": "432432",
          "city": "qingdao",
          "zip": "323232",
          "province_name": "Jiangsu",
          "country_name": "China"
        },
        "items": [
          {
            "id": 7955,
            "shop_id": 15,
            "order_id": 6555,
            "product_id": 7137,
            "variant_id": 50285,
            "spu": "ylbb1601784498226",
            "sku": "191288010210192001",
            "variant_title": "Black / 6.29*6*1.77inches(15.98*15.24*4.50cm)",
            "product_title": "Cyberpunk LED Party Glasses | Glowing Luminous Sunglasses for Rave Nightclub | Futuristic Neon Headwear for Halloween Costume 家电",
            "image": "https://sc04.alicdn.com/kf/Hda98e1989d4243bc8c3e410211cf3bd6f.jpg",
            "gram": "0.00",
            "base_price": "1.68",
            "curr_price": "1.68",
            "base_row_tax": "0.00",
            "curr_row_tax": "0.00",
            "addition_attr_base_price": "0.00",
            "addition_attr_curr_price": "0.00",
            "addition_attr": "",
            "glasses_custom_base_price": "0.00",
            "glasses_custom_curr_price": "0.00",
            "glasses_customized": null,
            "qty": 1,
            "curr_row_price": "1.68",
            "row_gram": "0.00",
            "base_row_price": "1.68",
            "is_reviewed": 2,
            "over_sold_count": 0,
            "created_at": 1785030530,
            "updated_at": 1785030613,
            "product_source_id": "",
            "variant_source_id": "",
            "source_type": 0,
            "product": {
              "handle": "cyberpunk-led-party-glasses-glowing-luminous-sunglasses-for-rave-nightclub-futuristic-neon-headwear-for-halloween-costume-ms0jgt34-b41tyn4s-qelzm9mx-v-b7z2jkr9",
              "id": 7137
            }
          }
        ],
        "shipping_method_name": "strandard Shipping",
        "currency_code": "USD",
        "curr_subtotal": "1.68",
        "curr_shipping_total": "43.00",
        "curr_subtotal_with_discount": "0.00",
        "curr_grand_total": "45.18",
        "curr_tax": "0.00",
        "curr_insurance": "0.00",
        "curr_tips": "0.50"
      }
    }
  },
  "message": "success"
}
```

## 返回字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | int | 状态码，200 代表成功 |
| `data` | object | 返回数据 |
| `data.invoice_default_html` | string | **渲染后的发票 html 内容**（模版中的 liquid 变量已替换为订单真实数据）。注意：字段名与默认模版接口相同，但此处是渲染结果，不是默认模版 |
| `data.orderInfo` | object | 订单信息 |
| `data.orderInfo.to` | string | 收件邮箱（顾客邮箱） |
| `data.orderInfo.order` | object | 订单完整数据（含收货地址、商品明细、金额明细等） |
| `data.orderInfo.order.order_number` | string | 订单编号 |
| `data.orderInfo.order.recalled_at` | string | 成功下单时间（召回成功时间），即订单字段 `recall_status` 更改为 `3` 时的时间 |
| `data.orderInfo.order.symbol` | string | 货币符号 |
| `data.orderInfo.order.customer_email` | string | 顾客邮箱 |
| `data.orderInfo.order.view_url` | string | 订单查看链接 |
| `data.orderInfo.order.currency_code` | string | 货币代码 |
| `data.orderInfo.order.shipping_method_name` | string | 物流方式名称 |
| `data.orderInfo.order.shippingAddress` | object | 收货地址：first_name、last_name、address_1、address_2、city、zip、province_name、country_name |
| `data.orderInfo.order.items` | array | 订单商品明细，每项含 product_title、variant_title、qty、curr_price、curr_row_price、sku、image 等 |
| `data.orderInfo.order.curr_subtotal` | number | 商品小计 |
| `data.orderInfo.order.curr_shipping_total` | number | 运费 |
| `data.orderInfo.order.curr_subtotal_with_discount` | number | 折扣金额 |
| `data.orderInfo.order.curr_grand_total` | number | 订单总额 |
| `data.orderInfo.order.curr_tax` | number | 税费 |
| `data.orderInfo.order.curr_insurance` | number | 保险费用 |
| `data.orderInfo.order.curr_tips` | number | 小费 |
| `message` | string | 提示信息 |

## 注意

1. 该接口返回的 html 为**渲染后的效果**（liquid 变量已替换为订单真实数据），用于"效果预览"查看发票实际样式；**只生成 html 字符串，不生成 pdf 文件**，pdf 下载在订单管理页面操作。
2. `order_note` 备注填写后，会显示在发票的 **NOTES / MEMO** 部分（对应模版中的 `{{ order_note }}`）。
3. 如果订单商品数量很多，生成 pdf 时自动分页，多出的内容放到第二页。
4. `order_number` 为必填参数，必须是**已支付**订单的订单编号。缺省时接口返回 200，但 `invoice_default_html` 为空字符串、`orderInfo` 为 `false`，调用方需自行校验返回值。
5. `order_note` 为选填参数，缺省时渲染结果中 NOTES / MEMO 部分为空。
6. 返回的 `invoice_default_html` 字段名与默认模版接口相同，但此处是**渲染结果**，两者语义不同，请勿混淆。

## 请求示例

```bash
curl --location --request POST '{your-site-url}/api/skill/addons-orderinvoice/generate-order-invoice-html' \
--header 'skill-access-token: {your-skill-access-token}' \
--header 'Content-Type: application/json' \
--data-raw '{
  "order_number": "ORDER_NUMBER_FROM_API",
  "order_note": "32323"
}'
```
